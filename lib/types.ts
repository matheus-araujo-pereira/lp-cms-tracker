export interface SiteSettings {
  id: string;
  slug: string;
  brand_name: string;
  whatsapp_number: string;
  whatsapp_default_msg: string;
  seo_title: string;
  seo_description: string;
  meta_pixel_id: string | null;
  ga_measurement_id: string | null;
  datalayer_enabled: boolean;
  updated_at: string;
}

export interface LandingSection {
  id: string;
  key: string;
  title: string;
  subtitle: string | null;
  body: string | null;
  cta_label: string | null;
  cta_href: string | null;
  sort_order: number;
  is_active: boolean;
  updated_at: string;
}

export interface PortfolioCase {
  id: string;
  title: string;
  client_segment: string;
  summary: string;
  metric_highlight: string;
  tags: string[];
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  source_page: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  created_at: string;
}

export interface TrackingEvent {
  id: string;
  event_name: string;
  element_id: string | null;
  element_label: string | null;
  target_url: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface UtmParams {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
}

export interface TrackingConfig {
  metaPixelId: string | null;
  gaMeasurementId: string | null;
  datalayerEnabled: boolean;
  whatsappNumber: string;
  whatsappDefaultMsg: string;
}

export type DataSourceMode = "demo" | "supabase";

export interface LandingPageData {
  settings: SiteSettings;
  sections: LandingSection[];
  cases: PortfolioCase[];
  dataSource: DataSourceMode;
}

export interface AdminDashboardData {
  settings: SiteSettings;
  sections: LandingSection[];
  cases: PortfolioCase[];
  leads: Lead[];
  events: TrackingEvent[];
  dataSource: DataSourceMode;
}
