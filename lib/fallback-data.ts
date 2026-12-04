import type { LandingSection, PortfolioCase, SiteSettings } from "@/lib/types";

const SEED_TIMESTAMP = "2026-01-01T00:00:00.000Z";

export const FALLBACK_SITE_SETTINGS: SiteSettings = {
  id: "fallback-site-settings-default",
  slug: "default",
  brand_name: "LP CMS Tracker — Landing Pages de Alta Conversão",
  whatsapp_number: "5511999999999",
  whatsapp_default_msg:
    "Olá! Vi seu portfólio no 99Freelas e quero um orçamento para uma landing page comercial com painel e rastreamento de conversões.",
  seo_title: "Landing Pages Comerciais com CMS e Rastreamento | Case 99Freelas",
  seo_description:
    "Desenvolvimento de landing pages rápidas em Next.js com CMS enxuto em Supabase, captação de leads com UTM, WhatsApp direto e tracking para Meta Pixel e GA4.",
  meta_pixel_id: null,
  ga_measurement_id: null,
  datalayer_enabled: true,
  updated_at: SEED_TIMESTAMP,
};

export const FALLBACK_LANDING_SECTIONS: LandingSection[] = [
  {
    id: "fallback-section-hero",
    key: "hero",
    title:
      "Landing pages comerciais feitas para transformar cliques em leads qualificados",
    subtitle:
      "Velocidade de carregamento, edição simplificada via CMS e mensuração real de conversões — ideal para campanhas de tráfego pago e projetos sob medida no 99Freelas.",
    body: "Estruturamos páginas de alta performance em Next.js integradas ao Supabase para você atualizar textos, ofertas, cases e pixels sem depender de desenvolvedor a cada campanha.",
    cta_label: "Solicitar orçamento no WhatsApp",
    cta_href: "#contato",
    sort_order: 1,
    is_active: true,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: "fallback-section-diferenciais",
    key: "diferenciais",
    title:
      "Muito além de uma página estática: operação comercial pronta para escalar",
    subtitle:
      "Cada detalhe técnico foi pensado para reduzir o custo por lead e dar visibilidade total ao funil.",
    body: "Inclui gestão de textos e CTAs em banco de dados, formulário com captura automática de parâmetros UTM, eventos estruturados no dataLayer e botão de WhatsApp com mensagem pré-preenchida.",
    cta_label: "Ver cases entregues",
    cta_href: "#portfolio",
    sort_order: 2,
    is_active: true,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: "fallback-section-entregaveis",
    key: "entregaveis",
    title: "O que está incluso na entrega padrão de uma Landing Page comercial",
    subtitle:
      "Escopo transparente, código limpo e documentação pronta para publicação imediata.",
    body: "Design responsivo focado em conversão, SEO técnico on-page, integração com Google Analytics 4 e Meta Pixel, painel administrativo protegido por chave e registro histórico de leads e cliques.",
    cta_label: "Quero uma proposta sob medida",
    cta_href: "#contato",
    sort_order: 3,
    is_active: true,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: "fallback-section-processo",
    key: "processo",
    title: "Do briefing no 99Freelas ao ar em poucos dias",
    subtitle: "Fluxo enxuto com aprovações rápidas e validação em ambiente real.",
    body: "1) Diagnóstico da oferta e público-alvo; 2) Arquitetura de copy, seções e eventos de conversão; 3) Implementação em Next.js + Supabase; 4) Testes de performance, UTMs e publicação em produção.",
    cta_label: "Falar sobre meu projeto",
    cta_href: "#contato",
    sort_order: 4,
    is_active: true,
    updated_at: SEED_TIMESTAMP,
  },
  {
    id: "fallback-section-cta-final",
    key: "cta_final",
    title: "Pronto para lançar sua próxima campanha com dados confiáveis?",
    subtitle:
      "Envie os detalhes do seu negócio e receba uma estimativa clara de prazo e investimento.",
    body: "Atendimento direto para empresas, agências de tráfego pago e profissionais liberais que contratam pelo 99Freelas e precisam de entrega profissional com foco em resultado.",
    cta_label: "Enviar briefing agora",
    cta_href: "#contato",
    sort_order: 5,
    is_active: true,
    updated_at: SEED_TIMESTAMP,
  },
];

export const FALLBACK_PORTFOLIO_CASES: PortfolioCase[] = [
  {
    id: "fallback-case-odontologia",
    title: "LP de Captação para Clínica Odontológica Premium",
    client_segment: "Saúde & Estética",
    summary:
      "Reestruturação completa da página de implantes e lentes com carregamento sub-segundo, botão flutuante de WhatsApp rastreado e captura de UTMs para Google Ads.",
    metric_highlight: "+42% na taxa de conversão de agendamentos",
    tags: ["Next.js", "Google Ads", "WhatsApp", "GA4"],
    sort_order: 1,
    is_published: true,
    created_at: SEED_TIMESTAMP,
  },
  {
    id: "fallback-case-consultoria",
    title: "Página Comercial B2B com CMS para Consultoria Tributária",
    client_segment: "Serviços B2B",
    summary:
      "Landing page modular com seções editáveis pelo time comercial, formulário de diagnóstico integrado ao Supabase e disparo de eventos personalizados no Meta Pixel.",
    metric_highlight: "-31% no custo por lead qualificado (CPL)",
    tags: ["CMS", "Supabase", "Meta Pixel", "UTMs"],
    sort_order: 2,
    is_published: true,
    created_at: SEED_TIMESTAMP,
  },
  {
    id: "fallback-case-infoproduto",
    title: "Funil de Lançamento para Infoproduto e Mentoria",
    client_segment: "Educação & Infoprodutos",
    summary:
      "Página de alta velocidade preparada para picos de tráfego pago com dataLayer padronizado, provas sociais gerenciáveis e monitoramento de cliques em todos os CTAs.",
    metric_highlight: "98/100 em Performance Mobile (Core Web Vitals)",
    tags: ["Landing Page", "dataLayer", "Alta Conversão", "99Freelas"],
    sort_order: 3,
    is_published: true,
    created_at: SEED_TIMESTAMP,
  },
];
