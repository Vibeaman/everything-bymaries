import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

let cached: SupabaseClient<Database> | undefined;

// Read-only client for the public shop (publishable key, subject to row-level security).
// Returns null until Supabase is configured, so callers can fall back to the built-in catalog.
export function getSupabasePublic(): SupabaseClient<Database> | null {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const base = process.env["SUPABASE_URL"];
  if (!key || !base) return null;
  return createClient<Database>(base, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        // New-style publishable keys (sb_...) are not JWTs, so they must not be sent as a bearer token.
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export function isSupabaseServerConfigured(): boolean {
  return Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_PUBLISHABLE_KEY"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]);
}

// Server only. Uses the service-role key, which bypasses row-level security: never import this
// from client code. Created lazily so the site still runs before Supabase is set up.
export function getSupabaseAdmin(): SupabaseClient<Database> {
  if (cached) return cached;
  const url = process.env["SUPABASE_URL"];
  const serviceKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !serviceKey) {
    throw new Error("Supabase isn't set up yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to your environment (see the README).");
  }
  cached = createClient<Database>(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached;
}
