import { createClient } from "@supabase/supabase-js";
import { MockAuthRepository } from "./mock-auth-repository";

export interface AuthRepository {
  checkLogin(username: string, password: string): Promise<boolean>;
}

class SupabaseAuthRepository implements AuthRepository {
  private client;

  constructor(url: string, key: string) {
    this.client = createClient(url, key);
  }

  async checkLogin(username: string, password: string) {
    const { data, error } = await this.client.rpc("check_login", {
      username_input: username,
      password_input: password,
    });
    if (error) throw new Error("Giriş doğrulanamadı. Lütfen tekrar deneyin.");
    return data === true;
  }
}

const REMEMBERED_SESSION = "asde-auth-session";
const TEMPORARY_SESSION = "asde-auth-session-temporary";

export const authSession = {
  getUsername() {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(REMEMBERED_SESSION) || sessionStorage.getItem(TEMPORARY_SESSION);
    if (!raw) return null;
    try { return (JSON.parse(raw) as { username?: string }).username || null; } catch { return null; }
  },
  start(username: string, remember: boolean) {
    this.clear();
    const value = JSON.stringify({ username, createdAt: new Date().toISOString() });
    (remember ? localStorage : sessionStorage).setItem(remember ? REMEMBERED_SESSION : TEMPORARY_SESSION, value);
  },
  clear() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(REMEMBERED_SESSION);
    sessionStorage.removeItem(TEMPORARY_SESSION);
    localStorage.removeItem("asde-remember-session");
    sessionStorage.removeItem("asde-session");
  },
};

export function getAuthRepository(): AuthRepository {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? new SupabaseAuthRepository(url, key) : new MockAuthRepository();
}
