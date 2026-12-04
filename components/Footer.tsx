import Link from "next/link";
import type { DataSourceMode, SiteSettings } from "@/lib/types";

interface FooterProps {
  settings: SiteSettings;
  dataSource: DataSourceMode;
}

export function Footer({ settings, dataSource }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-white">
            {settings.brand_name}
          </p>
          <p className="text-xs text-slate-400">
            Vitrine demonstrativa full-stack de Landing Page comercial com CMS
            sem código, captação de leads e tracking em Next.js.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1 font-mono text-slate-300">
            Modo:{" "}
            {dataSource === "supabase"
              ? "Supabase Live"
              : "Vitrine Interativa"}
          </span>
          <Link
            href="/admin"
            className="font-semibold text-slate-200 transition-colors hover:text-emerald-400"
          >
            Painel /admin
          </Link>
          <a
            href="/api/health"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-emerald-400 transition-colors hover:text-emerald-300"
          >
            /api/health
          </a>
        </div>
      </div>
    </footer>
  );
}
