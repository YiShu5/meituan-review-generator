import { NextRequest, NextResponse } from "next/server";
import { readNotifications, appendNotification } from "@/lib/notificationStore";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const QR_DIR = path.join(PUBLIC_DIR, "qr-codes");

async function ensureQrDir() {
  await fs.mkdir(QR_DIR, { recursive: true });
}

export async function GET() {
  try {
    const notifications = await readNotifications();
    // 按创建时间倒序排列，最新的在前
    const sorted = notifications.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return NextResponse.json(sorted);
  } catch (error) {
    console.error("[notifications] 读取失败", error);
    return NextResponse.json(
      { message: "读取通知失败" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { message: "请使用 multipart/form-data 上传" },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const title = formData.get("title")?.toString()?.trim();
    const content = formData.get("content")?.toString()?.trim();
    const qrFile = formData.get("qrCode");

    if (!title || !content) {
      return NextResponse.json(
        { message: "标题和内容为必填项" },
        { status: 400 }
      );
    }

    let qrUrl = "";

    if (qrFile && qrFile instanceof File) {
      await ensureQrDir();
      
      const fileExt = qrFile.name.split(".").pop()?.toLowerCase() || "png";
      if (!["png", "jpg", "jpeg"].includes(fileExt)) {
        return NextResponse.json(
          { message: "二维码图片格式仅支持 png、jpg、jpeg" },
          { status: 400 }
        );
      }

      const fileName = `${randomUUID()}.${fileExt}`;
      const filePath = path.join(QR_DIR, fileName);
      const buffer = Buffer.from(await qrFile.arrayBuffer());
      
      await fs.writeFile(filePath, buffer);
      qrUrl = `/qr-codes/${fileName}`;
    }

    const notification = {
      id: randomUUID(),
      title,
      content,
      qrUrl,
      created_at: new Date().toISOString(),
    };

    await appendNotification(notification);

    return NextResponse.json({
      message: "通知发布成功",
      notification,
    });
  } catch (error) {
    console.error("[notifications] 创建失败", error);
    return NextResponse.json(
      { message: "创建通知失败" },
      { status: 500 }
    );
  }
}





