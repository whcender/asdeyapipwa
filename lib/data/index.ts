import type { DataRepository } from "./repository";
import { LocalRepository } from "./local-repository";
import { SupabaseRepository } from "./supabase-repository";

export function getRepository(): DataRepository {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? new SupabaseRepository(url, key) : new LocalRepository();
}
