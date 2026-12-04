import { cookies } from "next/headers";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionCookieValue,
  isAdminKeyRequired,
  verifyAdminKey,
} from "@/lib/admin/auth";

const loginSchema = z.object({
  accessKey: z.string().trim().min(1, "Informe a chave de acesso."),
});

export async function POST(request: Request) {
  if (!isAdminKeyRequired()) {
    return Response.json(
      {
        ok: true,
        mode: "demo_open",
        message: "ADMIN_ACCESS_KEY não configurada; acesso liberado em modo demo.",
      },
      { status: 200 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Payload JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "Informe a chave administrativa." },
      { status: 400 }
    );
  }

  if (!verifyAdminKey(parsed.data.accessKey)) {
    return Response.json(
      { ok: false, error: "Chave de acesso inválida." },
      { status: 401 }
    );
  }

  const cookieValue = createAdminSessionCookieValue();
  if (cookieValue) {
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, cookieValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
  }

  return Response.json(
    { ok: true, message: "Acesso administrativo liberado." },
    { status: 200 }
  );
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);

  return Response.json(
    { ok: true, message: "Sessão administrativa encerrada." },
    { status: 200 }
  );
}
