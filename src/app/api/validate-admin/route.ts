import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { key } = await req.json();

    const realKey = process.env.YISUOPS_ADMIN_KEY || process.env.REVIEWX_ADMIN_KEY;
    
    // 调试日志
    console.log("[validate-admin] 验证请求:", {
      providedKey: key ? `${key.substring(0, 5)}...` : "未提供",
      providedKeyLength: key?.length,
      realKeyExists: !!realKey,
      realKeyLength: realKey?.length,
      realKeyPrefix: realKey ? `${realKey.substring(0, 5)}...` : "未配置",
    });
    
    if (!realKey || realKey.trim() === "") {
      console.error("[validate-admin] 服务器未配置 YISUOPS_ADMIN_KEY");
      return NextResponse.json(
        { ok: false, error: "Server misconfigured: YISUOPS_ADMIN_KEY is not set" },
        { status: 500 }
      );
    }

    if (!key || typeof key !== "string") {
      console.error("[validate-admin] 密钥格式无效");
      return NextResponse.json(
        { ok: false, error: "Invalid key format" },
        { status: 400 }
      );
    }

    const trimmedProvided = key.trim();
    const trimmedReal = realKey.trim();
    
    console.log("[validate-admin] 比较结果:", {
      providedTrimmed: trimmedProvided,
      realTrimmed: trimmedReal,
      match: trimmedProvided === trimmedReal,
      providedLength: trimmedProvided.length,
      realLength: trimmedReal.length,
    });

    if (trimmedProvided === trimmedReal) {
      console.log("[validate-admin] ✅ 验证成功");
      return NextResponse.json({ ok: true });
    }

    console.warn("[validate-admin] ❌ 密钥不匹配");
    return NextResponse.json(
      { ok: false, error: "Invalid key" },
      { status: 401 }
    );
  } catch (error) {
    console.error("[validate-admin] 请求处理异常:", error);
    return NextResponse.json(
      { ok: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}

