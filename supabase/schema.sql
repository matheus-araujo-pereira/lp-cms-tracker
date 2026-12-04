-- =============================================================================
-- LP CMS Tracker — Schema & Seed Inicial (Supabase / PostgreSQL)
-- Case demonstrativo de Landing Page comercial com CMS enxuto, captação de leads
-- e rastreamento de eventos (GA4, Meta Pixel, dataLayer) para 99Freelas.
-- =============================================================================

create extension if not exists pgcrypto;

-- Função auxiliar para manter updated_at sincronizado
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. Configurações globais do site (marca, WhatsApp, SEO e tracking)
-- -----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default 'default',
  brand_name text not null,
  whatsapp_number text not null default '',
  whatsapp_default_msg text not null default '',
  seo_title text not null default '',
  seo_description text not null default '',
  meta_pixel_id text,
  ga_measurement_id text,
  datalayer_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. Seções editáveis da Landing Page
-- -----------------------------------------------------------------------------
create table if not exists public.landing_sections (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  title text not null,
  subtitle text,
  body text,
  cta_label text,
  cta_href text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_landing_sections_updated_at on public.landing_sections;
create trigger trg_landing_sections_updated_at
before update on public.landing_sections
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. Cases de portfólio publicados na Landing Page
-- -----------------------------------------------------------------------------
create table if not exists public.portfolio_cases (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client_segment text not null,
  summary text not null,
  metric_highlight text not null,
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 4. Leads captados via formulário (com atribuição UTM)
-- -----------------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  company text,
  message text,
  source_page text not null default '/',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 5. Eventos de rastreamento de cliques e conversões
-- -----------------------------------------------------------------------------
create table if not exists public.tracking_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  element_id text,
  element_label text,
  target_url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Índices úteis para consultas públicas, painel admin e relatórios
-- -----------------------------------------------------------------------------
create index if not exists idx_landing_sections_active_order
  on public.landing_sections (is_active, sort_order);

create index if not exists idx_portfolio_cases_published_order
  on public.portfolio_cases (is_published, sort_order);

create index if not exists idx_portfolio_cases_tags_gin
  on public.portfolio_cases using gin (tags);

create index if not exists idx_leads_created_at
  on public.leads (created_at desc);

create index if not exists idx_leads_email
  on public.leads (email);

create index if not exists idx_leads_utm_source
  on public.leads (utm_source)
  where utm_source is not null;

create index if not exists idx_tracking_events_name_created
  on public.tracking_events (event_name, created_at desc);

create index if not exists idx_tracking_events_created_at
  on public.tracking_events (created_at desc);

create index if not exists idx_tracking_events_metadata_gin
  on public.tracking_events using gin (metadata);

-- -----------------------------------------------------------------------------
-- Seed inicial (idempotente) focado em Landing Pages comerciais e 99Freelas
-- -----------------------------------------------------------------------------
insert into public.site_settings (
  slug,
  brand_name,
  whatsapp_number,
  whatsapp_default_msg,
  seo_title,
  seo_description,
  meta_pixel_id,
  ga_measurement_id,
  datalayer_enabled
)
values (
  'default',
  'LP CMS Tracker — Landing Pages de Alta Conversão',
  '5511999999999',
  'Olá! Vi seu portfólio no 99Freelas e quero um orçamento para uma landing page comercial com painel e rastreamento de conversões.',
  'Landing Pages Comerciais com CMS e Rastreamento | Case 99Freelas',
  'Desenvolvimento de landing pages rápidas em Next.js com CMS enxuto em Supabase, captação de leads com UTM, WhatsApp direto e tracking para Meta Pixel e GA4.',
  null,
  null,
  true
)
on conflict (slug) do nothing;

insert into public.landing_sections (
  key,
  title,
  subtitle,
  body,
  cta_label,
  cta_href,
  sort_order,
  is_active
)
values
  (
    'hero',
    'Landing pages comerciais feitas para transformar cliques em leads qualificados',
    'Velocidade de carregamento, edição simplificada via CMS e mensuração real de conversões — ideal para campanhas de tráfego pago e projetos sob medida no 99Freelas.',
    'Estruturamos páginas de alta performance em Next.js integradas ao Supabase para você atualizar textos, ofertas, cases e pixels sem depender de desenvolvedor a cada campanha.',
    'Solicitar orçamento no WhatsApp',
    '#contato',
    1,
    true
  ),
  (
    'diferenciais',
    'Muito além de uma página estática: operação comercial pronta para escalar',
    'Cada detalhe técnico foi pensado para reduzir o custo por lead e dar visibilidade total ao funil.',
    'Inclui gestão de textos e CTAs em banco de dados, formulário com captura automática de parâmetros UTM, eventos estruturados no dataLayer e botão de WhatsApp com mensagem pré-preenchida.',
    'Ver cases entregues',
    '#portfolio',
    2,
    true
  ),
  (
    'entregaveis',
    'O que está incluso na entrega padrão de uma Landing Page comercial',
    'Escopo transparente, código limpo e documentação pronta para publicação imediata.',
    'Design responsivo focado em conversão, SEO técnico on-page, integração com Google Analytics 4 e Meta Pixel, painel administrativo protegido por chave e registro histórico de leads e cliques.',
    'Quero uma proposta sob medida',
    '#contato',
    3,
    true
  ),
  (
    'processo',
    'Do briefing no 99Freelas ao ar em poucos dias',
    'Fluxo enxuto com aprovações rápidas e validação em ambiente real.',
    '1) Diagnóstico da oferta e público-alvo; 2) Arquitetura de copy, seções e eventos de conversão; 3) Implementação em Next.js + Supabase; 4) Testes de performance, UTMs e publicação em produção.',
    'Falar sobre meu projeto',
    '#contato',
    4,
    true
  ),
  (
    'cta_final',
    'Pronto para lançar sua próxima campanha com dados confiáveis?',
    'Envie os detalhes do seu negócio e receba uma estimativa clara de prazo e investimento.',
    'Atendimento direto para empresas, agências de tráfego pago e profissionais liberais que contratam pelo 99Freelas e precisam de entrega profissional com foco em resultado.',
    'Enviar briefing agora',
    '#contato',
    5,
    true
  )
on conflict (key) do nothing;

insert into public.portfolio_cases (
  title,
  client_segment,
  summary,
  metric_highlight,
  tags,
  sort_order,
  is_published
)
select
  seed.title,
  seed.client_segment,
  seed.summary,
  seed.metric_highlight,
  seed.tags,
  seed.sort_order,
  seed.is_published
from (
  values
    (
      'LP de Captação para Clínica Odontológica Premium',
      'Saúde & Estética',
      'Reestruturação completa da página de implantes e lentes com carregamento sub-segundo, botão flutuante de WhatsApp rastreado e captura de UTMs para Google Ads.',
      '+42% na taxa de conversão de agendamentos',
      array['Next.js', 'Google Ads', 'WhatsApp', 'GA4'],
      1,
      true
    ),
    (
      'Página Comercial B2B com CMS para Consultoria Tributária',
      'Serviços B2B',
      'Landing page modular com seções editáveis pelo time comercial, formulário de diagnóstico integrado ao Supabase e disparo de eventos personalizados no Meta Pixel.',
      '-31% no custo por lead qualificado (CPL)',
      array['CMS', 'Supabase', 'Meta Pixel', 'UTMs'],
      2,
      true
    ),
    (
      'Funil de Lançamento para Infoproduto e Mentoria',
      'Educação & Infoprodutos',
      'Página de alta velocidade preparada para picos de tráfego pago com dataLayer padronizado, provas sociais gerenciáveis e monitoramento de cliques em todos os CTAs.',
      '98/100 em Performance Mobile (Core Web Vitals)',
      array['Landing Page', 'dataLayer', 'Alta Conversão', '99Freelas'],
      3,
      true
    )
) as seed(title, client_segment, summary, metric_highlight, tags, sort_order, is_published)
where not exists (
  select 1
  from public.portfolio_cases existing
  where existing.title = seed.title
);
