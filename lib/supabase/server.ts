import { cacheLife, cacheTag } from "next/cache";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  FALLBACK_LANDING_SECTIONS,
  FALLBACK_PORTFOLIO_CASES,
  FALLBACK_SITE_SETTINGS,
} from "@/lib/fallback-data";
import type {
  LandingPageData,
  LandingSection,
  PortfolioCase,
  SiteSettings,
} from "@/lib/types";

function getPublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getPublicEnv() !== null;
}

export function createSupabaseServerClient(): SupabaseClient | null {
  const env = getPublicEnv();
  if (!env) {
    return null;
  }

  return createClient(env.url, env.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createSupabaseServiceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !serviceKey) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function getLandingPageData(): Promise<LandingPageData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("landing");

  const supabase = createSupabaseServerClient();

  if (!supabase) {
    return {
      settings: FALLBACK_SITE_SETTINGS,
      sections: FALLBACK_LANDING_SECTIONS,
      cases: FALLBACK_PORTFOLIO_CASES,
      dataSource: "fallback",
    };
  }

  try {
    const [settingsRes, sectionsRes, casesRes] = await Promise.all([
      supabase
        .from("site_settings")
        .select("*")
        .eq("slug", "default")
        .maybeSingle(),
      supabase
        .from("landing_sections")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("portfolio_cases")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
    ]);

    const hasError =
      Boolean(settingsRes.error) ||
      Boolean(sectionsRes.error) ||
      Boolean(casesRes.error);

    if (hasError) {
      console.warn(
        "[supabase] Falha parcial ao consultar dados da LP; aplicando fallback seguro.",
        {
          settingsError: settingsRes.error?.message,
          sectionsError: sectionsRes.error?.message,
          casesError: casesRes.error?.message,
        }
      );
    }

    const settings =
      (settingsRes.data as SiteSettings | null) ?? FALLBACK_SITE_SETTINGS;
    const sections =
      sectionsRes.data && sectionsRes.data.length > 0
        ? (sectionsRes.data as LandingSection[])
        : FALLBACK_LANDING_SECTIONS;
    const cases =
      casesRes.data && casesRes.data.length > 0
        ? (casesRes.data as PortfolioCase[])
        : FALLBACK_PORTFOLIO_CASES;

    const loadedFromSupabase =
      Boolean(settingsRes.data) ||
      Boolean(sectionsRes.data && sectionsRes.data.length > 0) ||
      Boolean(casesRes.data && casesRes.data.length > 0);

    return {
      settings,
      sections,
      cases,
      dataSource: loadedFromSupabase ? "supabase" : "fallback",
    };
  } catch (error) {
    console.warn(
      "[supabase] Erro inesperado ao consultar Supabase; usando seed fallback.",
      error
    );
    return {
      settings: FALLBACK_SITE_SETTINGS,
      sections: FALLBACK_LANDING_SECTIONS,
      cases: FALLBACK_PORTFOLIO_CASES,
      dataSource: "fallback",
    };
  }
}
