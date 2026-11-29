import type { Prospect, Source } from "./model";

const creatorProspects = [
  ["coin-bureau", "Coin Bureau", "English"],
  ["bankless", "Bankless", "English"],
  ["the-defiant", "The Defiant", "English"],
  ["benjamin-cowen", "Benjamin Cowen", "English"],
  ["thechartguys", "TheChartGuys", "English"],
  ["incomesharks", "IncomeSharks", "English"],
  ["ivan-prats", "Ivan Prats / Macro Inversor", "Spanish"],
  ["bitcoin-hoy", "Bitcoin Hoy", "Spanish"],
  ["augusto-backes", "Augusto Backes", "Brazilian Portuguese"],
  ["bo-williams", "Bo Williams / PhiCube", "Brazilian Portuguese"],
  ["crypto-ramco", "Crypto Ramco", "Turkish"],
  ["merov-crypto", "Merov Crypto", "French"],
  ["ramy-alame", "Ramy Alame", "Arabic"],
] as const;
const mediaProspects = [
  ["coinmarketcap", "CoinMarketCap"], ["coingecko", "CoinGecko"], ["coinzilla", "Coinzilla"],
  ["dex-screener", "DEX Screener"], ["bankless", "Bankless"], ["the-defiant", "The Defiant"],
] as const;

const prospects = new Map<string, Prospect>();
for (const [key, name, language] of creatorProspects) {
  prospects.set(key, {
    key, name, language, categories: ["Creator shortlist"],
    references: [`Project brief §05 · ${language} · ${name}`], verification: "Unverified prospect", notes: "",
  });
}
for (const [key, name] of mediaProspects) {
  const current = prospects.get(key);
  prospects.set(key, {
    key, name, language: current?.language ?? null,
    categories: [...(current?.categories ?? []), "Media and advertising"],
    references: [...(current?.references ?? []), `Project brief §05 · Media and advertising platforms · ${name}`],
    verification: "Unverified prospect", notes: "",
  });
}
export const initialProspects = [...prospects.values()];
export const sourceCatalog: Source[] = [
  { key: "brief", title: "Royal Intelligence project brief", state: "Available", section: "§05 shortlist · §18 sprint" },
  { key: "growth-plan", title: "Global Growth Plan", state: "Awaiting PDF", section: "Original source" },
  { key: "execution-appendix", title: "Execution Appendix", state: "Awaiting PDF", section: "Original source" },
];
export const sprint = [
  "Founding cohort preparation", "First practice event", "Event recap and result review",
  "Community administrator interviews", "Scheduled community event preparation", "Editorial replay content",
  "Second community preparation", "Community practice event", "Recap and approved content production",
  "Substantive community discussion", "Consented email digest", "Community feedback and approved event assets",
  "Operational and retention review", "Evidence-based go or no-go review",
];

export const agentCatalog = [
  ["ROYAL", "Orchestration", "Route requests to specialists and consolidate evidence and decisions.", "Orchestrator"],
  ["SCOUT", "Research & intelligence", "Review approved sources, verify findings and identify information gaps.", "Intelligence"],
  ["ATLAS", "Strategy & planning", "Translate objectives into missions and design controlled experiments.", "Strategy"],
  ["MUSE", "Content & creative", "Prepare editorial drafts, scripts and creative briefs from approved material.", "Marketing"],
  ["DIPLOMAT", "Relationships", "Prepare research and outreach drafts for approved prospects.", "Relationships"],
  ["NEXUS", "Automation & integrations", "Design workflows and diagnose integration failures.", "Operations"],
  ["ORACLE", "Analytics & reporting", "Review verified metrics, retention, attribution and anomalies.", "Analytics"],
  ["TREASURY", "Financial intelligence", "Review budgets, expenses, forecast assumptions and provider costs.", "Finance"],
  ["SENTINEL", "Compliance & security", "Review claims, eligibility, restrictions and proposed actions.", "Compliance"],
  ["EXECUTOR", "Operational execution", "Track tasks, blockers and deadlines and prepare daily briefings.", "Operations"],
] as const;

export const providerCatalog = [
  ["Riskit Royale game backend", "Product data", "Signed server events", "Verified activity and round events"],
  ["Supabase", "Infrastructure", "Supabase Auth and publishable key", "Authentication and workspace records"],
  ["Z.ai GLM", "AI", "Server API key", "Preferred AI provider"],
  ["Telegram Bot API", "Community", "Bot token", "Riskit Royale community and distribution"],
  ["Discord", "Community", "Bot token", "Community operations"],
  ["Google Analytics", "Analytics", "OAuth", "Website acquisition data"],
  ["Google Search Console", "Analytics", "OAuth", "Organic search performance"],
  ["PostHog", "Analytics", "Server API key", "Product analytics"],
  ["OpenAI", "AI", "Server API key", "Configurable AI provider"],
  ["Anthropic", "AI", "Server API key", "Configurable AI provider"],
  ["Google Gemini", "AI", "Server API key", "Configurable AI provider"],
  ["Ollama", "AI", "Private server endpoint", "Local AI provider"],
  ["X API", "Social", "OAuth", "Channel activity"],
  ["Reddit API", "Social", "OAuth", "Channel activity"],
  ["YouTube Data API", "Social", "OAuth", "Channel activity"],
  ["TikTok API", "Social", "OAuth", "Channel activity"],
  ["Meta APIs", "Social", "OAuth", "Channel activity"],
  ["Gmail", "Google Workspace", "OAuth", "Approved communications"],
  ["Google Drive", "Google Workspace", "OAuth", "Approved source documents"],
  ["Google Calendar", "Google Workspace", "OAuth", "Calendar coordination"],
  ["n8n", "Automation", "Server API key", "Optional workflow integration"],
  ["Webhooks", "Automation", "Signing secret", "Authenticated event delivery"],
] as const;

export const agentNames = agentCatalog.map(([name]) => name);
