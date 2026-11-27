require("dotenv").config();

const cfg = {
  AGENT_NAME: process.env.AGENT_NAME || "Lucas",
  BOT_TOKEN: process.env.BOT_TOKEN || "",
  ROUTER_BASE_URL: process.env.ROUTER_BASE_URL || "http://127.0.0.1:20128/v1",
  ROUTER_API_KEY: process.env.ROUTER_API_KEY || "",
  PORT: parseInt(process.env.AGENT_PORT) || 3717,
  MAX_HISTORY: parseInt(process.env.MAX_HISTORY) || 20,
  QUOTA_RETRY_SEC: parseInt(process.env.QUOTA_RETRY_SEC) || 120,
  // Ranking verificado por teste real contra o gateway em 2026-11-27 (157 modelos, 5 tokens cada):
  // so 18 responderam 200; os demais devolveram 401/402/403/404/410/400. Esta lista so
  // contem modelos que responderam 200 e aceitam `tools`.
  //
  // Criterios da ordem:
  //  1. gh/* primeiro: ~1s, chamam ferramenta de forma confiavel.
  //  2. Gemini depois: o free tier corta em ~20 req/dia por modelo, entao nao lidera.
  //  3. `auto` por ultimo: roteado pelo gateway, mais lento (10s+).
  //
  // Fora da lista (testados em 2026-11-27):
  //   kr/*  403 "bearer token invalid" -> reconectar a conta Kiro no gateway e recolocar aqui
  //   nvidia/minimaxai/minimax-m3, kimchi/deepseek-v4-flash, kimchi/kimi-k2.7  410 (removidos)
  //   oc/auto 400 · cc/cl/kc/gc/ag 401-403 · ollama 410
  // O proxy (complete) bloqueia sozinho qualquer modelo que devolva 401/402/403/404/410 e
  // segue para o proximo; esta lista so evita pagar esse custo a cada boot.
  MODEL_RANKING: (process.env.MODEL_RANKING || [
    "gh/gpt-4o",                            // ~1.0s · tools ok
    "gh/gpt-4o-mini",                       // ~0.8s · tools ok
    "gh/gpt-4.1",                           // ~0.8-3s · tools ok
    "gemini/gemini-3.1-flash-lite-preview", // ~1-2s · tools ok · free tier 20 req/dia
    "groq/openai/gpt-oss-120b",             // ~0.5s
    "gemini/gemini-3-flash-preview",        // ~0.7s · free tier 20 req/dia
    "auto",                                 // roteado pelo gateway (lento, ultimo recurso)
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
