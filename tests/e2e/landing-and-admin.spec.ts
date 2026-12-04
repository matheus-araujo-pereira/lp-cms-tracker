import { expect, test } from "@playwright/test";

test.describe("LP CMS Tracker — Fluxos E2E da Vitrine", () => {
  test.beforeEach(async ({ request }) => {
    const resetRes = await request.post("/api/admin/reset-demo");
    expect(resetRes.ok()).toBe(true);
  });

  test("carrega a Landing Page com UTMs, envia formulário de leads e exibe o lead em /admin", async ({
    page,
  }) => {
    await page.goto(
      "/?utm_source=99freelas&utm_medium=portfolio&utm_campaign=e2e_ciclo4"
    );

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Landing pages comerciais feitas para transformar cliques em leads qualificados/i,
      })
    ).toBeVisible();

    await expect(
      page.getByText("LP de Captação para Clínica Odontológica Premium")
    ).toBeVisible();

    const heroWhatsAppLink = page
      .locator("#top a[href*='wa.me']")
      .first();
    await expect(heroWhatsAppLink).toHaveAttribute("href", /99freelas/);

    await page.getByLabel(/Nome completo/i).fill("Fernanda Costa E2E");
    await page.getByLabel(/E-mail comercial/i).fill("fernanda@e2edemo.com.br");
    await page.getByLabel(/WhatsApp \/ Telefone/i).fill("(11) 97777-6666");
    await page.getByLabel(/Empresa ou Projeto/i).fill("Studio E2E Digital");
    await page
      .getByLabel(/Conte rapidamente sobre seu projeto/i)
      .fill("Quero uma landing page com CMS e tracking completo.");

    const leadResponsePromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/leads") && res.request().method() === "POST"
    );

    await page.getByRole("button", { name: /Enviar briefing/i }).click();

    const leadResponse = await leadResponsePromise;
    expect(leadResponse.status()).toBe(201);

    await expect(
      page.getByText(/Briefing recebido com sucesso na vitrine interativa/i)
    ).toBeVisible();

    await page.goto("/admin");

    await expect(
      page.getByRole("heading", { name: /Painel Administrativo/i })
    ).toBeVisible();
    await expect(page.getByText("Fernanda Costa E2E")).toBeVisible();
    await expect(page.getByText("fernanda@e2edemo.com.br")).toBeVisible();
    await expect(page.getByText("cmp:e2e_ciclo4")).toBeVisible();
  });

  test("edita seção e cria case em /admin e reflete as atualizações na Landing Page", async ({
    page,
  }) => {
    const customHeroTitle =
      "Landing Pages Sob Medida Editadas ao Vivo pelo Painel CMS";
    const customCaseTitle = "LP de Alta Conversão para SaaS B2B (Case E2E)";

    await page.goto("/admin");

    await expect(
      page.getByRole("heading", { name: /Painel Administrativo/i })
    ).toBeVisible();

    // 1. Editar título da seção hero
    await page.getByRole("button", { name: "Seções da LP" }).click();

    const heroForm = page.locator("form", {
      has: page.getByRole("button", { name: 'Salvar "hero"' }),
    });
    const heroTitleInput = heroForm.locator('input[type="text"]').first();
    await heroTitleInput.fill(customHeroTitle);

    const sectionPatchPromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/admin/sections") &&
        res.request().method() === "PATCH"
    );
    await heroForm.getByRole("button", { name: 'Salvar "hero"' }).click();
    const sectionPatchRes = await sectionPatchPromise;
    expect(sectionPatchRes.status()).toBe(200);

    await expect(page.getByRole("status")).toContainText(
      /Seção atualizada e Landing Page revalidada/i
    );

    // 2. Criar um novo case publicado
    await page.getByRole("button", { name: "Cases de Portfólio" }).click();

    await page
      .getByPlaceholder("Ex.: LP de Conversão para Escritório Jurídico")
      .fill(customCaseTitle);
    await page.getByPlaceholder("Ex.: Advocacia / SaaS").fill("SaaS B2B");
    await page
      .getByPlaceholder("Ex.: +54% em contatos qualificados via WhatsApp")
      .fill("+63% em demonstrações agendadas");
    await page
      .getByPlaceholder(
        "Descreva o desafio, o que foi implementado e o resultado obtido."
      )
      .fill(
        "Landing page interativa com captura de UTMs e otimização de conversão validada via Playwright."
      );

    const casePostPromise = page.waitForResponse(
      (res) =>
        res.url().includes("/api/admin/cases") &&
        res.request().method() === "POST"
    );
    await page.getByRole("button", { name: "Adicionar case" }).click();
    const casePostRes = await casePostPromise;
    expect(casePostRes.status()).toBe(201);

    await expect(page.getByRole("status")).toContainText(
      /Case adicionado à vitrine/i
    );

    // 3. Voltar para a Landing Page e confirmar as duas alterações ao vivo
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: customHeroTitle })
    ).toBeVisible();
    await expect(page.getByText(customCaseTitle)).toBeVisible();
    await expect(
      page.getByText("+63% em demonstrações agendadas")
    ).toBeVisible();
  });
});
