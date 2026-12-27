export type InsightCategory = "AI Developments" | "Technology Insights" | "Ecosystem Updates" | "Research & Ideas";

export interface Insight {
  slug: string;
  category: InsightCategory;
  title: string;
  excerpt: string;
  readMinutes: number;
  body: string[];
}

/**
 * These are OBSID's own perspective essays — opinion and explanation written for this site.
 * They are not news reports and do not cite or claim external research.
 */
export const insights: Insight[] = [
  {
    slug: "why-connected-intelligence",
    category: "AI Developments",
    title: "Why intelligence gets more useful when it's connected",
    excerpt:
      "A single model answers questions. A connected system remembers, coordinates, and acts. The difference is less about size and more about structure.",
    readMinutes: 4,
    body: [
      "Most people meet AI as a single conversation: a question goes in, an answer comes out. That interaction is powerful, but it is also isolated. The answer does not know what you did yesterday, which tools you use, or what the next step should be.",
      "Connected intelligence changes the unit of value from the answer to the outcome. When an assistant can hand work to a research agent, which hands a plan to an automation agent, the system starts to behave less like a search box and more like a team.",
      "That shift brings new responsibilities. Each connection is a place where context can leak, errors can compound, or intent can be misunderstood. Good connected systems make hand-offs visible, keep humans in control of consequential actions, and explain what happened afterwards.",
      "OBSID is designed around that principle: every agent, workspace, and integration should be understandable on its own and more useful together.",
    ],
  },
  {
    slug: "agents-need-boundaries",
    category: "Research & Ideas",
    title: "Agents need boundaries before they need autonomy",
    excerpt:
      "The most trustworthy agents are not the ones that can do everything — they are the ones whose limits are clear.",
    readMinutes: 5,
    body: [
      "It is tempting to measure an agent by how much it can do on its own. In practice, people trust agents that are predictable: they know what the agent is for, what it can touch, and when it will stop and ask.",
      "Clear boundaries start with a narrow purpose. An agent that summarises documents should not also move money. Separating responsibilities makes behaviour easier to test and failures easier to contain.",
      "Next come visible controls. Run and pause should be one click away. Every execution should leave a record of its input, its output, and whether it actually ran against a live model or a simulation.",
      "Autonomy can then grow gradually, earned through a track record rather than granted up front. That is the approach the OBSID dashboard takes: agents start as drafts, run only when you start them, and keep an execution history you can review.",
    ],
  },
  {
    slug: "finance-without-the-noise",
    category: "Technology Insights",
    title: "Financial tools without the noise",
    excerpt:
      "Flashing tickers create urgency, not understanding. Intelligent finance should help people think more clearly, not trade more often.",
    readMinutes: 4,
    body: [
      "Many financial interfaces are built to hold attention: moving charts, red and green flashes, constant alerts. That design rewards reaction over reflection.",
      "An intelligent financial experience can take the opposite approach. It can explain what a portfolio is exposed to, surface concentration and risk in plain language, and make the trade-offs of each asset class easier to understand.",
      "It also has to be honest about its limits. Educational insights are not personalised advice, sample data is not real data, and no system can promise returns. Making those distinctions visible is part of the product, not small print.",
    ],
  },
  {
    slug: "building-the-network-in-the-open",
    category: "Ecosystem Updates",
    title: "Building the OBSID ecosystem in the open",
    excerpt:
      "Where the platform is today, what is still a preview, and how developers and early users can shape what comes next.",
    readMinutes: 3,
    body: [
      "OBSID is at an early stage. The website and dashboard you can use today are a working preview: the interface is real, AI features run on a clearly labelled simulated provider until real models are connected, and everything else that relies on backend services is clearly labelled as a demo.",
      "That honesty is deliberate. We would rather show a smaller set of things that genuinely work than a large set of screens that only pretend to.",
      "The next stage focuses on accounts, persistent storage, and a developer integration layer. The documentation section describes the architecture already in place for each of these, so contributors can see exactly where new services plug in.",
    ],
  },
  {
    slug: "context-is-the-interface",
    category: "Technology Insights",
    title: "Context is the new interface",
    excerpt:
      "As AI systems grow more capable, the hardest design problem becomes deciding what they should know — and what they shouldn't.",
    readMinutes: 4,
    body: [
      "Interfaces used to be about buttons and forms. With intelligent systems, a large part of the interface is invisible: the context a model receives before it responds.",
      "Too little context and the system feels generic. Too much and it becomes unpredictable, slow, or careless with private information. Designing that layer well means being explicit about what each agent can see.",
      "In OBSID, each agent carries its own instructions and receives only the input you give it for a run. It is a simple model, and simplicity is the point: you should always be able to answer the question 'why did it say that?'.",
    ],
  },
  {
    slug: "infrastructure-that-disappears",
    category: "AI Developments",
    title: "The best infrastructure disappears",
    excerpt:
      "People notice infrastructure only when it fails. Intelligent infrastructure should be secure by default and invisible when it works.",
    readMinutes: 3,
    body: [
      "Infrastructure is rarely the part of a product people talk about, and that is usually a sign it is working. For AI systems, the stakes are higher: keys, prompts, and user data all move through it.",
      "A few principles go a long way. Secrets stay on the server. Every external call goes through a single, auditable layer. Failures degrade gracefully into clear messages instead of silent errors.",
      "These principles shape OBSID's architecture from the first line of code, so that adding new models or integrations later does not mean revisiting the foundations.",
    ],
  },
];

export const insightCategories: InsightCategory[] = [
  "AI Developments",
  "Technology Insights",
  "Ecosystem Updates",
  "Research & Ideas",
];
