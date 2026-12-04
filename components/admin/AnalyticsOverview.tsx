"use client";

import type { DataSourceMode, Lead, TrackingEvent } from "@/lib/types";

interface AnalyticsOverviewProps {
  leads: Lead[];
  events: TrackingEvent[];
  activeSectionsCount: number;
  publishedCasesCount: number;
  dataSource: DataSourceMode;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AnalyticsOverview({
  leads,
  events,
  activeSectionsCount,
  publishedCasesCount,
  dataSource,
}: AnalyticsOverviewProps) {
  const whatsappClicks = events.filter(
    (ev) => ev.event_name === "whatsapp_click"
  ).length;
  const ctaClicks = events.filter(
    (ev) =>
      ev.event_name === "cta_click" || ev.event_name === "case_interest_click"
  ).length;

  const eventCounts = events.reduce<Record<string, number>>((acc, ev) => {
    acc[ev.event_name] = (acc[ev.event_name] ?? 0) + 1;
    return acc;
  }, {});

  const sortedEventTypes = Object.entries(eventCounts).sort(
    (a, b) => b[1] - a[1]
  );
  const maxCount = sortedEventTypes[0]?.[1] ?? 1;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Leads Captados
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-950">
            {leads.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {dataSource === "supabase"
              ? "Últimos 30 registros no Supabase"
              : "Registrados na vitrine interativa"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Eventos Rastreados
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-950">
            {events.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {ctaClicks} cliques em CTA / cases
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Cliques no WhatsApp
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-600">
            {whatsappClicks}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Com mensagem dinâmica e UTMs
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Conteúdo Publicado
          </p>
          <p className="mt-2 text-3xl font-bold text-indigo-600">
            {activeSectionsCount} / {publishedCasesCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Seções ativas / cases publicados
          </p>
        </div>
      </div>

      {sortedEventTypes.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-950">
            Distribuição de eventos por tipo
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Visão rápida das interações registradas em{" "}
            <code className="font-mono">tracking_events</code>.
          </p>
          <div className="mt-4 space-y-3">
            {sortedEventTypes.map(([name, count]) => {
              const widthPercent = Math.max(
                8,
                Math.round((count / maxCount) * 100)
              );
              return (
                <div key={name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-slate-800">
                      {name}
                    </span>
                    <span className="font-mono text-slate-500">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-950">
              Leads recentes
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs text-slate-600">
              {leads.length}
            </span>
          </div>

          {leads.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              Nenhum lead recebido ainda. Envie o formulário na Landing Page
              para testar a captação.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {leads.map((lead) => {
                const utmBadges = [
                  lead.utm_source ? `src:${lead.utm_source}` : null,
                  lead.utm_medium ? `med:${lead.utm_medium}` : null,
                  lead.utm_campaign ? `cmp:${lead.utm_campaign}` : null,
                ].filter(Boolean) as string[];

                return (
                  <li key={lead.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-950">
                          {lead.name}
                          {lead.company ? (
                            <span className="ml-1.5 font-normal text-slate-500">
                              • {lead.company}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-slate-600">
                          {lead.email}
                          {lead.phone ? ` • ${lead.phone}` : ""}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400">
                        {formatDate(lead.created_at)}
                      </span>
                    </div>

                    {lead.message ? (
                      <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700">
                        {lead.message}
                      </p>
                    ) : null}

                    {utmBadges.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {utmBadges.map((badge) => (
                          <span
                            key={badge}
                            className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-950">
              Eventos recentes
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs text-slate-600">
              {events.length}
            </span>
          </div>

          {events.length === 0 ? (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              Nenhum evento registrado ainda.
            </p>
          ) : (
            <ul className="mt-4 max-h-[28rem] space-y-2.5 overflow-y-auto pr-1">
              {events.map((ev) => (
                <li
                  key={ev.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
                      {ev.event_name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {formatDate(ev.created_at)}
                    </span>
                  </div>
                  {ev.element_label ? (
                    <p className="mt-1.5 text-xs font-medium text-slate-800">
                      {ev.element_label}
                    </p>
                  ) : null}
                  {ev.element_id ? (
                    <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                      id: {ev.element_id}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
