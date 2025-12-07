import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import AppHeader from "@/components/AppHeader";
import { AdminAuthProvider } from "@/providers/AdminAuthProvider";

export const metadata: Metadata = {
  title: "运营宝 YISU OPS Studio - AI 智能运营文案生成工具",
  description:
    "运营宝 YISU OPS Studio - 基于 AI 技术的智能运营文案生成工具，快速生成高质量、符合规范的店铺运营内容。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#0C1222" />
      </head>
      <body className="relative min-h-screen font-sans antialiased">
        <AdminAuthProvider>
          <div className="relative z-10 min-h-screen">
            <AppHeader />
            <div className="min-h-screen flex flex-col">
              <main className="flex-1 relative z-10">{children}</main>
            </div>
          </div>
        </AdminAuthProvider>
      </body>
    </html>
  );
}

