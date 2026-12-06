import { localCatalogRepository } from "./local-catalog";
import { localNewsletterRepository } from "./local-newsletter";
import type { CatalogRepository, NewsletterRepository } from "./types";

const provider = process.env.DATA_PROVIDER ?? "local";

export function getCatalogRepository(): CatalogRepository {
  if (provider === "supabase") {
    throw new Error("Supabase catalog not configured. Set up supabase-catalog.ts first.");
  }
  return localCatalogRepository;
}

export function getNewsletterRepository(): NewsletterRepository {
  if (provider === "supabase") {
    throw new Error("Supabase newsletter not configured. Set up supabase-newsletter.ts first.");
  }
  return localNewsletterRepository;
}
