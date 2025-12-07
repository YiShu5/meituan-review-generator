import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 移除 env 配置，让 Next.js 自动从 .env.local 加载
  // Next.js 16 会自动加载 .env.local 文件，不需要手动配置
};

export default nextConfig;
