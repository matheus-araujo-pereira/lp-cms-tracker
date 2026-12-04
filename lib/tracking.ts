import type { TrackingConfig, UtmParams } from "@/lib/types";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export interface TrackEventPayload {
  event_name: string;
  element_id?: string | null;
  element_label?: string | null;
  target_url?: string | null;
  metadata?: Record<string, unknown>;
}

export interface DispatchedTrackingEvent extends TrackEventPayload {
  id: string;
  channels: string[];
  timestamp: string;
}

const UTM_STORAGE_KEY = "lp_cms_tracker_utms";

export const EMPTY_UTMS: UtmParams = {
  utm_source: null,
  utm_medium: null,
  utm_campaign: null,
};

let cachedUtmKey = "";
let cachedUtmSnapshot: UtmParams = EMPTY_UTMS;

export function getClientUtmSnapshot(): UtmParams {
  const next = readUtmParams();
  const key = `${next.utm_source ?? ""}|${next.utm_medium ?? ""}|${next.utm_campaign ?? ""}`;
  if (key === cachedUtmKey) {
    return cachedUtmSnapshot;
  }
  cachedUtmKey = key;
  cachedUtmSnapshot = next;
  return cachedUtmSnapshot;
}

export function subscribeUtmChanges(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener("popstate", onStoreChange);
  return () => {
    window.removeEventListener("popstate", onStoreChange);
  };
}

export function sanitizeTrackingId(id: string | null | undefined): string | null {
  if (!id) return null;
  const trimmed = id.trim();
  if (!trimmed || !/^[A-Za-z0-9_-]{3,40}$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

export function readUtmParams(): UtmParams {
  if (typeof window === "undefined") {
    return EMPTY_UTMS;
  }

  const params = new URLSearchParams(window.location.search);
  const fromUrl: UtmParams = {
    utm_source: params.get("utm_source")?.trim() || null,
    utm_medium: params.get("utm_medium")?.trim() || null,
    utm_campaign: params.get("utm_campaign")?.trim() || null,
  };

  const hasUrlUtms = Boolean(
    fromUrl.utm_source || fromUrl.utm_medium || fromUrl.utm_campaign
  );

  if (hasUrlUtms) {
    try {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    return fromUrl;
  }

  try {
    const cached = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as Partial<UtmParams>;
      return {
        utm_source: parsed.utm_source || null,
        utm_medium: parsed.utm_medium || null,
        utm_campaign: parsed.utm_campaign || null,
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return EMPTY_UTMS;
}

export function buildWhatsAppUrl(params: {
  phoneNumber: string;
  defaultMessage: string;
  customMessage?: string;
  utms?: UtmParams;
  contextLabel?: string;
}): string {
  const digits = params.phoneNumber.replace(/\D/g, "") || "5511999999999";
  const baseMessage = (params.customMessage || params.defaultMessage).trim();

  const utmParts: string[] = [];
  if (params.utms?.utm_source) utmParts.push(`origem: ${params.utms.utm_source}`);
  if (params.utms?.utm_medium) utmParts.push(`mídia: ${params.utms.utm_medium}`);
  if (params.utms?.utm_campaign) {
    utmParts.push(`campanha: ${params.utms.utm_campaign}`);
  }

  const contextParts: string[] = [];
  if (params.contextLabel) {
    contextParts.push(`interesse: ${params.contextLabel}`);
  }
  if (utmParts.length > 0) {
    contextParts.push(utmParts.join(" | "));
  }

  const finalMessage =
    contextParts.length > 0
      ? `${baseMessage} [${contextParts.join(" • ")}]`
      : baseMessage;

  return `https://wa.me/${digits}?text=${encodeURIComponent(finalMessage)}`;
}

function mapToMetaPixelEvent(eventName: string): {
  method: "track" | "trackCustom";
  name: string;
} {
  switch (eventName) {
    case "lead_submit":
      return { method: "track", name: "Lead" };
    case "whatsapp_click":
      return { method: "track", name: "Contact" };
    case "page_view":
      return { method: "track", name: "PageView" };
    case "portfolio_view":
    case "case_interest_click":
      return { method: "track", name: "ViewContent" };
    default:
      return { method: "trackCustom", name: eventName };
  }
}

export async function dispatchTrackingEvent(
  payload: TrackEventPayload,
  config?: Partial<TrackingConfig>,
  utms?: UtmParams
): Promise<DispatchedTrackingEvent> {
  const timestamp = new Date().toISOString();
  const channels: string[] = [];

  const resolvedUtms = utms ?? readUtmParams();
  const pagePath =
    typeof window !== "undefined" ? window.location.pathname : "/";

  const enrichedMetadata: Record<string, unknown> = {
    page_path: pagePath,
    ...(resolvedUtms.utm_source ? { utm_source: resolvedUtms.utm_source } : {}),
    ...(resolvedUtms.utm_medium ? { utm_medium: resolvedUtms.utm_medium } : {}),
    ...(resolvedUtms.utm_campaign
      ? { utm_campaign: resolvedUtms.utm_campaign }
      : {}),
    ...(payload.metadata ?? {}),
  };

  if (typeof window !== "undefined") {
    // 1. dataLayer (GTM / custom analytics)
    if (config?.datalayerEnabled !== false) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: payload.event_name,
        element_id: payload.element_id ?? null,
        element_label: payload.element_label ?? null,
        target_url: payload.target_url ?? null,
        ...enrichedMetadata,
      });
      channels.push("dataLayer");
    }

    // 2. Google Analytics 4 (gtag)
    if (
      sanitizeTrackingId(config?.gaMeasurementId) &&
      typeof window.gtag === "function"
    ) {
      window.gtag("event", payload.event_name, {
        event_category: "lp_interaction",
        event_label: payload.element_label ?? payload.element_id ?? undefined,
        target_url: payload.target_url ?? undefined,
        ...enrichedMetadata,
      });
      channels.push("gtag");
    }

    // 3. Meta Pixel (fbq)
    if (
      sanitizeTrackingId(config?.metaPixelId) &&
      typeof window.fbq === "function"
    ) {
      const metaEvent = mapToMetaPixelEvent(payload.event_name);
      window.fbq(metaEvent.method, metaEvent.name, {
        content_name: payload.element_label ?? payload.event_name,
        element_id: payload.element_id ?? undefined,
        ...enrichedMetadata,
      });
      channels.push("fbq");
    }

    // 4. First-party API persistence (/api/events)
    const apiBody = JSON.stringify({
      event_name: payload.event_name,
      element_id: payload.element_id ?? null,
      element_label: payload.element_label ?? null,
      target_url: payload.target_url ?? null,
      metadata: enrichedMetadata,
    });

    channels.push("api/events");

    try {
      await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: apiBody,
        keepalive: true,
      });
    } catch {
      // Tracking nunca deve interromper ou falhar o fluxo principal do usuário
    }
  }

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...payload,
    metadata: enrichedMetadata,
    channels,
    timestamp,
  };
}
