import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;

if (!url || !key) {
  console.warn("Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env");
}

// Browser client (used for one-time signed picture uploads). Falls back to placeholders so the app still boots before Supabase is set up.
export const supabase = createClient<Database>(url ?? "http://localhost:54321", key ?? "public-anon-key-not-set", {
  // No user sign-in in this app, so there is no session to keep.
  auth: { persistSession: false, autoRefreshToken: false },
});
