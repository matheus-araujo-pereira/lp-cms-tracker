import { connection } from "next/server";
import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { getAdminDashboardData } from "@/lib/supabase/server";

export async function GET(request: Request) {
  await connection();

  const authorized = await isAdminRequestAuthorized(request);
  if (!authorized) {
    return Response.json(
      { ok: false, error: "Acesso não autorizado. Informe a ADMIN_ACCESS_KEY." },
      { status: 401 }
    );
  }

  const data = await getAdminDashboardData();
  return Response.json({ ok: true, ...data }, { status: 200 });
}
