import { z } from "zod";
import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { updateDemoSection } from "@/lib/demo-store";
import { revalidateLandingCache } from "@/lib/supabase/server";

const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null));

const sectionUpdateSchema = z.object({
  id: z.string().trim().min(1, "ID da seção é obrigatório."),
  title: z
    .string()
    .trim()
    .min(2, "Informe o título da seção.")
    .max(220, "Título excede 220 caracteres."),
  subtitle: nullableText(400),
  body: nullableText(3000),
  cta_label: nullableText(120),
  cta_href: nullableText(300),
  sort_order: z.coerce.number().int().min(0).max(999),
  is_active: z.boolean(),
});

export async function PATCH(request: Request) {
  const authorized = await isAdminRequestAuthorized(request);
  if (!authorized) {
    return Response.json(
      { ok: false, error: "Acesso não autorizado. Autentique-se no /admin." },
      { status: 401 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Payload JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = sectionUpdateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Dados da seção inválidos.",
      },
      { status: 400 }
    );
  }

  const { id, ...fields } = parsed.data;
  const updated = updateDemoSection(id, fields);

  if (!updated) {
    return Response.json(
      { ok: false, error: "Seção não encontrada na vitrine." },
      { status: 404 }
    );
  }

  revalidateLandingCache();
  return Response.json(
    {
      ok: true,
      persisted: true,
      mode: "demo_vitrine",
      section: updated,
      message: "Seção atualizada e Landing Page revalidada.",
    },
    { status: 200 }
  );
}
