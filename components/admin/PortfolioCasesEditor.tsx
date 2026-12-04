"use client";

import { useState, type FormEvent } from "react";
import type { PortfolioCase } from "@/lib/types";

interface PortfolioCasesEditorProps {
  cases: PortfolioCase[];
  onCreated: (created: PortfolioCase, feedback: string) => void;
  onUpdated: (updated: PortfolioCase, feedback: string) => void;
}

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);
}

interface ExistingCaseCardProps {
  item: PortfolioCase;
  onUpdated: (updated: PortfolioCase, feedback: string) => void;
}

function ExistingCaseCard({ item, onUpdated }: ExistingCaseCardProps) {
  const [form, setForm] = useState({
    title: item.title,
    client_segment: item.client_segment,
    summary: item.summary,
    metric_highlight: item.metric_highlight,
    tagsText: item.tags.join(", "),
    sort_order: item.sort_order,
    is_published: item.is_published,
  });
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function savePatch(
    payload: Record<string, unknown>,
    isToggleOnly = false
  ) {
    setError(null);
    if (isToggleOnly) {
      setToggling(true);
    } else {
      setSaving(true);
    }

    try {
      const response = await fetch("/api/admin/cases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, ...payload }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        portfolioCase?: PortfolioCase;
      };

      if (!response.ok || !data.ok || !data.portfolioCase) {
        setError(data.error || "Erro ao atualizar case.");
        return;
      }

      setForm((prev) => ({
        ...prev,
        is_published: data.portfolioCase!.is_published,
      }));
      onUpdated(data.portfolioCase, data.message || "Case atualizado.");
    } catch {
      setError("Falha de rede ao salvar case.");
    } finally {
      setSaving(false);
      setToggling(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void savePatch({
      title: form.title,
      client_segment: form.client_segment,
      summary: form.summary,
      metric_highlight: form.metric_highlight,
      tags: parseTags(form.tagsText),
      sort_order: form.sort_order,
      is_published: form.is_published,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              form.is_published
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {form.is_published ? "Publicado" : "Rascunho"}
          </span>
          <span className="font-mono text-xs text-slate-400">
            ordem #{form.sort_order}
          </span>
        </div>

        <button
          type="button"
          disabled={toggling}
          onClick={() =>
            void savePatch({ is_published: !form.is_published }, true)
          }
          className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
        >
          {toggling
            ? "Atualizando..."
            : form.is_published
              ? "Mover para rascunho"
              : "Publicar case"}
        </button>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Título do case
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, title: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-4">
          <label className="block text-xs font-semibold text-slate-700">
            Segmento do cliente
          </label>
          <input
            type="text"
            required
            value={form.client_segment}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, client_segment: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700">
            Ordem
          </label>
          <input
            type="number"
            min={0}
            max={999}
            value={form.sort_order}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                sort_order: Number(e.target.value) || 0,
              }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Métrica de destaque
          </label>
          <input
            type="text"
            required
            value={form.metric_highlight}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                metric_highlight: e.target.value,
              }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Tags (separadas por vírgula)
          </label>
          <input
            type="text"
            value={form.tagsText}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, tagsText: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-12">
          <label className="block text-xs font-semibold text-slate-700">
            Resumo
          </label>
          <textarea
            rows={2}
            required
            value={form.summary}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, summary: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Salvar alterações"}
        </button>
      </div>
    </form>
  );
}

export function PortfolioCasesEditor({
  cases,
  onCreated,
  onUpdated,
}: PortfolioCasesEditorProps) {
  const [newCase, setNewCase] = useState({
    title: "",
    client_segment: "",
    metric_highlight: "",
    summary: "",
    tagsText: "Next.js, Supabase, GA4",
    sort_order: cases.length + 1,
    is_published: true,
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCreating(true);

    try {
      const response = await fetch("/api/admin/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newCase.title,
          client_segment: newCase.client_segment,
          metric_highlight: newCase.metric_highlight,
          summary: newCase.summary,
          tags: parseTags(newCase.tagsText),
          sort_order: newCase.sort_order,
          is_published: newCase.is_published,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        portfolioCase?: PortfolioCase;
      };

      if (!response.ok || !data.ok || !data.portfolioCase) {
        setError(data.error || "Não foi possível criar o case.");
        return;
      }

      onCreated(data.portfolioCase, data.message || "Novo case adicionado.");
      setNewCase({
        title: "",
        client_segment: "",
        metric_highlight: "",
        summary: "",
        tagsText: "Next.js, Supabase, GA4",
        sort_order: cases.length + 2,
        is_published: true,
      });
    } catch {
      setError("Erro de conexão ao criar case.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6 shadow-sm"
      >
        <h2 className="text-base font-bold text-slate-950">
          + Adicionar novo case de portfólio
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Publica imediatamente um novo card na seção de portfólio da Landing
          Page.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label className="block text-xs font-semibold text-slate-700">
              Título *
            </label>
            <input
              type="text"
              required
              value={newCase.title}
              onChange={(e) =>
                setNewCase((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Ex.: LP de Conversão para Escritório Jurídico"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-700">
              Segmento *
            </label>
            <input
              type="text"
              required
              value={newCase.client_segment}
              onChange={(e) =>
                setNewCase((prev) => ({
                  ...prev,
                  client_segment: e.target.value,
                }))
              }
              placeholder="Ex.: Advocacia / SaaS"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Ordem
            </label>
            <input
              type="number"
              min={0}
              max={999}
              value={newCase.sort_order}
              onChange={(e) =>
                setNewCase((prev) => ({
                  ...prev,
                  sort_order: Number(e.target.value) || 0,
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-6">
            <label className="block text-xs font-semibold text-slate-700">
              Métrica de resultado *
            </label>
            <input
              type="text"
              required
              value={newCase.metric_highlight}
              onChange={(e) =>
                setNewCase((prev) => ({
                  ...prev,
                  metric_highlight: e.target.value,
                }))
              }
              placeholder="Ex.: +54% em contatos qualificados via WhatsApp"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-6">
            <label className="block text-xs font-semibold text-slate-700">
              Tags (separadas por vírgula)
            </label>
            <input
              type="text"
              value={newCase.tagsText}
              onChange={(e) =>
                setNewCase((prev) => ({ ...prev, tagsText: e.target.value }))
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-12">
            <label className="block text-xs font-semibold text-slate-700">
              Resumo *
            </label>
            <textarea
              rows={2}
              required
              value={newCase.summary}
              onChange={(e) =>
                setNewCase((prev) => ({ ...prev, summary: e.target.value }))
              }
              placeholder="Descreva o desafio, o que foi implementado e o resultado obtido."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={newCase.is_published}
              onChange={(e) =>
                setNewCase((prev) => ({
                  ...prev,
                  is_published: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-emerald-600"
            />
            <span>Publicar imediatamente</span>
          </label>

          <button
            type="submit"
            disabled={creating}
            className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            {creating ? "Criando case..." : "Adicionar case"}
          </button>
        </div>

        {error ? (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
            {error}
          </p>
        ) : null}
      </form>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Cases cadastrados ({cases.length})
        </h3>
        {cases.map((item) => (
          <ExistingCaseCard
            key={`${item.id}-${item.title}-${item.is_published}-${item.sort_order}`}
            item={item}
            onUpdated={onUpdated}
          />
        ))}
      </div>
    </div>
  );
}
