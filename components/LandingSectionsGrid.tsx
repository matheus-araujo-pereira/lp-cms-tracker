"use client";

import { TrackedLink } from "@/components/TrackedLink";
import type { LandingSection } from "@/lib/types";

interface LandingSectionsGridProps {
  sections: LandingSection[];
}

const SECTION_BADGES: Record<string, string> = {
  diferenciais: "Diferenciais",
  entregaveis: "Escopo & Entregáveis",
  processo: "Metodologia",
  cta_final: "Próximo Passo",
};

function parseProcessSteps(body: string | null): string[] | null {
  if (!body) return null;
  const matches = body.split(/;\s*/).map((item) => item.trim());
  const numbered = matches.filter((item) => /^\d+\)/.test(item));
  return numbered.length >= 2 ? numbered : null;
}

export function LandingSectionsGrid({ sections }: LandingSectionsGridProps) {
  if (sections.length === 0) {
    return null;
  }

  return (
    <div className="divide-y divide-slate-200/80">
      {sections.map((section, index) => {
        const badge = SECTION_BADGES[section.key] ?? `Seção ${index + 1}`;
        const processSteps =
          section.key === "processo" ? parseProcessSteps(section.body) : null;
        const isFinalCta = section.key === "cta_final";

        if (isFinalCta) {
          return (
            <section
              key={section.id}
              id={section.key}
              className="bg-slate-950 py-16 text-white sm:py-20"
            >
              <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/60 p-8 shadow-xl sm:p-12">
                  <span className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    {badge}
                  </span>
                  <h2 className="mt-4 max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-4xl">
                    {section.title}
                  </h2>
                  {section.subtitle ? (
                    <p className="mt-3 max-w-2xl text-base text-slate-300 sm:text-lg">
                      {section.subtitle}
                    </p>
                  ) : null}
                  {section.body ? (
                    <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
                      {section.body}
                    </p>
                  ) : null}

                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    {section.cta_label ? (
                      <TrackedLink
                        href={section.cta_href || "#contato"}
                        elementId={`section_${section.key}_cta`}
                        elementLabel={section.cta_label}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                      >
                        <span>{section.cta_label}</span>
                        <span aria-hidden="true">→</span>
                      </TrackedLink>
                    ) : null}
                    <TrackedLink
                      isWhatsApp
                      whatsAppContext={`CTA Final - ${section.title}`}
                      elementId={`section_${section.key}_whatsapp`}
                      elementLabel="Conversar direto no WhatsApp"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-slate-500 hover:bg-slate-800"
                    >
                      <span>Chamar no WhatsApp agora</span>
                    </TrackedLink>
                  </div>
                </div>
              </div>
            </section>
          );
        }

        const isAltBg = index % 2 === 1;

        return (
          <section
            key={section.id}
            id={section.key}
            className={`${
              isAltBg ? "bg-slate-50" : "bg-white"
            } py-16 sm:py-20`}
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                <div className="space-y-4 lg:col-span-5">
                  <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                    {badge}
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                    {section.title}
                  </h2>
                  {section.subtitle ? (
                    <p className="text-base leading-relaxed text-slate-600">
                      {section.subtitle}
                    </p>
                  ) : null}
                  {section.cta_label ? (
                    <div className="pt-2">
                      <TrackedLink
                        href={section.cta_href || "#contato"}
                        elementId={`section_${section.key}_cta`}
                        elementLabel={section.cta_label}
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                      >
                        <span>{section.cta_label}</span>
                        <span aria-hidden="true">→</span>
                      </TrackedLink>
                    </div>
                  ) : null}
                </div>

                <div className="lg:col-span-7">
                  {processSteps ? (
                    <ol className="grid gap-4 sm:grid-cols-2">
                      {processSteps.map((step, stepIndex) => {
                        const cleanText = step.replace(/^\d+\)\s*/, "");
                        return (
                          <li
                            key={step}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                          >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                              0{stepIndex + 1}
                            </span>
                            <p className="mt-3 text-sm font-medium leading-relaxed text-slate-700">
                              {cleanText}
                            </p>
                          </li>
                        );
                      })}
                    </ol>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                      {section.body ? (
                        <p className="text-base leading-relaxed text-slate-700">
                          {section.body}
                        </p>
                      ) : null}

                      <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
                        <div className="rounded-xl bg-slate-50 p-3.5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Editável no CMS
                          </p>
                          <p className="mt-1 font-mono text-xs text-slate-700">
                            landing_sections.key = &quot;{section.key}&quot;
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3.5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            CTA Rastreado
                          </p>
                          <p className="mt-1 font-mono text-xs text-slate-700">
                            event: cta_click → /api/events
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
