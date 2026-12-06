import { promises as fs } from "fs";
import path from "path";
import type { NewsletterEntry } from "@/types";
import type { NewsletterRepository } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filename: string, fallback: T): Promise<T> {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export const localNewsletterRepository: NewsletterRepository = {
  async getSubscribers() {
    return readJsonFile<NewsletterEntry[]>("newsletter.json", []);
  },

  async addSubscriber(email: string) {
    const subscribers = await readJsonFile<NewsletterEntry[]>("newsletter.json", []);
    const normalized = email.trim().toLowerCase();

    if (subscribers.some((s) => s.email === normalized)) {
      return { success: false, message: "This email is already subscribed." };
    }

    subscribers.push({
      email: normalized,
      subscribedAt: new Date().toISOString(),
    });

    await writeJsonFile("newsletter.json", subscribers);
    return { success: true, message: "Thanks for joining the jhumK circle." };
  },
};
