import { z } from "zod";
import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { updateDemoSection } from "@/lib/demo-store";
import {
  createSupabaseServiceClient,
  revalidateLandingCache,
} from "@/lib/supabase/server";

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
  const supabase = createSupabaseServiceClient();

  if (!supabase) {
    const updated = updateDemoSection(id, fields);
    if (!updated) {
      return Response.json(
        { ok: false, error: "Seção não encontrada no estado de demonstração." },
        { status: 404 }
      );
    }

    revalidateLandingCache();
    return Response.json(
      {
        ok: true,
        persisted: false,
        mode: "demo_fallback",
        section: updated,
        message: "Seção atualizada em modo demonstração.",
      },
      { status: 200 }
    );
  }

  try {
    const { data, error } = await supabase
      .from("landing_sections")
      .update(fields)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      console.error("[api/admin/sections] Erro Supabase:", error);
      return Response.json(
        { ok: false, error: `Erro ao atualizar seção: ${error.message}` },
        { status: 502 }
      );
    }

    revalidateLandingCache();
    return Response.json(
      {
        ok: true,
        persisted: true,
        section: data,
        message: "Seção salva e Landing Page revalidada.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/admin/sections] Exceção:", error);
    return Response.json(
      { ok: false, error: "Erro interno ao atualizar seção." },
      { status: 500 }
    );
  }
}
