import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { resetDemoStore } from "@/lib/demo-store";
import {
  isSupabaseConfigured,
  revalidateLandingCache,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  const authorized = await isAdminRequestAuthorized(request);
  if (!authorized) {
    return Response.json(
      { ok: false, error: "Acesso não autorizado." },
      { status: 401 }
    );
  }

  if (isSupabaseConfigured()) {
    return Response.json(
      {
        ok: false,
        error: "Reset de demonstração disponível apenas em modo fallback local.",
      },
      { status: 400 }
    );
  }

  const snapshot = resetDemoStore();
  revalidateLandingCache();

  return Response.json(
    {
      ok: true,
      ...snapshot,
      dataSource: "fallback",
      message: "Estado de demonstração restaurado para o seed inicial.",
    },
    { status: 200 }
  );
}
