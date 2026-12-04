# LP CMS Tracker

Case demonstrativo full-stack desenvolvido para apresentação de portfólio comercial no **99Freelas**, reunindo **Landing Page de alta conversão**, **CMS enxuto**, **captação de leads com atribuição UTM** e **rastreamento de eventos** (GA4, Meta Pixel e `dataLayer`).

## Visão Geral do Case (99Freelas)

Clientes que contratam landing pages comerciais normalmente precisam de três coisas além de um layout bonito:

1. **Autonomia editorial**: editar títulos, textos, CTAs, cases de portfólio, número de WhatsApp e tags de SEO sem mexer no código.
2. **Captação confiável**: registrar leads em banco de dados com origem da página e parâmetros UTM (`utm_source`, `utm_medium`, `utm_campaign`).
3. **Mensuração de performance**: acompanhar cliques em CTAs, envio de formulários e eventos no `dataLayer`, Meta Pixel e Google Analytics 4.

Este projeto demonstra essa arquitetura ponta a ponta em um monólito moderno, leve e pronto para deploy na Vercel + Supabase.

## Arquitetura

- **Framework**: Next.js 16 (App Router na raiz em `app/`, sem `src/`)
- **Linguagem**: TypeScript (`strict: true`)
- **Estilização**: Tailwind CSS v4
- **Banco de Dados**: Supabase (PostgreSQL) — schema e seed inicial em [`supabase/schema.sql`](supabase/schema.sql)
- **Qualidade**: ESLint (`eslint-config-next`) + checagem de tipos (`tsc --noEmit`)

### Estrutura Base

```text
.
├── app/
│   ├── api/
│   │   └── health/
│   │       └── route.ts      # Healthcheck da aplicação
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── supabase/
│   └── schema.sql            # Tabelas, triggers, índices e seed em PT-BR
├── .env.example              # Modelo de variáveis de ambiente
└── README.md
```

### Modelo de Dados (`supabase/schema.sql`)

| Tabela | Responsabilidade |
| --- | --- |
| `site_settings` | Configurações globais da marca, WhatsApp, SEO, IDs de Meta Pixel / GA4 e flag de `dataLayer` |
| `landing_sections` | Blocos de conteúdo da landing page (`key`, textos, CTA, ordenação e status ativo) |
| `portfolio_cases` | Cases comerciais exibidos na seção de portfólio com métricas e tags |
| `leads` | Leads captados pelo formulário comercial com `source_page` e parâmetros UTM |
| `tracking_events` | Log persistido de eventos de clique/conversão com `metadata` em JSONB |

## Rotas

### Implementadas

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/` | Página inicial (base da landing page) |
| `GET` | `/api/health` | Healthcheck retornando `{ ok, service, timestamp }` com status `200` |

### Planejadas

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/admin` | Painel administrativo protegido por `ADMIN_ACCESS_KEY` para gerir CMS, leads e eventos |
| `POST` | `/api/leads` | Validação e persistência de leads com UTMs |
| `POST` | `/api/track` | Persistência de eventos de clique e conversão em `tracking_events` |
| `GET/PATCH` | `/api/admin/settings` | Leitura e atualização de `site_settings` |
| `GET/PATCH` | `/api/admin/sections` | Gestão das seções de `landing_sections` |
| `GET/POST/PATCH` | `/api/admin/cases` | Gestão dos cases de `portfolio_cases` |

## Variáveis de Ambiente

Copie `.env.example` para `.env.local` e preencha os valores:

```bash
cp .env.example .env.local
```

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do projeto no Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave pública (`anon`) do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Sim (server) | Chave privilegiada usada apenas em Route Handlers/Server Actions |
| `ADMIN_ACCESS_KEY` | Sim (server) | Chave de acesso para proteger o painel e endpoints administrativos |
| `NEXT_PUBLIC_SITE_URL` | Sim | URL base da aplicação (padrão local: `http://localhost:3000`) |

## Como Rodar Localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` e valide o healthcheck em `http://localhost:3000/api/health`.

Para criar o banco de dados no Supabase, execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) no **SQL Editor** do seu projeto.

### Validações

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Próximos Passos

1. Instalar cliente do Supabase (`@supabase/supabase-js`) e criar helpers de acesso server/client + tipos gerados do banco.
2. Construir a Landing Page comercial completa em `/` consumindo `site_settings`, `landing_sections` e `portfolio_cases` com fallback seguro.
3. Implementar o formulário de captação de leads (`POST /api/leads`) com captura automática de UTMs e disparo de eventos (`POST /api/track` + `dataLayer`/GA4/Meta Pixel).
4. Desenvolver o painel `/admin` autenticado via `ADMIN_ACCESS_KEY` para edição de conteúdo, configurações de tracking e visualização de leads/eventos.
5. Configurar deploy contínuo na Vercel com variáveis de ambiente de produção e teste ponta a ponta.
