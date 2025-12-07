export interface Notice {
  id: string;
  title: string;
  content: string;
  level: "普通提醒" | "重要" | "紧急";
  createdAt: string;
}

const STORAGE_KEY = "yisuops_notices";

export function loadNotices(): Notice[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored) as Notice[];
  } catch {
    return [];
  }
}

export function saveNotices(list: Notice[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("yisuops-notice-updated"));
  } catch (error) {
    console.error("Failed to save notices:", error);
  }
}

export function addNotice(notice: Omit<Notice, "id" | "createdAt">): Notice {
  const notices = loadNotices();
  const newNotice: Notice = {
    ...notice,
    id: `notice-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
  };
  notices.unshift(newNotice);
  saveNotices(notices);
  return newNotice;
}





