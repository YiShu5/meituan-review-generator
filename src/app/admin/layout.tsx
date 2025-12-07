"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/store/useAdminAuth";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { adminAuthed } = useAdminAuth();

  useEffect(() => {
    // 如果未授权，立即跳转回首页
    if (!adminAuthed) {
      router.replace("/");
    }
  }, [adminAuthed, router]);

  // 如果未授权，不渲染子组件
  if (!adminAuthed) {
    return null;
  }

  return <>{children}</>;
}


