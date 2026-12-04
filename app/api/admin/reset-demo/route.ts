import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { resetDemoStore } from "@/lib/demo-store";
import { revalidateLandingCache } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const authorized = await isAdminRequestAuthorized(request);
  if (!authorized) {
    return Response.json(
      { ok: false, error: "Acesso não autorizado." },
      { status: 401 }
    );
  }

  const snapshot = resetDemoStore();
  revalidateLandingCache();

  return Response.json(
    {
      ok: true,
      ...snapshot,
      dataSource: "demo",
      message: "Vitrine restaurada para o conteúdo demonstrativo inicial.",
    },
    { status: 200 }
  );
}
