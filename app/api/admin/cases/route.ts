import { z } from "zod";
import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { createDemoCase, updateDemoCase } from "@/lib/demo-store";
import { revalidateLandingCache } from "@/lib/supabase/server";

const tagsSchema = z
  .array(z.string().trim().min(1).max(40))
  .max(12)
  .default([]);

const createCaseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Informe o título do case.")
    .max(180, "Máximo de 180 caracteres."),
  client_segment: z
    .string()
    .trim()
    .min(2, "Informe o segmento do cliente.")
    .max(100, "Máximo de 100 caracteres."),
  summary: z
    .string()
    .trim()
    .min(10, "Escreva um resumo de pelo menos 10 caracteres.")
    .max(1200, "Máximo de 1200 caracteres."),
  metric_highlight: z
    .string()
    .trim()
    .min(3, "Informe o destaque de resultado/métrica.")
    .max(140, "Máximo de 140 caracteres."),
  tags: tagsSchema,
  sort_order: z.coerce.number().int().min(0).max(999).default(10),
  is_published: z.boolean().default(true),
});

const updateCaseSchema = z.object({
  id: z.string().trim().min(1, "ID do case é obrigatório."),
  title: z.string().trim().min(3).max(180).optional(),
  client_segment: z.string().trim().min(2).max(100).optional(),
  summary: z.string().trim().min(10).max(1200).optional(),
  metric_highlight: z.string().trim().min(3).max(140).optional(),
  tags: tagsSchema.optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
  is_published: z.boolean().optional(),
});

export async function POST(request: Request) {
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

  const parsed = createCaseSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Dados do case inválidos.",
      },
      { status: 400 }
    );
  }

  const created = createDemoCase(parsed.data);
  revalidateLandingCache();

  return Response.json(
    {
      ok: true,
      persisted: true,
      mode: "demo_vitrine",
      portfolioCase: created,
      message: "Case adicionado à vitrine e Landing Page revalidada.",
    },
    { status: 201 }
  );
}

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

  const parsed = updateCaseSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message || "Dados do case inválidos.",
      },
      { status: 400 }
    );
  }

  const { id, ...patch } = parsed.data;
  const updated = updateDemoCase(id, patch);

  if (!updated) {
    return Response.json(
      { ok: false, error: "Case não encontrado na vitrine." },
      { status: 404 }
    );
  }

  revalidateLandingCache();
  return Response.json(
    {
      ok: true,
      persisted: true,
      mode: "demo_vitrine",
      portfolioCase: updated,
      message: "Case atualizado e Landing Page revalidada.",
    },
    { status: 200 }
  );
}
