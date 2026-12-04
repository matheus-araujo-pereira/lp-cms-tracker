import { z } from "zod";
import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { updateDemoSettings } from "@/lib/demo-store";
import {
  createSupabaseServiceClient,
  revalidateLandingCache,
} from "@/lib/supabase/server";

const optionalNullableId = z
  .string()
  .trim()
  .max(40)
  .optional()
  .nullable()
  .transform((value) => (value && value.length > 0 ? value : null))
  .refine(
    (value) => value === null || /^[A-Za-z0-9_-]{3,40}$/.test(value),
    "Use apenas letras, números, hífen ou underscore."
  );

const settingsSchema = z.object({
  brand_name: z
    .string()
    .trim()
    .min(2, "Informe o nome da marca.")
    .max(140, "Máximo de 140 caracteres."),
  whatsapp_number: z
    .string()
    .trim()
    .max(30, "Número de WhatsApp muito longo.")
    .default(""),
  whatsapp_default_msg: z
    .string()
    .trim()
    .max(500, "Mensagem padrão muito longa.")
    .default(""),
  seo_title: z.string().trim().max(160, "Máximo de 160 caracteres.").default(""),
  seo_description: z
    .string()
    .trim()
    .max(320, "Máximo de 320 caracteres.")
    .default(""),
  meta_pixel_id: optionalNullableId,
  ga_measurement_id: optionalNullableId,
  datalayer_enabled: z.boolean(),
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

  const parsed = settingsSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Dados inválidos.",
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const supabase = createSupabaseServiceClient();

  if (!supabase) {
    const updated = updateDemoSettings(payload);
    revalidateLandingCache();

    return Response.json(
      {
        ok: true,
        persisted: false,
        mode: "demo_fallback",
        settings: updated,
        message:
          "Configurações atualizadas em modo demonstração (memória local do servidor).",
      },
      { status: 200 }
    );
  }

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .upsert(
        {
          slug: "default",
          ...payload,
        },
        { onConflict: "slug" }
      )
      .select("*")
      .single();

    if (error) {
      console.error("[api/admin/settings] Erro Supabase:", error);
      return Response.json(
        { ok: false, error: `Erro ao salvar no Supabase: ${error.message}` },
        { status: 502 }
      );
    }

    revalidateLandingCache();

    return Response.json(
      {
        ok: true,
        persisted: true,
        settings: data,
        message: "Configurações salvas e cache da Landing Page atualizado.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/admin/settings] Exceção:", error);
    return Response.json(
      { ok: false, error: "Erro interno ao salvar configurações." },
      { status: 500 }
    );
  }
}
