import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getDemoAdminSnapshot,
  getDemoLandingSnapshot,
} from "@/lib/demo-store";
import type { AdminDashboardData, LandingPageData } from "@/lib/types";

/**
 * Este projeto opera por padrão em modo vitrine/demo interativa autossuficiente
 * (demo-store + fallback-data em memória), pronto para rodar localmente e na
 * Vercel sem exigir variáveis NEXT_PUBLIC_SUPABASE_* ou SUPABASE_SERVICE_ROLE_KEY.
 */
export function isSupabaseConfigured(): boolean {
  return false;
}

export function createSupabaseServerClient(): SupabaseClient | null {
  return null;
}

export function createSupabaseServiceClient(): SupabaseClient | null {
  return null;
}

export async function getLandingPageData(): Promise<LandingPageData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("landing");

  return {
    ...getDemoLandingSnapshot(),
    dataSource: "demo",
  };
}

export function revalidateLandingCache(): void {
  revalidateTag("landing", { expire: 0 });
  revalidatePath("/");
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  return {
    ...getDemoAdminSnapshot(),
    dataSource: "demo",
  };
}
