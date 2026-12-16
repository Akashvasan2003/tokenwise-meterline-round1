import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getPublicEnv } from "@/lib/env";
export async function createClient() { const jar = await cookies(); const env = getPublicEnv(); return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { cookies: { getAll() { return jar.getAll(); }, setAll(items) { try { items.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch {/* Server Components cannot write; middleware handles refresh. */ } } } }); }
