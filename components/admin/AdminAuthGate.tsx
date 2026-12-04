"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function AdminAuthGate() {
  const router = useRouter();
  const [accessKey, setAccessKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessKey }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error || "Chave inválida. Tente novamente.");
        return;
      }

      setAccessKey("");
      router.refresh();
    } catch {
      setError("Erro de rede ao validar a chave administrativa.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-slate-950">
            LP
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              Painel CMS &amp; Tracking
            </h1>
            <p className="text-xs text-slate-400">
              Acesso protegido por ADMIN_ACCESS_KEY
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-300">
          Informe a chave administrativa configurada no ambiente para editar
          seções, cases, SEO, pixels e visualizar leads captados.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-access-key"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Chave de acesso
            </label>
            <input
              id="admin-access-key"
              type="password"
              required
              autoFocus
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              placeholder="Digite sua ADMIN_ACCESS_KEY"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Validando acesso..." : "Desbloquear painel"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-800 pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-slate-400 transition-colors hover:text-white"
          >
            ← Voltar para a Landing Page
          </Link>
        </div>
      </div>
    </div>
  );
}
