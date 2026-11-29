import { createBrowserClient } from "@supabase/ssr";

/** Supabase client untuk browser (dipakai di panel admin; sesi disimpan di cookie). */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
