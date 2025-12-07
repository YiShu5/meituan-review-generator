import { NextResponse } from "next/server";
import { readCallReport } from "@/lib/callReportStore";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const report = await readCallReport();

    if (!report) {
      return NextResponse.json({
        lastUpdated: null,
        records: [],
      });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error("[call-report] 读取失败", error);
    return NextResponse.json(
      { message: "读取接通率数据失败" },
      { status: 500 }
    );
  }
}











