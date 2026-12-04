import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import {
  isAdminAuthenticatedFromCookies,
  isAdminKeyRequired,
} from "@/lib/admin/auth";
import { getAdminDashboardData } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Painel CMS & Tracking | LP CMS Tracker",
  description:
    "Edição sem código da Landing Page, configurações de SEO, pixels, cases de portfólio e monitoramento de leads/eventos.",
  robots: {
    index: false,
    follow: false,
  },
};

function AdminLoadingShell() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-500" />
        <span className="text-sm font-medium text-slate-700">
          Carregando painel CMS...
        </span>
      </div>
    </div>
  );
}

async function AdminContent() {
  await connection();

  const isKeyRequired = isAdminKeyRequired();
  const isAuthenticated = await isAdminAuthenticatedFromCookies();

  if (isKeyRequired && !isAuthenticated) {
    return <AdminAuthGate />;
  }

  const initialData = await getAdminDashboardData();

  return (
    <AdminDashboard
      initialData={initialData}
      isKeyRequired={isKeyRequired}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminLoadingShell />}>
      <AdminContent />
    </Suspense>
  );
}
