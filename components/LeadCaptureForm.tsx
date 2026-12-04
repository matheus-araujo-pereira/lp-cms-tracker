"use client";

import { useRef, useState, type FormEvent } from "react";
import { TrackedLink } from "@/components/TrackedLink";
import {
  useTracking,
  useTrackSectionView,
} from "@/components/TrackingProvider";

interface FormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
}

interface SubmitFeedback {
  type: "success" | "demo" | "error";
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  company: "",
  message: "",
};

export function LeadCaptureForm() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { utms, track } = useTracking();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<SubmitFeedback | null>(null);

  useTrackSectionView(sectionRef, {
    eventName: "contact_section_view",
    elementId: "contact_form_section",
    elementLabel: "Seção de Formulário de Leads",
  });

  const hasUtms = Boolean(
    utms.utm_source || utms.utm_medium || utms.utm_campaign
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setFieldErrors({});
    setIsSubmitting(true);

    const sourcePage =
      typeof window !== "undefined" ? window.location.pathname : "/";

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          source_page: sourcePage,
          utm_source: utms.utm_source,
          utm_medium: utms.utm_medium,
          utm_campaign: utms.utm_campaign,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        persisted?: boolean;
        mode?: string;
        message?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFeedback({
          type: "error",
          message:
            data.error ||
            "Não foi possível enviar sua solicitação. Verifique os dados informados.",
        });
        return;
      }

      void track({
        event_name: "lead_submit",
        element_id: "lead_capture_form",
        element_label: "Envio de Formulário de Orçamento",
        target_url: "/api/leads",
        metadata: {
          persisted: Boolean(data.persisted),
          has_company: Boolean(form.company.trim()),
          has_phone: Boolean(form.phone.trim()),
        },
      });

      setFeedback({
        type: data.persisted ? "success" : "demo",
        message:
          data.message ||
          "Recebemos seu briefing! Em breve retornaremos com uma proposta.",
      });
      setForm(INITIAL_FORM);
    } catch {
      setFeedback({
        type: "error",
        message:
          "Falha de conexão ao enviar o formulário. Tente novamente ou chame pelo WhatsApp.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="contato" ref={sectionRef} className="bg-white py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-5">
          <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            Captação de Leads
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Solicite um orçamento para sua Landing Page comercial
          </h2>
          <p className="text-base leading-relaxed text-slate-600">
            Este formulário demonstra a validação com Zod no servidor, registro
            na tabela{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
              leads
            </code>{" "}
            com captura automática de UTMs e disparo imediato do evento{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
              lead_submit
            </code>{" "}
            para GA4, Meta Pixel e{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
              dataLayer
            </code>
            .
          </p>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Atribuição UTM detectada automaticamente
            </h3>
            {hasUtms ? (
              <dl className="grid grid-cols-3 gap-2 font-mono text-xs">
                <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200">
                  <dt className="text-[10px] uppercase text-slate-400">
                    source
                  </dt>
                  <dd className="mt-0.5 truncate font-semibold text-emerald-700">
                    {utms.utm_source || "—"}
                  </dd>
                </div>
                <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200">
                  <dt className="text-[10px] uppercase text-slate-400">
                    medium
                  </dt>
                  <dd className="mt-0.5 truncate font-semibold text-emerald-700">
                    {utms.utm_medium || "—"}
                  </dd>
                </div>
                <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200">
                  <dt className="text-[10px] uppercase text-slate-400">
                    campaign
                  </dt>
                  <dd className="mt-0.5 truncate font-semibold text-emerald-700">
                    {utms.utm_campaign || "—"}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs leading-relaxed text-slate-600">
                Nenhum parâmetro UTM na URL atual. Quando um anúncio de Google
                Ads, Meta Ads ou link do 99Freelas trouxer{" "}
                <code className="font-mono text-slate-800">utm_source</code>,{" "}
                <code className="font-mono text-slate-800">utm_medium</code> ou{" "}
                <code className="font-mono text-slate-800">utm_campaign</code>,
                eles são anexados ao lead automaticamente.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <p className="text-sm font-semibold text-emerald-950">
              Prefere atendimento imediato?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-emerald-800">
              Clique abaixo para abrir o WhatsApp já com a mensagem dinâmica e
              as UTMs desta sessão.
            </p>
            <TrackedLink
              isWhatsApp
              whatsAppContext="Seção de Contato - Atendimento Rápido"
              elementId="contact_sidebar_whatsapp"
              elementLabel="Atendimento rápido no WhatsApp"
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              <span>Iniciar conversa no WhatsApp</span>
              <span aria-hidden="true">→</span>
            </TrackedLink>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label
                  htmlFor="lead-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Nome completo <span className="text-rose-600">*</span>
                </label>
                <input
                  id="lead-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Ex.: Mariana Silva"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {fieldErrors.name ? (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.name}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-1">
                <label
                  htmlFor="lead-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  E-mail comercial <span className="text-rose-600">*</span>
                </label>
                <input
                  id="lead-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="mariana@empresa.com.br"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {fieldErrors.email ? (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.email}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-1">
                <label
                  htmlFor="lead-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  WhatsApp / Telefone
                </label>
                <input
                  id="lead-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="(11) 99999-9999"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="sm:col-span-1">
                <label
                  htmlFor="lead-company"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Empresa ou Projeto
                </label>
                <input
                  id="lead-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  value={form.company}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, company: e.target.value }))
                  }
                  placeholder="Ex.: Clínica Odonto / Agência"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="lead-message"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Conte rapidamente sobre seu projeto
                </label>
                <textarea
                  id="lead-message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Qual é o objetivo da landing page, prazo desejado e canais de tráfego (Google Ads, Meta Ads, orgânico)?"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {feedback ? (
              <div
                role="status"
                className={`mt-5 rounded-xl border px-4 py-3 text-sm ${
                  feedback.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : feedback.type === "demo"
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : "border-rose-200 bg-rose-50 text-rose-900"
                }`}
              >
                <p className="font-medium">{feedback.message}</p>
              </div>
            ) : null}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Resposta rápida em horário comercial. Seus dados não são
                compartilhados.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Enviando briefing..." : "Enviar briefing"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
