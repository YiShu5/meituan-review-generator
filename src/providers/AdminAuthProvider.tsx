"use client";

import { useState, type ReactNode } from "react";
import { AdminAuthContext, type AdminAuthContextType } from "@/store/useAdminAuth";

interface AdminAuthProviderProps {
  children: ReactNode;
}

export function AdminAuthProvider({ children }: AdminAuthProviderProps) {
  const [adminAuthed, setAdminAuthed] = useState<boolean>(false);
  const [adminKey, setAdminKey] = useState<string | null>(null);

  const value: AdminAuthContextType = {
    adminAuthed,
    adminKey,
    setAdminAuthed,
    setAdminKey,
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}


