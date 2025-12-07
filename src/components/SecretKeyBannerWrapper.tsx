"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SecretKeyBanner } from "./SecretKeyBanner";

const STORAGE_KEY = "yisuops_admin_key";

export function SecretKeyBannerWrapper() {
  const [adminKey, setAdminKey] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setAdminKey(stored);
    }
    const handleStorageChange = () => {
      const updated = localStorage.getItem(STORAGE_KEY);
      setAdminKey(updated);
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("yisuops-admin-key-changed", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("yisuops-admin-key-changed", handleStorageChange);
    };
  }, []);

  const handleNavigateToAdmin = () => {
    router.push("/admin-center");
  };

  const hasKey = adminKey !== null;

  return (
    <SecretKeyBanner
      status={hasKey ? "set" : "unset"}
      onInputKey={handleNavigateToAdmin}
    />
  );
}

