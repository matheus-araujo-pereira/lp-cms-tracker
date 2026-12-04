"use client";

import { TrackedLink } from "@/components/TrackedLink";

interface NavbarProps {
  brandName: string;
}

const NAV_ITEMS = [
  { href: "#diferenciais", label: "Diferenciais" },
  { href: "#entregaveis", label: "Entregáveis" },
  { href: "#portfolio", label: "Cases" },
  { href: "#processo", label: "Processo" },
  { href: "#contato", label: "Orçamento" },
];

export function Navbar({ brandName }: NavbarProps) {
  const shortBrand = brandName.split("—")[0]?.trim() || brandName;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-slate-950 transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold tracking-tight text-emerald-400 shadow-sm">
            LP
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight tracking-tight sm:text-base">
              {shortBrand}
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              CMS + Conversão + Tracking
            </span>
          </div>
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <TrackedLink
            href="#contato"
            elementId="navbar_cta_budget"
            elementLabel="Pedir orçamento (Navbar)"
            className="hidden rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 sm:inline-flex"
          >
            Briefing rápido
          </TrackedLink>
          <TrackedLink
            isWhatsApp
            whatsAppContext="Header - Solicitação de Orçamento"
            elementId="navbar_whatsapp_cta"
            elementLabel="WhatsApp (Navbar)"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 sm:text-sm"
          >
            <span>WhatsApp</span>
            <span aria-hidden="true">→</span>
          </TrackedLink>
        </div>
      </div>
    </header>
  );
}
