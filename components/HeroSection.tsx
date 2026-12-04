"use client";

import { TrackedLink } from "@/components/TrackedLink";
import { useTracking } from "@/components/TrackingProvider";
import type { DataSourceMode, LandingSection, SiteSettings } from "@/lib/types";

interface HeroSectionProps {
  section: LandingSection;
  settings: SiteSettings;
  dataSource: DataSourceMode;
}

export function HeroSection({
  section,
  settings,
  dataSource,
}: HeroSectionProps) {
  const { utms, recentEvents } = useTracking();
  const hasUtms = Boolean(
    utms.utm_source || utms.utm_medium || utms.utm_campaign
  );

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-slate-950 text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.22),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.22),transparent_50%)]"
      />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="space-y-7 lg:col-span-7">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>Vitrine Interativa 99Freelas • Next.js CMS &amp; Tracking</span>
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl sm:leading-[1.1]">
            {section.title}
          </h1>

          {section.subtitle ? (
            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {section.subtitle}
            </p>
          ) : null}

          {section.body ? (
            <p className="max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              {section.body}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
            <TrackedLink
              isWhatsApp
              whatsAppContext="Hero - Orçamento Landing Page"
              elementId="hero_whatsapp_primary"
              elementLabel={section.cta_label || "Solicitar orçamento no WhatsApp"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 sm:text-base"
            >
              <span>
                {section.cta_label || "Solicitar orçamento no WhatsApp"}
              </span>
              <span aria-hidden="true">→</span>
            </TrackedLink>

            <TrackedLink
              href={section.cta_href || "#contato"}
              elementId="hero_form_secondary"
              elementLabel="Preencher briefing comercial"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-slate-500 hover:bg-slate-800 sm:text-base"
            >
              <span>Enviar briefing por formulário</span>
            </TrackedLink>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-slate-400">
                Performance
              </dt>
              <dd className="mt-1 text-lg font-bold text-white">
                App Router + SSR
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-400">
                Gestão de Conteúdo
              </dt>
              <dd className="mt-1 text-lg font-bold text-white">
                Painel /admin
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-xs font-medium text-slate-400">
                Mensuração
              </dt>
              <dd className="mt-1 text-lg font-bold text-white">
                GA4, Pixel & UTMs
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Stack de Conversão Ativa
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-white">
                  Arquitetura Pronta para Tráfego Pago
                </h2>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                {dataSource === "supabase" ? "DB: Supabase" : "Vitrine Demo"}
              </span>
            </div>

            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
                <span className="text-slate-300">dataLayer / GTM</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    settings.datalayer_enabled
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {settings.datalayer_enabled ? "Ativo" : "Desativado"}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
                <span className="text-slate-300">Google Analytics 4</span>
                <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                  {settings.ga_measurement_id || "Configurável via CMS"}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
                <span className="text-slate-300">Meta Pixel (fbq)</span>
                <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-300">
                  {settings.meta_pixel_id || "Configurável via CMS"}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
                <span className="text-slate-300">API First-Party</span>
                <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 font-mono text-xs text-indigo-300">
                  POST /api/events
                </span>
              </li>
            </ul>

            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-400">
                  Telemetria desta sessão
                </span>
                <span className="font-mono text-emerald-400">
                  {recentEvents.length} evento(s)
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {hasUtms ? (
                  <>
                    UTMs detectadas:{" "}
                    <span className="font-mono text-slate-200">
                      {[utms.utm_source, utms.utm_medium, utms.utm_campaign]
                        .filter(Boolean)
                        .join(" / ")}
                    </span>
                  </>
                ) : (
                  <>
                    Teste passando{" "}
                    <code className="rounded bg-slate-800 px-1 py-0.5 text-slate-200">
                      ?utm_source=99freelas&amp;utm_campaign=demo
                    </code>{" "}
                    na URL para ver atribuição automática no WhatsApp e no lead.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
