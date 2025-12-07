"use client";

import { createContext, useContext } from "react";

export interface AdminAuthContextType {
  adminAuthed: boolean;
  adminKey: string | null;
  setAdminAuthed: (value: boolean) => void;
  setAdminKey: (key: string | null) => void;
}

export const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}

