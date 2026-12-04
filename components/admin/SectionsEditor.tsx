"use client";

import { useState, type FormEvent } from "react";
import type { LandingSection } from "@/lib/types";

interface SectionsEditorProps {
  sections: LandingSection[];
  onUpdated: (updated: LandingSection, feedback: string) => void;
}

interface SectionCardFormProps {
  section: LandingSection;
  onUpdated: (updated: LandingSection, feedback: string) => void;
}

function SectionCardForm({ section, onUpdated }: SectionCardFormProps) {
  const [form, setForm] = useState({
    title: section.title,
    subtitle: section.subtitle ?? "",
    body: section.body ?? "",
    cta_label: section.cta_label ?? "",
    cta_href: section.cta_href ?? "",
    sort_order: section.sort_order,
    is_active: section.is_active,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const response = await fetch("/api/admin/sections", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: section.id,
          ...form,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        section?: LandingSection;
      };

      if (!response.ok || !data.ok || !data.section) {
        setError(data.error || "Não foi possível salvar esta seção.");
        return;
      }

      onUpdated(
        data.section,
        data.message || `Seção "${section.key}" atualizada.`
      );
    } catch {
      setError("Erro de conexão ao salvar seção.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
            {section.key}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              form.is_active
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {form.is_active ? "Ativa na LP" : "Oculta"}
          </span>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, is_active: e.target.checked }))
            }
            className="h-4 w-4 accent-emerald-600"
          />
          <span>Exibir seção</span>
        </label>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-9">
          <label className="block text-xs font-semibold text-slate-700">
            Título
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

        <div className="sm:col-span-3">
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

        <div className="sm:col-span-12">
          <label className="block text-xs font-semibold text-slate-700">
            Subtítulo
          </label>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, subtitle: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-12">
          <label className="block text-xs font-semibold text-slate-700">
            Corpo do texto
          </label>
          <textarea
            rows={3}
            value={form.body}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, body: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Texto do botão (CTA)
          </label>
          <input
            type="text"
            value={form.cta_label}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, cta_label: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="sm:col-span-6">
          <label className="block text-xs font-semibold text-slate-700">
            Link do CTA (ex.: #contato, #portfolio, URL)
          </label>
          <input
            type="text"
            value={form.cta_href}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, cta_href: e.target.value }))
            }
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Salvando..." : `Salvar "${section.key}"`}
        </button>
      </div>
    </form>
  );
}

export function SectionsEditor({ sections, onUpdated }: SectionsEditorProps) {
  return (
    <div className="space-y-5">
      {sections.map((section) => (
        <SectionCardForm
          key={`${section.id}-${section.updated_at}`}
          section={section}
          onUpdated={onUpdated}
        />
      ))}
    </div>
  );
}
