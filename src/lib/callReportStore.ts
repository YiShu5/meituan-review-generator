import { promises as fs } from "fs";
import path from "path";

export interface CallRecord {
  storeName: string;
  keeperCode: string;
  keeperName: string;
  callTotal: number;
  callConnected: number;
  connectRate: number;
}

export interface CallReport {
  lastUpdated: string;
  records: CallRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const REPORT_FILE = path.join(DATA_DIR, "call-report.json");

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function sanitizeRecord(record: CallRecord, index: number): CallRecord {
  const safeStore =
    typeof record.storeName === "string" && record.storeName.trim()
      ? record.storeName.trim()
      : `未命名门店-${index + 1}`;
  const safeCode =
    typeof record.keeperCode === "string" && record.keeperCode.trim()
      ? record.keeperCode.trim()
      : `KEEPER-${index + 1}`;
  const safeKeeper =
    typeof record.keeperName === "string" && record.keeperName.trim()
      ? record.keeperName.trim()
      : "未命名管家";

  const total = Number.isFinite(record.callTotal) ? record.callTotal : 0;
  const connected = Number.isFinite(record.callConnected)
    ? record.callConnected
    : 0;
  const rate = Number.isFinite(record.connectRate) ? record.connectRate : 0;

  return {
    storeName: safeStore,
    keeperCode: safeCode,
    keeperName: safeKeeper,
    callTotal: Number(total),
    callConnected: Number(connected),
    connectRate: Number(rate),
  };
}

export async function readCallReport(): Promise<CallReport | null> {
  try {
    const raw = await fs.readFile(REPORT_FILE, "utf-8");
    const parsed = JSON.parse(raw) as CallReport;

    if (!parsed.records || !Array.isArray(parsed.records)) {
      return null;
    }

    return {
      lastUpdated: parsed.lastUpdated,
      records: parsed.records.map((record, index) =>
        sanitizeRecord(record, index)
      ),
    };
  } catch (error: any) {
    if (error?.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

export async function writeCallReport(report: CallReport): Promise<void> {
  await ensureDataDir();

  const payload: CallReport = {
    lastUpdated: report.lastUpdated ?? new Date().toISOString(),
    records: report.records.map((record, index) =>
      sanitizeRecord(record, index)
    ),
  };

  await fs.writeFile(REPORT_FILE, JSON.stringify(payload, null, 2), "utf-8");
}


