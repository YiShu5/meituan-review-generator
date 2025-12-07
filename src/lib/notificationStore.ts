import { promises as fs } from "fs";
import path from "path";

export interface Notification {
  id: string;
  title: string;
  content: string;
  qrUrl: string;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const NOTIFICATION_FILE = path.join(DATA_DIR, "notifications.json");

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function ensureNotificationFile() {
  await ensureDataDir();
  try {
    await fs.access(NOTIFICATION_FILE);
  } catch {
    await fs.writeFile(NOTIFICATION_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export async function readNotifications(): Promise<Notification[]> {
  await ensureNotificationFile();
  try {
    const raw = await fs.readFile(NOTIFICATION_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Notification[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error: any) {
    if (error?.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

export async function writeNotifications(notifications: Notification[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(
    NOTIFICATION_FILE,
    JSON.stringify(notifications, null, 2),
    "utf-8"
  );
}

export async function appendNotification(notification: Notification): Promise<void> {
  const existing = await readNotifications();
  existing.push(notification);
  await writeNotifications(existing);
}





