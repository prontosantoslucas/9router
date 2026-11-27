require("dotenv").config();

const cfg = {
  AGENT_NAME: process.env.AGENT_NAME || "Lucas",
  BOT_TOKEN: process.env.BOT_TOKEN || "",
  ROUTER_BASE_URL: process.env.ROUTER_BASE_URL || "http://127.0.0.1:20128/v1",
  ROUTER_API_KEY: process.env.ROUTER_API_KEY || "",
  PORT: parseInt(process.env.AGENT_PORT) || 3717,
  MAX_HISTORY: parseInt(process.env.MAX_HISTORY) || 20,
  QUOTA_RETRY_SEC: parseInt(process.env.QUOTA_RETRY_SEC) || 120,
  // Ranking: SO modelos gratuitos, Claude ou Antigravity (decisao do dono, 2026-11-27).
  // Verificado por teste real no gateway (109 modelos sondados, 5 tokens cada):
  //   Claude/Kiro (kr/*)  403 "bearer token invalid" -> conta Kiro desconectada no gateway.
  //                       Fica no topo de proposito: o 403 custa ~0,2s, o modelo e bloqueado
  //                       pelo proxy e VOLTA SOZINHO quando a conta for reconectada.
  //   Antigravity (ag/*)  todos dao timeout (40s) hoje -> so no fim, como ultimo recurso.
  //   cc/* cl/* kc/*      401 (sem credencial).
  //   gratuitos que respondem 200: gemini flash-lite (unico que chama tools 3/3),
  //   groq gpt-oss-120b e gemini-3-flash (aceitam tools mas NAO chamaram nenhuma: 0/3).
  // Removidos: gh/* (GitHub Copilot, pago) e `auto` (roteamento do gateway, pode cair em pago).
  // Gemini free tier corta em ~20 req/dia por modelo; o proxy pula o que esgotar (429).
  // O proxy (complete) bloqueia sozinho qualquer modelo que devolva 401/402/403/404/410.
  MODEL_RANKING: (process.env.MODEL_RANKING || [
    "kr/claude-haiku-4.5",                  // Claude · hoje 403 (reconectar Kiro) · ~1.8s quando vivo
    "kr/claude-sonnet-4.5",                 // Claude · hoje 403 · melhor qualidade quando vivo
    "gemini/gemini-3.1-flash-lite-preview", // gratis · ~0.7s · tools 3/3 · 20 req/dia
    "groq/openai/gpt-oss-120b",             // gratis · ~0.5s · sem tool_call nos testes
    "gemini/gemini-3-flash-preview",        // gratis · ~1.2s · sem tool_call nos testes · 20 req/dia
    "ag/claude-sonnet-4-6",                 // Antigravity · hoje timeout (12s) · ultimo recurso
  ].join(","))
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean),
  SUPERBRAIN_B64: process.env.SUPERBRAIN_B64 || "",
  GITHUB_TOKEN: process.env.GITHUB_TOKEN || "",
  GITHUB_PERSONALITY_URL: process.env.GITHUB_PERSONALITY_URL || "",
  AI_MEMORY_URL: process.env.AI_MEMORY_URL || "http://127.0.0.1:8080",
  AI_MEMORY_TOKEN: process.env.AI_MEMORY_TOKEN || "",
  LINKEDIN_MCP_URL: process.env.LINKEDIN_MCP_URL || "",
  LINKEDIN_MCP_TOKEN: process.env.LINKEDIN_MCP_TOKEN || "",
  EXTENSION_TOKEN: process.env.EXTENSION_TOKEN || "",
  EVOLUTION_API_URL: process.env.EVOLUTION_API_URL || "",
  EVOLUTION_API_KEY: process.env.EVOLUTION_API_KEY || "",
  EVOLUTION_INSTANCE_NAME: process.env.EVOLUTION_INSTANCE_NAME || "lucas",
  TELEGRAM_API_ID: process.env.TELEGRAM_API_ID || "",
  TELEGRAM_API_HASH: process.env.TELEGRAM_API_HASH || "",
  AUTONOMOUS_INTERACTIONS_ENABLED: process.env.AUTONOMOUS_INTERACTIONS_ENABLED === "true",
  AGENT_INTERNAL_SECRET: process.env.AGENT_INTERNAL_SECRET || "default_internal_secret",
  PHONE_AGENT_URL: process.env.PHONE_AGENT_URL || "",
  PHONE_TOKEN: process.env.PHONE_TOKEN || "",
  NOTION_TOKEN: process.env.NOTION_TOKEN || "",
  NOTION_DATABASE_ID: process.env.NOTION_DATABASE_ID || "",
  NOTION_SECOND_DATABASE_ID: process.env.NOTION_SECOND_DATABASE_ID || "",
  // Banco da listagem de leads do prospector. Pode vir da env var ou ser
  // gravado pelo dashboard/tool (persiste em notion_config.leads_database_id).
  NOTION_LEADS_DATABASE_ID: process.env.NOTION_LEADS_DATABASE_ID || "",
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || "",
  setBaseUrl(url) { cfg.ROUTER_BASE_URL = url; },
};

module.exports = cfg;
