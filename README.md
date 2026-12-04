# LP CMS Tracker

Vitrine demonstrativa full-stack de portfólio comercial (para clientes e **99Freelas**), reunindo **Landing Page de alta conversão**, **painel CMS sem código (`/admin`)**, **captação de leads com atribuição UTM** e **rastreamento de eventos** (GA4, Meta Pixel, `dataLayer` e API first-party).

> **Modo Vitrine Autossuficiente:** este projeto opera por padrão com estado demonstrativo em memória (`lib/demo-store.ts` + `lib/fallback-data.ts`), **sem exigir banco externo nem variáveis do Supabase** para rodar localmente ou subir na Vercel. O arquivo [`supabase/schema.sql`](supabase/schema.sql) permanece incluído como referência pronta da modelagem SQL usada em entregas reais para clientes.

## Visão Geral do Case (99Freelas)

Clientes que contratam landing pages comerciais normalmente precisam de três pilares além do layout:

1. **Autonomia editorial (`/admin`)**: editar marca, textos, CTAs, cases de portfólio, WhatsApp, SEO e IDs de tracking sem mexer no código.
2. **Captação confiável**: validar e registrar leads com origem da página e parâmetros UTM (`utm_source`, `utm_medium`, `utm_campaign`).
3. **Mensuração de performance**: acompanhar cliques em CTAs, WhatsApp dinâmico, envios de formulário e eventos no `dataLayer`, Meta Pixel (`fbq`), Google Analytics 4 (`gtag`) e monitor ao vivo na própria página.

## Arquitetura

- **Framework**: Next.js 16 (App Router na raiz em `app/`, sem `src/`, com Cache Components)
- **Linguagem**: TypeScript (`strict: true`) + validação com Zod
- **Estilização**: Tailwind CSS v4
- **Estado Vitrine / Demo**: `lib/demo-store.ts` + `lib/fallback-data.ts` com revalidação sob demanda (`revalidateTag("landing", { expire: 0 })` + `revalidatePath("/")`) e botão de restauração do seed inicial
- **Referência SQL**: [`supabase/schema.sql`](supabase/schema.sql) documentando as tabelas (`site_settings`, `landing_sections`, `portfolio_cases`, `leads`, `tracking_events`), índices e seed em português

### Estrutura Principal

```text
.
├── app/
│   ├── admin/
│   │   └── page.tsx              # Painel CMS sem código + visão de leads e eventos
│   ├── api/
│   │   ├── health/route.ts       # Healthcheck da aplicação
│   │   ├── leads/route.ts        # Validação Zod e registro de leads com UTMs
│   │   ├── events/route.ts       # Registro não-bloqueante de eventos de tracking
│   │   └── admin/
│   │       ├── session/route.ts  # Login/logout opcional via ADMIN_ACCESS_KEY (cookie HttpOnly)
│   │       ├── overview/route.ts # Snapshot atualizado do painel /admin
│   │       ├── settings/route.ts # Edição de site_settings (marca, WhatsApp, SEO, pixels)
│   │       ├── sections/route.ts # Edição de landing_sections
│   │       ├── cases/route.ts    # Criação, edição e publicação de portfolio_cases
│   │       └── reset-demo/route.ts # Restauração da vitrine para o seed inicial
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Landing Page dinâmica com SEO e tracking ao vivo
├── components/
│   ├── admin/                    # Componentes do painel /admin
│   └── ...                       # Hero, Seções, Portfólio, Formulário, Tracking e WhatsApp
├── lib/
│   ├── admin/auth.ts             # Proteção opcional via ADMIN_ACCESS_KEY
│   ├── supabase/                 # Helpers tipados configurados no modo vitrine padrão
│   ├── demo-store.ts             # Store em memória para demonstração interativa
│   ├── fallback-data.ts          # Conteúdo inicial em português (99Freelas)
│   ├── tracking.ts               # dataLayer, gtag, fbq, UTMs e WhatsApp dinâmico
│   └── types.ts                  # Tipos compartilhados
├── supabase/
│   └── schema.sql                # Schema SQL de referência para projetos em produção
└── .env.example
```

## Rotas Disponíveis

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/` | Landing Page comercial dinâmica com monitor de eventos ao vivo e WhatsApp com UTMs |
| `GET` | `/admin` | Painel CMS sem código (configurações, seções, cases, leads e métricas de eventos) |
| `GET` | `/api/health` | Healthcheck retornando `{ ok, service, timestamp }` com status `200` |
| `POST` | `/api/leads` | Valida e registra leads com atribuição UTM na vitrine interativa |
| `POST` | `/api/events` | Valida e registra eventos de rastreamento (`page_view`, `cta_click`, `whatsapp_click`, `lead_submit`, etc.) |
| `POST` / `DELETE` | `/api/admin/session` | Autenticação opcional do `/admin` quando `ADMIN_ACCESS_KEY` está definida |
| `GET` | `/api/admin/overview` | Retorna snapshot completo do painel administrativo |
| `PATCH` | `/api/admin/settings` | Atualiza marca, WhatsApp, SEO, Meta Pixel, GA4 e `dataLayer` |
| `PATCH` | `/api/admin/sections` | Atualiza título, subtítulo, corpo, CTA, ordem e status ativo das seções |
| `POST` / `PATCH` | `/api/admin/cases` | Cria, edita ou alterna publicação de cases de portfólio |
| `POST` | `/api/admin/reset-demo` | Restaura o estado da vitrine para o conteúdo inicial |

## Variáveis de Ambiente

Nenhuma variável externa é obrigatória para rodar localmente ou fazer deploy na Vercel. Caso queira personalizar a URL pública ou ativar senha no `/admin`, copie `.env.example` para `.env.local`:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Opcional | URL base da aplicação (padrão: `http://localhost:3000`) |
| `ADMIN_ACCESS_KEY` | Opcional | Se definida, exige login no `/admin`; em branco, mantém o painel aberto para demonstração |
| `NEXT_PUBLIC_SUPABASE_URL` | Não usada na vitrine | Mantida apenas como referência em `.env.example` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Não usada na vitrine | Mantida apenas como referência em `.env.example` |
| `SUPABASE_SERVICE_ROLE_KEY` | Não usada na vitrine | Mantida apenas como referência em `.env.example` |

## Como Rodar Localmente e Testar

```bash
npm install
npm run dev
```

1. Abra `http://localhost:3000/?utm_source=99freelas&utm_medium=portfolio&utm_campaign=demo` para testar captura automática de UTMs no formulário e nos links de WhatsApp.
2. Clique em **Eventos** no canto inferior direito para inspecionar os eventos disparados em tempo real.
3. Acesse `http://localhost:3000/admin` para editar textos, configurar pixels/SEO, criar cases, acompanhar leads/eventos e restaurar o estado inicial quando quiser.

## Deploy na Vercel

Basta importar o repositório na Vercel com o preset padrão de **Next.js** — o projeto compila e funciona imediatamente sem configurar banco de dados externo. Opcionalmente, defina `NEXT_PUBLIC_SITE_URL` (URL do deploy) e `ADMIN_ACCESS_KEY` nas variáveis de ambiente da Vercel.

## Testes Automatizados e Validações

O projeto conta com testes unitários/de integração (**Vitest**) e testes E2E reais em navegador (**Playwright** com `webServer` automático na porta `3100`):

```bash
# Testes unitários e de integração (API /api/health, /api/leads, /api/events e lib/tracking.ts)
npm run test:unit

# Testes E2E com Playwright (sobe o app automaticamente e valida / e /admin)
npm run test:e2e

# Executar todas as suítes
npm test
```

> Na primeira execução em um ambiente novo, garanta que o Chromium do Playwright esteja instalado com `npx playwright install chromium`.

### Qualidade e Build

```bash
npm run lint
npx tsc --noEmit
npm run build
```
