import { NextRequest, NextResponse } from "next/server";

type GenerateRequestBody = {
  category?: string;
  style?: string;
  productName?: string;
};

type DeepSeekResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message: string;
  };
};

const CATEGORY_OPTIONS = ["冰洗", "空调", "电视", "厨卫", "个护", "3C"] as const;
const STYLE_OPTIONS = [
  "真实自然型",
  "服务夸赞型",
  "高能运营型",
  "人情温度型",
  "理性分析型",
  "家庭使用场景型",
] as const;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const parseJsonSafe = async <T>(res: Response): Promise<T | null> => {
  try {
    return (await res.json()) as T;
  } catch (error) {
    console.error("响应 JSON 解析失败:", error);
    return null;
  }
};

export async function POST(request: NextRequest) {
  try {
    // 记录请求信息用于调试
    console.log("[generate] 收到请求");
    
    const body = (await request.json().catch((e) => {
      console.error("[generate] 请求体解析失败:", e);
      return null;
    })) as GenerateRequestBody | null;

    if (!body) {
      console.error("[generate] 请求体为空");
      return NextResponse.json(
        { error: "请求体解析失败，请检查 JSON 格式" },
        { status: 400 }
      );
    }

    console.log("[generate] 请求参数:", {
      category: body.category,
      style: body.style,
      productName: body.productName,
    });

    const category = body.category?.trim();
    const style = body.style?.trim();
    const productName = body.productName?.trim();

    if (!category || !style) {
      return NextResponse.json(
        { error: "商品类别和运营风格为必填参数" },
        { status: 400 }
      );
    }

    if (
      !CATEGORY_OPTIONS.includes(category as (typeof CATEGORY_OPTIONS)[number])
    ) {
      return NextResponse.json(
        { error: "商品类别不在允许范围内" },
        { status: 400 }
      );
    }

    if (
      !STYLE_OPTIONS.includes(style as (typeof STYLE_OPTIONS)[number])
    ) {
      return NextResponse.json(
        { error: "运营风格不在允许范围内" },
        { status: 400 }
      );
    }

    const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
    if (!apiKey) {
      const allDeepSeekKeys = Object.keys(process.env).filter(k => k.includes('DEEPSEEK') || k.includes('AIPING'));
      console.error("[generate] 未配置 DEEPSEEK_API_KEY，当前 env keys:", allDeepSeekKeys);
      console.error("[generate] 所有环境变量键（包含 API 的）:", Object.keys(process.env).filter(k => k.includes('API')));
      return NextResponse.json(
        { error: "服务配置缺失，请联系管理员" },
        { status: 500 }
      );
    }
    
    // 基本格式检查（只检查是否以 sk- 开头，让 API 自己判断有效性）
    if (!apiKey.startsWith('sk-')) {
      console.warn("[generate] ⚠️ API Key 格式警告：通常应以 'sk-' 开头");
    }
    
    // 检查是否有旧的 AIPING 变量（虽然不应该有，但以防万一）
    const oldApiKey = process.env.AIPING_API_KEY?.trim();
    if (oldApiKey) {
      console.warn("[generate] ⚠️ 警告：检测到旧的 AIPING_API_KEY，请使用 DEEPSEEK_API_KEY");
      console.warn("[generate] AIPING_API_KEY 值:", oldApiKey.substring(0, 7) + "...");
    }
    
    // 记录实际使用的 API Key 信息（用于调试）
    console.log("[generate] 🔑 当前使用的 API Key:", {
      prefix: apiKey.substring(0, 7) + "...",
      suffix: "..." + apiKey.substring(apiKey.length - 4),
      length: apiKey.length,
      startsWithSk: apiKey.startsWith('sk-'),
    });

    const baseUrlRaw = process.env.DEEPSEEK_API_URL?.trim() || "https://api.deepseek.com";
    const baseUrl = baseUrlRaw.replace(/\/$/, "");
    const endpoint = `${baseUrl}/chat/completions`;
    const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";

    // 调试日志：确认 API Key 和 endpoint（不输出完整 key）
    console.log("[generate] 使用 DeepSeek API:", {
      endpoint,
      model,
      apiKeyLength: apiKey.length,
      apiKeyPrefix: apiKey.substring(0, 7) + "...",
      hasApiKey: !!apiKey,
      apiKeyStartsWithSk: apiKey.startsWith('sk-'),
    });

    // 根据运营风格添加特殊说明
    let styleInstruction = '';
    if (style === '人情温度型') {
      styleInstruction = '运营风格要求：采用真实、有温度、贴近生活的正向内容风格，强调人与人之间的温暖互动和真实感受，体现人情味和温度感，不出现任何负面情绪词。';
    }

    const prompt = `你是一名真实的店铺运营助手，即将生成一条符合规范的运营内容，请满足以下要求：
1. 字数保持在60-120字之间，语气口语化、真实自然。
2. 不出现品牌词、极端词和广告语，禁止带有"官方、客服、旗舰店"等暗示托评的词汇。
3. 商品类别：${category}；运营风格：${style}；商品名称：${productName || "未提供"}。
${styleInstruction ? `4. ${styleInstruction}` : '4. 可从外观质感、使用场景、噪音/性能、配送/安装体验、售后感受等角度展开描述。'}
${styleInstruction ? '5. 可从外观质感、使用场景、噪音/性能、配送/安装体验、售后感受等角度展开描述。' : ''}

请直接输出最终运营内容，不要带标题。`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000);

    const aiResponse = await fetch(endpoint, {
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
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 300,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text().catch(() => "请求失败");
      console.error("[generate] DeepSeek API 请求失败:", {
        status: aiResponse.status,
        statusText: aiResponse.statusText,
        endpoint,
        errorText: errorText.substring(0, 500), // 增加日志长度以便调试
        apiKeyPrefix: apiKey.substring(0, 7) + "...",
        apiKeyLength: apiKey.length,
        requestHeaders: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey.substring(0, 7)}...`,
        },
      });
      // 解析错误信息
      let errorDetail = "未知错误";
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.error?.message) {
          errorDetail = errorJson.error.message;
        }
      } catch {
        errorDetail = errorText.substring(0, 200);
      }
      
      const clientMessage =
        aiResponse.status === 401
          ? `鉴权失败：${errorDetail}。请检查：1) API Key 是否正确 2) 账户余额是否充足 3) API Key 是否有调用权限`
          : aiResponse.status === 429
          ? "请求过于频繁，请稍后再试。"
          : `API 请求失败 (${aiResponse.status}): ${errorDetail}`;
      return NextResponse.json(
        { error: clientMessage },
        { status: 503 }
      );
    }

    const aiData = await parseJsonSafe<DeepSeekResponse>(aiResponse);
    if (!aiData) {
      return NextResponse.json(
        { error: "运营内容生成服务数据解析失败，请稍后重试" },
        { status: 502 }
      );
    }

    if (aiData.error) {
      console.error("DeepSeek API 返回错误:", aiData.error);
      return NextResponse.json(
        { error: "运营内容生成失败，请稍后再试" },
        { status: 500 }
      );
    }

    const content = aiData.choices?.[0]?.message?.content?.trim();
    if (!content || content.length < 40) {
      return NextResponse.json(
        { error: "生成内容不符合要求，请重试" },
        { status: 500 }
      );
    }

    return NextResponse.json({ content });
  } catch (error) {
    console.error("生成接口异常:", error);
    const message =
      error instanceof Error ? error.message : "未知错误";
    return NextResponse.json(
      { error: `服务异常：${message}` },
      { status: 500 }
    );
  }
}
