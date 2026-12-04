"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnalyticsOverview } from "@/components/admin/AnalyticsOverview";
import { PortfolioCasesEditor } from "@/components/admin/PortfolioCasesEditor";
import { SectionsEditor } from "@/components/admin/SectionsEditor";
import { SettingsEditor } from "@/components/admin/SettingsEditor";
import type {
  AdminDashboardData,
  LandingSection,
  PortfolioCase,
  SiteSettings,
} from "@/lib/types";

interface AdminDashboardProps {
  initialData: AdminDashboardData;
  isKeyRequired: boolean;
}

type AdminTab = "overview" | "settings" | "sections" | "cases";

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "overview", label: "Visão Geral & Leads" },
  { id: "settings", label: "Configurações & Tracking" },
  { id: "sections", label: "Seções da LP" },
  { id: "cases", label: "Cases de Portfólio" },
];

export function AdminDashboard({
  initialData,
  isKeyRequired,
}: AdminDashboardProps) {
  const router = useRouter();
  const [data, setData] = useState<AdminDashboardData>(initialData);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [toast, setToast] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [resetting, setResetting] = useState(false);

  function showToast(message: string) {
    setToast(message);
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const response = await fetch("/api/admin/overview", {
        cache: "no-store",
      });
      if (response.ok) {
        const next = (await response.json()) as AdminDashboardData & {
          ok?: boolean;
        };
        setData({
          settings: next.settings,
          sections: next.sections,
          cases: next.cases,
          leads: next.leads,
          events: next.events,
          dataSource: next.dataSource,
        });
        showToast("Dados atualizados.");
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function handleResetDemo() {
    setResetting(true);
    try {
      const response = await fetch("/api/admin/reset-demo", {
        method: "POST",
      });
      if (response.ok) {
        const next = (await response.json()) as AdminDashboardData & {
          message?: string;
        };
        setData({
          settings: next.settings,
          sections: next.sections,
          cases: next.cases,
          leads: next.leads,
          events: next.events,
          dataSource: next.dataSource,
        });
        showToast(next.message || "Modo demonstração restaurado.");
      }
    } finally {
      setResetting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  function handleSettingsUpdated(nextSettings: SiteSettings, message: string) {
    setData((prev) => ({ ...prev, settings: nextSettings }));
    showToast(message);
  }

  function handleSectionUpdated(
    updatedSection: LandingSection,
    message: string
  ) {
    setData((prev) => ({
      ...prev,
      sections: prev.sections
        .map((item) => (item.id === updatedSection.id ? updatedSection : item))
        .sort((a, b) => a.sort_order - b.sort_order),
    }));
    showToast(message);
  }

  function handleCaseCreated(created: PortfolioCase, message: string) {
    setData((prev) => ({
      ...prev,
      cases: [...prev.cases, created].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
    }));
    showToast(message);
  }

  function handleCaseUpdated(updated: PortfolioCase, message: string) {
    setData((prev) => ({
      ...prev,
      cases: prev.cases
        .map((item) => (item.id === updated.id ? updated : item))
        .sort((a, b) => a.sort_order - b.sort_order),
    }));
    showToast(message);
  }

  const activeSectionsCount = data.sections.filter((s) => s.is_active).length;
  const publishedCasesCount = data.cases.filter((c) => c.is_published).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-xs font-bold text-emerald-400">
              CMS
            </span>
            <div>
              <h1 className="text-base font-bold leading-tight text-slate-950">
                Painel Administrativo — LP CMS Tracker
              </h1>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    data.dataSource === "supabase"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {data.dataSource === "supabase"
                    ? "Supabase Conectado"
                    : "Modo Fallback / Demo"}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    isKeyRequired
                      ? "bg-indigo-50 text-indigo-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {isKeyRequired
                    ? "Protegido por ADMIN_ACCESS_KEY"
                    : "Acesso Demo Aberto (sem ADMIN_ACCESS_KEY)"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              {refreshing ? "Atualizando..." : "Atualizar"}
            </button>

            {data.dataSource === "fallback" ? (
              <button
                type="button"
                onClick={handleResetDemo}
                disabled={resetting}
                className="cursor-pointer rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-60"
              >
                {resetting ? "Restaurando..." : "Restaurar seed"}
              </button>
            ) : null}

            <Link
              href="/"
              className="rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
            >
              Ver Landing Page ↗
            </Link>

            {isKeyRequired ? (
              <button
                type="button"
                onClick={handleLogout}
                className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
              >
                Sair
              </button>
            ) : null}
          </div>
        </div>

        <nav
          aria-label="Abas do painel"
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                  active
                    ? "border-emerald-600 text-emerald-700"
                    : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {data.dataSource === "fallback" || !isKeyRequired ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-xs leading-relaxed text-amber-900">
            <p className="font-semibold">
              Ambiente em modo demonstração / local
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {data.dataSource === "fallback" ? (
                <li>
                  Variáveis do Supabase não detectadas: alterações são aplicadas
                  na sessão/memória do servidor para teste imediato na LP.
                  Configure{" "}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
                  <code className="font-mono">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>{" "}
                  e{" "}
                  <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
                  para persistir no PostgreSQL.
                </li>
              ) : null}
              {!isKeyRequired ? (
                <li>
                  <code className="font-mono">ADMIN_ACCESS_KEY</code> não
                  definida: edição liberada sem login para facilitar testes
                  locais. Defina a chave em produção para exigir autenticação.
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}

        {toast ? (
          <div
            role="status"
            className="flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="cursor-pointer text-xs font-bold text-emerald-700 hover:text-emerald-950"
            >
              Fechar
            </button>
          </div>
        ) : null}

        {activeTab === "overview" ? (
          <AnalyticsOverview
            leads={data.leads}
            events={data.events}
            activeSectionsCount={activeSectionsCount}
            publishedCasesCount={publishedCasesCount}
            dataSource={data.dataSource}
          />
        ) : null}

        {activeTab === "settings" ? (
          <SettingsEditor
            key={data.settings.updated_at}
            settings={data.settings}
            onUpdated={handleSettingsUpdated}
          />
        ) : null}

        {activeTab === "sections" ? (
          <SectionsEditor
            sections={data.sections}
            onUpdated={handleSectionUpdated}
          />
        ) : null}

        {activeTab === "cases" ? (
          <PortfolioCasesEditor
            cases={data.cases}
            onCreated={handleCaseCreated}
            onUpdated={handleCaseUpdated}
          />
        ) : null}
      </main>
    </div>
  );
}
