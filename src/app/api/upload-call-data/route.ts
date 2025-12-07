import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { CallRecord, writeCallReport } from "@/lib/callReportStore";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ADMIN_UPLOAD_TOKEN = (process.env.YISUOPS_ADMIN_KEY || process.env.REVIEWX_ADMIN_KEY || process.env.CALL_REPORT_ADMIN_TOKEN)?.trim();

const HEADER_SEQUENCE = [
  "门店_名称",
  "管家工号_编码",
  "管家工号_名称",
  "管家被呼数量(次)",
  "管家接通数量(次)",
] as const;

const OPTIONAL_HEADER = "管家接通率(%)" as const;

const HEADER_MAP = {
  "门店_名称": "storeName",
  "管家工号_编码": "keeperCode",
  "管家工号_名称": "keeperName",
  "管家被呼数量(次)": "callTotal",
  "管家接通数量(次)": "callConnected",
  "管家接通率(%)": "connectRate",
} as const satisfies Record<
  typeof HEADER_SEQUENCE[number] | typeof OPTIONAL_HEADER,
  keyof CallRecord
>;

type RequiredHeader = (typeof HEADER_SEQUENCE)[number];

function normalizeNumber(value: unknown): number {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

function normalizePercentage(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const cleaned = String(value).replace(/%/g, "").trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  return num;
}

function validateHeaders(headerRow: string[]): {
  error: string | null;
  hasOptionalRate: boolean;
} {
  const hasOptionalRate = headerRow.includes(OPTIONAL_HEADER);
  const expectedLength =
    HEADER_SEQUENCE.length + (hasOptionalRate ? 1 : 0);

  if (headerRow.length !== expectedLength) {
    return {
      error: `Excel 表头数量不正确，应包含 ${
        HEADER_SEQUENCE.length
      } 列${hasOptionalRate ? " + 接通率(%)" : ""}，当前列数为 ${headerRow.length}`,
      hasOptionalRate,
    };
  }

  for (let i = 0; i < HEADER_SEQUENCE.length; i += 1) {
    const expected = HEADER_SEQUENCE[i];
    if (headerRow[i] !== expected) {
      return {
        error: `第 ${i + 1} 列应为「${expected}」，当前为「${
          headerRow[i] || "空"
        }」`,
        hasOptionalRate,
      };
    }
  }

  if (hasOptionalRate) {
    const last = headerRow[headerRow.length - 1];
    if (last !== OPTIONAL_HEADER) {
      return {
        error: `第 ${headerRow.length} 列应为「${OPTIONAL_HEADER}」`,
        hasOptionalRate,
      };
    }
  }

  return { error: null, hasOptionalRate };
}

function toSafeString(value: unknown): string {
  if (value === undefined || value === null) {
    return "";
  }
  return String(value).trim();
}

function mapRowToRecord(
  row: Record<string, unknown>,
  index: number
): CallRecord {
  const storeNameRaw = toSafeString(row["门店_名称"]);
  const keeperCodeRaw = toSafeString(row["管家工号_编码"]);
  const keeperNameRaw = toSafeString(row["管家工号_名称"]);

  const storeName = storeNameRaw || `未命名门店-${index + 1}`;
  const keeperCode = keeperCodeRaw || `KEEPER-${index + 1}`;
  const keeperName = keeperNameRaw || "未命名管家";

  const callTotal = normalizeNumber(row["管家被呼数量(次)"]);
  const callConnected = normalizeNumber(row["管家接通数量(次)"]);
  const providedRate = normalizePercentage(row["管家接通率(%)"]);

  const connectRate =
    providedRate !== null
      ? Number(providedRate.toFixed(2))
      : callTotal === 0
      ? 0
      : Number(((callConnected / callTotal) * 100).toFixed(2));

  return {
    storeName,
    keeperCode,
    keeperName,
    callTotal,
    callConnected,
    connectRate,
  };
}

export async function POST(request: Request) {
  try {
    if (!ADMIN_UPLOAD_TOKEN) {
      return NextResponse.json(
        { message: "服务器未配置上传密钥，暂无法导入数据" },
        { status: 500 }
      );
    }

    const providedToken = request.headers
      .get("x-call-admin-token")
      ?.trim();

    if (!providedToken || providedToken !== ADMIN_UPLOAD_TOKEN) {
      return NextResponse.json(
        { message: "上传密钥无效或缺失" },
        { status: 401 }
      );
    }

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { message: "请使用 multipart/form-data 上传 Excel 文件" },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const excelFile = formData.get("file");

    if (!excelFile || !(excelFile instanceof File)) {
      return NextResponse.json(
        { message: "未找到 Excel 文件，请检查字段名 file" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await excelFile.arrayBuffer());
    if (!buffer.length) {
      return NextResponse.json(
        { message: "上传的文件为空，请重新选择" },
        { status: 400 }
      );
    }

    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];

    if (!sheetName) {
      return NextResponse.json(
        { message: "未能解析 Excel 工作表，请确认文件内容" },
        { status: 400 }
      );
    }

    const worksheet = workbook.Sheets[sheetName];
    const headerRows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
      header: 1,
      range: 0,
      blankrows: false,
      raw: true,
    });

    const headerRowRaw = headerRows[0] ?? [];
    const normalizedHeaders = headerRowRaw.map((cell) =>
      String(cell ?? "").trim()
    );
    const { error: headerError } = validateHeaders(normalizedHeaders);
    if (headerError) {
      return NextResponse.json({ message: headerError }, { status: 400 });
    }

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
      defval: "",
      header: normalizedHeaders,
      range: 1, // skip header row
    });

    if (!rows.length) {
      return NextResponse.json(
        { message: "Excel 中没有可用数据" },
        { status: 400 }
      );
    }

    const parsedRecords: CallRecord[] = rows.map((row, index) =>
      mapRowToRecord(row, index)
    );

    const report = {
      lastUpdated: new Date().toISOString(),
      records: parsedRecords,
    };

    await writeCallReport(report);

    return NextResponse.json({
      message: "上传成功，接通率数据已更新",
      recordCount: parsedRecords.length,
      lastUpdated: report.lastUpdated,
    });
  } catch (error) {
    console.error("[upload-call-data] 解析失败", error);
    return NextResponse.json(
      { message: "解析 Excel 失败，请检查文件格式" },
      { status: 500 }
    );
  }
}

