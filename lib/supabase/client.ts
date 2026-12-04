import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Este projeto opera em modo vitrine/demo interativa autossuficiente
 * (demo-store + fallback-data em memória), sem exigir configuração
 * de banco externo ou variáveis NEXT_PUBLIC_SUPABASE_*.
 */
export function isSupabasePublicConfigured(): boolean {
  return false;
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  return null;
}
