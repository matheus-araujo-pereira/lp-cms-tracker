"use client";

import { useRef } from "react";
import { TrackedLink } from "@/components/TrackedLink";
import { useTrackSectionView } from "@/components/TrackingProvider";
import type { PortfolioCase } from "@/lib/types";

interface PortfolioSectionProps {
  cases: PortfolioCase[];
}

export function PortfolioSection({ cases }: PortfolioSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useTrackSectionView(sectionRef, {
    eventName: "portfolio_view",
    elementId: "portfolio_section",
    elementLabel: "Seção de Cases de Portfólio",
  });

  if (cases.length === 0) {
    return null;
  }

  return (
    <section
      id="portfolio"
      ref={sectionRef}
      className="border-y border-slate-200 bg-slate-50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              Cases &amp; Resultados
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Projetos construídos para gerar leads e ROI mensurável
            </h2>
            <p className="text-base text-slate-600">
              Exemplos dinâmicos carregados da tabela{" "}
              <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                portfolio_cases
              </code>{" "}
              para demonstrar provas sociais gerenciáveis pelo cliente.
            </p>
          </div>

          <TrackedLink
            isWhatsApp
            whatsAppContext="Portfólio - Quero um case semelhante"
            elementId="portfolio_header_whatsapp"
            elementLabel="Pedir proposta baseada nos cases"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:border-slate-400 hover:bg-slate-100"
          >
            <span>Quero um projeto parecido</span>
            <span aria-hidden="true">→</span>
          </TrackedLink>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {cases.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {item.client_segment}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold leading-snug text-slate-950">
                  {item.title}
                </h3>

                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
                    Destaque de conversão
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-emerald-950">
                    {item.metric_highlight}
                  </p>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <div className="mt-6 space-y-4 border-t border-slate-100 pt-4">
                {item.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                <TrackedLink
                  isWhatsApp
                  eventName="case_interest_click"
                  whatsAppContext={`Case: ${item.title}`}
                  whatsAppMessage={`Olá! Gostei do case "${item.title}" e quero um orçamento para uma landing page no mesmo padrão.`}
                  elementId={`case_cta_${item.id}`}
                  elementLabel={`Interesse no case: ${item.title}`}
                  metadata={{
                    case_id: item.id,
                    client_segment: item.client_segment,
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
                >
                  <span>Solicitar proposta nesse padrão</span>
                  <span aria-hidden="true">→</span>
                </TrackedLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
