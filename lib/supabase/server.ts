import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getDemoAdminSnapshot,
  getDemoLandingSnapshot,
} from "@/lib/demo-store";
import {
  FALLBACK_DEMO_EVENTS,
  FALLBACK_DEMO_LEADS,
  FALLBACK_LANDING_SECTIONS,
  FALLBACK_PORTFOLIO_CASES,
  FALLBACK_SITE_SETTINGS,
} from "@/lib/fallback-data";
import type {
  AdminDashboardData,
  LandingPageData,
  LandingSection,
  Lead,
  PortfolioCase,
  SiteSettings,
  TrackingEvent,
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
      ...getDemoLandingSnapshot(),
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
      ...getDemoLandingSnapshot(),
      dataSource: "fallback",
    };
  }
}

export function revalidateLandingCache(): void {
  revalidateTag("landing", { expire: 0 });
  revalidatePath("/");
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = createSupabaseServiceClient();

  if (!supabase) {
    return {
      ...getDemoAdminSnapshot(),
      dataSource: "fallback",
    };
  }

  try {
    const [settingsRes, sectionsRes, casesRes, leadsRes, eventsRes] =
      await Promise.all([
        supabase
          .from("site_settings")
          .select("*")
          .eq("slug", "default")
          .maybeSingle(),
        supabase
          .from("landing_sections")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("portfolio_cases")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("leads")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("tracking_events")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);

    const anyError =
      settingsRes.error ||
      sectionsRes.error ||
      casesRes.error ||
      leadsRes.error ||
      eventsRes.error;

    if (anyError) {
      console.warn("[admin] Erro parcial ao carregar painel no Supabase:", {
        settings: settingsRes.error?.message,
        sections: sectionsRes.error?.message,
        cases: casesRes.error?.message,
        leads: leadsRes.error?.message,
        events: eventsRes.error?.message,
      });
    }

    const loadedFromSupabase =
      Boolean(settingsRes.data) ||
      Boolean(sectionsRes.data && sectionsRes.data.length > 0) ||
      Boolean(casesRes.data && casesRes.data.length > 0) ||
      !leadsRes.error ||
      !eventsRes.error;

    return {
      settings:
        (settingsRes.data as SiteSettings | null) ?? FALLBACK_SITE_SETTINGS,
      sections:
        sectionsRes.data && sectionsRes.data.length > 0
          ? (sectionsRes.data as LandingSection[])
          : FALLBACK_LANDING_SECTIONS,
      cases:
        casesRes.data && casesRes.data.length > 0
          ? (casesRes.data as PortfolioCase[])
          : FALLBACK_PORTFOLIO_CASES,
      leads: !leadsRes.error
        ? ((leadsRes.data ?? []) as Lead[])
        : FALLBACK_DEMO_LEADS,
      events: !eventsRes.error
        ? ((eventsRes.data ?? []) as TrackingEvent[])
        : FALLBACK_DEMO_EVENTS,
      dataSource: loadedFromSupabase ? "supabase" : "fallback",
    };
  } catch (error) {
    console.warn(
      "[admin] Exceção ao carregar dados do painel; usando fallback demo.",
      error
    );
    return {
      ...getDemoAdminSnapshot(),
      dataSource: "fallback",
    };
  }
}
