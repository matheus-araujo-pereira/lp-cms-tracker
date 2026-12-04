import { randomUUID } from "node:crypto";
import {
  FALLBACK_DEMO_EVENTS,
  FALLBACK_DEMO_LEADS,
  FALLBACK_LANDING_SECTIONS,
  FALLBACK_PORTFOLIO_CASES,
  FALLBACK_SITE_SETTINGS,
} from "@/lib/fallback-data";
import type {
  LandingSection,
  Lead,
  PortfolioCase,
  SiteSettings,
  TrackingEvent,
} from "@/lib/types";

interface DemoStoreState {
  settings: SiteSettings;
  sections: LandingSection[];
  cases: PortfolioCase[];
  leads: Lead[];
  events: TrackingEvent[];
}

declare global {
  var __lpCmsDemoStore: DemoStoreState | undefined;
}

function cloneInitialState(): DemoStoreState {
  return {
    settings: { ...FALLBACK_SITE_SETTINGS },
    sections: FALLBACK_LANDING_SECTIONS.map((item) => ({ ...item })),
    cases: FALLBACK_PORTFOLIO_CASES.map((item) => ({
      ...item,
      tags: [...item.tags],
    })),
    leads: FALLBACK_DEMO_LEADS.map((item) => ({ ...item })),
    events: FALLBACK_DEMO_EVENTS.map((item) => ({
      ...item,
      metadata: { ...item.metadata },
    })),
  };
}

function getStore(): DemoStoreState {
  if (!globalThis.__lpCmsDemoStore) {
    globalThis.__lpCmsDemoStore = cloneInitialState();
  }
  return globalThis.__lpCmsDemoStore;
}

export function getDemoLandingSnapshot() {
  const store = getStore();
  return {
    settings: { ...store.settings },
    sections: store.sections
      .filter((s) => s.is_active)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((s) => ({ ...s })),
    cases: store.cases
      .filter((c) => c.is_published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((c) => ({ ...c, tags: [...c.tags] })),
  };
}

export function getDemoAdminSnapshot() {
  const store = getStore();
  return {
    settings: { ...store.settings },
    sections: [...store.sections]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((s) => ({ ...s })),
    cases: [...store.cases]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((c) => ({ ...c, tags: [...c.tags] })),
    leads: store.leads.map((l) => ({ ...l })),
    events: store.events.map((e) => ({ ...e, metadata: { ...e.metadata } })),
  };
}

export function updateDemoSettings(
  patch: Partial<
    Pick<
      SiteSettings,
      | "brand_name"
      | "whatsapp_number"
      | "whatsapp_default_msg"
      | "seo_title"
      | "seo_description"
      | "meta_pixel_id"
      | "ga_measurement_id"
      | "datalayer_enabled"
    >
  >
): SiteSettings {
  const store = getStore();
  store.settings = {
    ...store.settings,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  return { ...store.settings };
}

export function updateDemoSection(
  id: string,
  patch: Partial<
    Pick<
      LandingSection,
      | "title"
      | "subtitle"
      | "body"
      | "cta_label"
      | "cta_href"
      | "sort_order"
      | "is_active"
    >
  >
): LandingSection | null {
  const store = getStore();
  const index = store.sections.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updated: LandingSection = {
    ...store.sections[index],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  store.sections[index] = updated;
  return { ...updated };
}

export function createDemoCase(
  input: Omit<PortfolioCase, "id" | "created_at">
): PortfolioCase {
  const store = getStore();
  const created: PortfolioCase = {
    ...input,
    id: `demo-case-${randomUUID().slice(0, 8)}`,
    tags: [...input.tags],
    created_at: new Date().toISOString(),
  };
  store.cases.push(created);
  return { ...created, tags: [...created.tags] };
}

export function updateDemoCase(
  id: string,
  patch: Partial<
    Pick<
      PortfolioCase,
      | "title"
      | "client_segment"
      | "summary"
      | "metric_highlight"
      | "tags"
      | "sort_order"
      | "is_published"
    >
  >
): PortfolioCase | null {
  const store = getStore();
  const index = store.cases.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const updated: PortfolioCase = {
    ...store.cases[index],
    ...patch,
    tags: patch.tags ? [...patch.tags] : [...store.cases[index].tags],
  };
  store.cases[index] = updated;
  return { ...updated, tags: [...updated.tags] };
}

export function recordDemoLead(
  input: Omit<Lead, "id" | "created_at">
): Lead {
  const store = getStore();
  const created: Lead = {
    ...input,
    id: `demo-lead-${randomUUID().slice(0, 8)}`,
    created_at: new Date().toISOString(),
  };
  store.leads = [created, ...store.leads].slice(0, 50);
  return { ...created };
}

export function recordDemoEvent(
  input: Omit<TrackingEvent, "id" | "created_at">
): TrackingEvent {
  const store = getStore();
  const created: TrackingEvent = {
    ...input,
    id: `demo-event-${randomUUID().slice(0, 8)}`,
    metadata: { ...input.metadata },
    created_at: new Date().toISOString(),
  };
  store.events = [created, ...store.events].slice(0, 100);
  return { ...created, metadata: { ...created.metadata } };
}

export function resetDemoStore() {
  globalThis.__lpCmsDemoStore = cloneInitialState();
  return getDemoAdminSnapshot();
}
