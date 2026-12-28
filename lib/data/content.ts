export const faqs = [
  {
    q: "What is OBSID?",
    a: "OBSID is an AI ecosystem that brings intelligent assistants, task-focused agents, financial tools, and developer infrastructure into one connected experience. It is currently an early preview: the website and dashboard work, and features that need backend services are clearly marked as demos.",
  },
  {
    q: "What is an AI Network?",
    a: "In OBSID, an AI network means a set of intelligent components (assistants, agents, workspaces, and integrations) that share context and hand work to each other, instead of working in isolation. It describes how OBSID’s products work together, not a specific technology provider.",
  },
  {
    q: "What are OBSID AI Agents?",
    a: "Agents are focused AI helpers, each with its own purpose, instructions, and capabilities, such as research, workflow planning, or developer support. In the dashboard you can browse, create, run, and pause them, and review an execution history of every run.",
  },
  {
    q: "How does the ecosystem work?",
    a: "Intelligence powers assistants and agents. Agents carry out work in your workspace. Finance and applications build on the same intelligence layer. Infrastructure underneath handles security, model access, and integrations, so every part benefits from the others.",
  },
  {
    q: "Is OBSID open to developers?",
    a: "The architecture is designed for developers: AI calls go through a server-side service layer, and authentication, database, and integration modules have clear interfaces ready to be connected. The Documentation section explains each one. A public developer API is planned but not available yet.",
  },
  {
    q: "How can I join the ecosystem?",
    a: "Explore the dashboard today, follow @obsidrun on X for updates, and see the code on GitHub at obsidcom/obsid. More community channels will follow.",
  },
  {
    q: "Is the platform currently available?",
    a: "Yes, as a preview. The Assistant, agents, and document summaries run on a live AI model, and Finance shows live market quotes from Finnhub. If a service isn't connected, OBSID falls back to a simulated mode that is always labelled “Simulated”. Your workspace is saved in your browser, with optional account sync.",
  },
];

/** Educational asset-class catalogue — qualitative only, no prices or performance. */
export const assetClasses = [
  {
    key: "cash",
    name: "Cash & equivalents",
    risk: "Low",
    description: "Savings, money-market style holdings. High stability and liquidity; value can be eroded by inflation over time.",
    considerations: ["Inflation risk", "Useful for emergency funds", "Low volatility"],
  },
  {
    key: "bonds",
    name: "Bonds",
    risk: "Low–Medium",
    description: "Loans to governments or companies that pay interest. Sensitive to interest-rate changes and issuer credit quality.",
    considerations: ["Interest-rate risk", "Credit risk", "Income-oriented"],
  },
  {
    key: "equities",
    name: "Equities",
    risk: "Medium–High",
    description: "Ownership in companies. Historically associated with long-term growth, with meaningful short-term swings.",
    considerations: ["Market volatility", "Diversification matters", "Long time horizon"],
  },
  {
    key: "real-estate",
    name: "Real estate",
    risk: "Medium",
    description: "Property held directly or through funds. Can provide income, but is often less liquid and region-dependent.",
    considerations: ["Liquidity risk", "Location concentration", "Maintenance costs"],
  },
  {
    key: "commodities",
    name: "Commodities",
    risk: "High",
    description: "Raw materials such as metals or energy. Prices are driven by supply, demand, and global events.",
    considerations: ["Price volatility", "No income", "Diversifier for some portfolios"],
  },
  {
    key: "digital",
    name: "Digital assets",
    risk: "Very high",
    description: "Emerging digital-native assets. Highly speculative, with large price swings and evolving regulation.",
    considerations: ["Extreme volatility", "Regulatory uncertainty", "Custody risk"],
  },
] as const;

export type AssetClassKey = (typeof assetClasses)[number]["key"];
