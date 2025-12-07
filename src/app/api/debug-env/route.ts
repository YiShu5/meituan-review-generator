import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  const apiUrl = process.env.DEEPSEEK_API_URL?.trim();
  
  return NextResponse.json({
    DEEPSEEK_API_KEY: apiKey ? `已读取 (长度: ${apiKey.length}, 前缀: ${apiKey.substring(0, 7)}..., 后缀: ...${apiKey.substring(apiKey.length - 4)})` : "未读取",
    DEEPSEEK_API_URL: apiUrl || "使用默认值: https://api.deepseek.com",
    DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL || "使用默认值: deepseek-chat",
    YISUOPS_ADMIN_KEY: process.env.YISUOPS_ADMIN_KEY ? `已读取 (${process.env.YISUOPS_ADMIN_KEY.substring(0, 10)}...)` : "未读取",
    REVIEWX_ADMIN_KEY: process.env.REVIEWX_ADMIN_KEY ? `已读取 (${process.env.REVIEWX_ADMIN_KEY.substring(0, 10)}...)` : "未读取（兼容旧配置）",
    endpoint: apiUrl ? `${apiUrl.replace(/\/$/, "")}/chat/completions` : "https://api.deepseek.com/chat/completions",
    note: "如果显示的 API Key 不是最新的，请重启开发服务器 (Ctrl+C 然后 npm run dev)",
  });
}

