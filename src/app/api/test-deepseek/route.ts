import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "DEEPSEEK_API_KEY 未配置" },
        { status: 500 }
      );
    }

    const baseUrlRaw = process.env.DEEPSEEK_API_URL?.trim() || "https://api.deepseek.com";
    const baseUrl = baseUrlRaw.replace(/\/$/, "");
    const endpoint = `${baseUrl}/chat/completions`;
    const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";

    console.log("[test-deepseek] 测试 API 调用:", {
      endpoint,
      model,
      apiKeyPrefix: apiKey.substring(0, 7) + "...",
    });

    const testResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content: "你好，请回复'测试成功'",
          },
        ],
        temperature: 0.7,
        max_tokens: 50,
      }),
    });

    const responseText = await testResponse.text();
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch {
      responseData = { raw: responseText };
    }

    return NextResponse.json({
      success: testResponse.ok,
      status: testResponse.status,
      statusText: testResponse.statusText,
      endpoint,
      model,
      response: responseData,
      apiKeyInfo: {
        length: apiKey.length,
        prefix: apiKey.substring(0, 7) + "...",
        startsWithSk: apiKey.startsWith("sk-"),
      },
    });
  } catch (error) {
    console.error("[test-deepseek] 测试失败:", error);
    return NextResponse.json(
      {
        error: "测试失败",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}


