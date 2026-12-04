import { z } from "zod";
import { isAdminRequestAuthorized } from "@/lib/admin/auth";
import { createDemoCase, updateDemoCase } from "@/lib/demo-store";
import {
  createSupabaseServiceClient,
  revalidateLandingCache,
} from "@/lib/supabase/server";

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

  const payload = parsed.data;
  const supabase = createSupabaseServiceClient();

  if (!supabase) {
    const created = createDemoCase(payload);
    revalidateLandingCache();
    return Response.json(
      {
        ok: true,
        persisted: false,
        mode: "demo_fallback",
        portfolioCase: created,
        message: "Case criado em modo demonstração.",
      },
      { status: 201 }
    );
  }

  try {
    const { data, error } = await supabase
      .from("portfolio_cases")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      console.error("[api/admin/cases POST] Erro Supabase:", error);
      return Response.json(
        { ok: false, error: `Erro ao criar case: ${error.message}` },
        { status: 502 }
      );
    }

    revalidateLandingCache();
    return Response.json(
      {
        ok: true,
        persisted: true,
        portfolioCase: data,
        message: "Case criado e publicado no portfólio.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/admin/cases POST] Exceção:", error);
    return Response.json(
      { ok: false, error: "Erro interno ao criar case." },
      { status: 500 }
    );
  }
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
  const supabase = createSupabaseServiceClient();

  if (!supabase) {
    const updated = updateDemoCase(id, patch);
    if (!updated) {
      return Response.json(
        { ok: false, error: "Case não encontrado no modo demonstração." },
        { status: 404 }
      );
    }

    revalidateLandingCache();
    return Response.json(
      {
        ok: true,
        persisted: false,
        mode: "demo_fallback",
        portfolioCase: updated,
        message: "Case atualizado em modo demonstração.",
      },
      { status: 200 }
    );
  }

  try {
    const { data, error } = await supabase
      .from("portfolio_cases")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      console.error("[api/admin/cases PATCH] Erro Supabase:", error);
      return Response.json(
        { ok: false, error: `Erro ao atualizar case: ${error.message}` },
        { status: 502 }
      );
    }

    revalidateLandingCache();
    return Response.json(
      {
        ok: true,
        persisted: true,
        portfolioCase: data,
        message: "Case salvo e Landing Page revalidada.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/admin/cases PATCH] Exceção:", error);
    return Response.json(
      { ok: false, error: "Erro interno ao atualizar case." },
      { status: 500 }
    );
  }
}
