"use client";

import { useState, type FormEvent } from "react";
import type { SiteSettings } from "@/lib/types";

interface SettingsEditorProps {
  settings: SiteSettings;
  onUpdated: (next: SiteSettings, feedback: string) => void;
}

export function SettingsEditor({ settings, onUpdated }: SettingsEditorProps) {
  const [form, setForm] = useState({
    brand_name: settings.brand_name,
    whatsapp_number: settings.whatsapp_number,
    whatsapp_default_msg: settings.whatsapp_default_msg,
    seo_title: settings.seo_title,
    seo_description: settings.seo_description,
    meta_pixel_id: settings.meta_pixel_id ?? "",
    ga_measurement_id: settings.ga_measurement_id ?? "",
    datalayer_enabled: settings.datalayer_enabled,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          meta_pixel_id: form.meta_pixel_id.trim() || null,
          ga_measurement_id: form.ga_measurement_id.trim() || null,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        settings?: SiteSettings;
      };

      if (!response.ok || !data.ok || !data.settings) {
        setError(data.error || "Não foi possível salvar as configurações.");
        return;
      }

      onUpdated(
        data.settings,
        data.message || "Configurações atualizadas com sucesso."
      );
    } catch {
      setError("Erro de conexão ao salvar configurações.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-950">
          Marca &amp; Atendimento WhatsApp
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Controla o nome exibido na LP e o comportamento padrão dos botões de
          WhatsApp (incluindo anexo automático de UTMs).
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-1">
            <label
              htmlFor="settings-brand"
              className="block text-xs font-semibold text-slate-700"
            >
              Nome da marca
            </label>
            <input
              id="settings-brand"
              type="text"
              required
              value={form.brand_name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, brand_name: e.target.value }))
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-1">
            <label
              htmlFor="settings-whatsapp"
              className="block text-xs font-semibold text-slate-700"
            >
              Número WhatsApp (com DDI + DDD)
            </label>
            <input
              id="settings-whatsapp"
              type="text"
              value={form.whatsapp_number}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  whatsapp_number: e.target.value,
                }))
              }
              placeholder="5511999999999"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="settings-whatsapp-msg"
              className="block text-xs font-semibold text-slate-700"
            >
              Mensagem padrão do WhatsApp
            </label>
            <textarea
              id="settings-whatsapp-msg"
              rows={2}
              value={form.whatsapp_default_msg}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  whatsapp_default_msg: e.target.value,
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-950">SEO On-Page</h2>
        <p className="mt-1 text-xs text-slate-500">
          Usado em <code className="font-mono">generateMetadata()</code> para
          título da aba, buscadores e compartilhamento social (Open Graph).
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="settings-seo-title"
              className="block text-xs font-semibold text-slate-700"
            >
              Título SEO
            </label>
            <input
              id="settings-seo-title"
              type="text"
              value={form.seo_title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, seo_title: e.target.value }))
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="settings-seo-desc"
              className="block text-xs font-semibold text-slate-700"
            >
              Meta Description
            </label>
            <textarea
              id="settings-seo-desc"
              rows={3}
              value={form.seo_description}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  seo_description: e.target.value,
                }))
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-950">
          Tracking, Pixels &amp; dataLayer
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Deixe os IDs em branco se ainda não quiser carregar scripts externos.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-ga"
              className="block text-xs font-semibold text-slate-700"
            >
              Google Analytics 4 (Measurement ID)
            </label>
            <input
              id="settings-ga"
              type="text"
              value={form.ga_measurement_id}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  ga_measurement_id: e.target.value,
                }))
              }
              placeholder="G-XXXXXXXXXX"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="settings-pixel"
              className="block text-xs font-semibold text-slate-700"
            >
              Meta Pixel ID
            </label>
            <input
              id="settings-pixel"
              type="text"
              value={form.meta_pixel_id}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, meta_pixel_id: e.target.value }))
              }
              placeholder="123456789012345"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <label className="mt-5 flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div>
            <span className="block text-sm font-semibold text-slate-900">
              Habilitar window.dataLayer (GTM)
            </span>
            <span className="block text-xs text-slate-500">
              Envia eventos padronizados de visualização, CTA, WhatsApp e lead
              para o dataLayer.
            </span>
          </div>
          <input
            type="checkbox"
            checked={form.datalayer_enabled}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                datalayer_enabled: e.target.checked,
              }))
            }
            className="h-5 w-5 accent-emerald-600"
          />
        </label>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Salvando configurações..." : "Salvar configurações"}
        </button>
      </div>
    </form>
  );
}
