import type {
  PlannerOutput,
  ExecutorOutput,
  SynthesiserOutput,
} from './types'

// ─── Fixture A: Paper cups (physical B2C) ────────────────────────────────────

export const DEMO_IDEA_A = `Biodegradable paper cups made from sugarcane pulp, targeted at UK coffee shops and events companies looking to meet their sustainability targets. Cups compost in 12 weeks in a home compost bin — no industrial facility needed.`

export const DEMO_PLANNER_A: PlannerOutput = {
  type: 'physical',
  model: 'B2B',
  geography: 'United Kingdom',
  stage: 'pure idea',
  product: 'Compostable sugarcane-pulp cups that degrade in home composting conditions within 12 weeks.',
  customer: 'UK coffee shops (independents and small chains) and events companies with sustainability mandates.',
  problem: 'Single-use cups create landfill waste; most "compostable" alternatives require industrial facilities customers cannot access.',
  assumptions: [
    'Coffee shops will pay a 20–40 % premium for genuinely home-compostable cups.',
    'UK councils are tightening single-use plastics enforcement.',
    'Sugarcane pulp supply chains are stable and scalable.',
    'Home-compostable certification from a recognised body (e.g. TÜV Austria OK compost HOME) is achievable within 12 months.',
    'Events companies have centralised procurement and are willing to switch supplier mid-contract.',
  ],
  questions: {
    market: 'What is the size of the UK single-use food-service packaging market, and how fast is the compostable segment growing?',
    economics: 'What are typical unit costs, margins, and breakeven volumes for a UK packaging startup selling to hospitality?',
    rules: 'What UK and EU regulations govern compostable packaging claims, and what certifications are required?',
    competition: 'Who are the main compostable cup suppliers in the UK, what are their market shares and pricing?',
    distribution: 'What are the most effective channels to reach independent UK coffee shops and events companies?',
    community: 'Where do UK hospitality buyers and sustainability managers discuss packaging sourcing online?',
    customers: 'What are the best subreddits, directories, and outreach tactics for finding the first 10 coffee-shop customers?',
  },
}

export const DEMO_EXECUTOR_A: ExecutorOutput = {
  market: {
    summary:
      'The UK disposable food-service packaging market is valued at approximately £1.2 billion with the compostable sub-segment growing at ~18 % CAGR. Demand is driven by the UK Plastic Packaging Tax (effective 2022) and increasing corporate net-zero commitments. The addressable segment for home-compostable cups is estimated at £120–180 M by 2026 as councils and large events venues tighten single-use policies.',
    signals: [
      { label: 'Market growth rate', value: 78, color: 'green' },
      { label: 'Regulatory tailwind', value: 85, color: 'green' },
      { label: 'Consumer demand signal', value: 62, color: 'amber' },
      { label: 'Geographic density', value: 55, color: 'amber' },
    ],
    chartData: [
      { year: '2021', totalMarket: 980, yourRevenue: 0 },
      { year: '2022', totalMarket: 1050, yourRevenue: 0 },
      { year: '2023', totalMarket: 1120, yourRevenue: 0 },
      { year: '2024', totalMarket: 1200, yourRevenue: 20 },
      { year: '2025', totalMarket: 1290, yourRevenue: 75 },
      { year: '2026', totalMarket: 1400, yourRevenue: 180 },
    ],
  },
  economics: {
    summary:
      'Sugarcane pulp raw material runs £0.04–0.06 per cup. Manufacturing and forming adds ~£0.05, logistics and packaging ~£0.03. Total COGS lands around £0.13–0.15 at low volume. At a £0.22–0.25 selling price to trade, gross margin is 38–44 %. Breakeven requires roughly 800 k cups/year at £0.23 ASP assuming £85 k fixed overhead. Independent coffee shops consume 500–3,000 cups/day — 10 accounts fully adopted would clear breakeven in year one.',
    signals: [
      { label: 'Gross margin potential', value: 68, color: 'green' },
      { label: 'Volume to breakeven', value: 55, color: 'amber' },
      { label: 'Pricing power vs incumbent', value: 60, color: 'amber' },
      { label: 'Supply chain stability', value: 50, color: 'amber' },
    ],
    chartData: [
      { label: 'Selling price', value: 23, type: 'revenue' },
      { label: 'Raw material', value: -5, type: 'cost' },
      { label: 'Manufacturing', value: -5, type: 'cost' },
      { label: 'Logistics', value: -3, type: 'cost' },
      { label: 'Gross profit', value: 10, type: 'profit' },
    ],
  },
  rules: {
    summary:
      'Key certifications required: EN 13432 (industrial compostable) and TÜV Austria OK compost HOME for home-compostable claims. OPRL on-pack labelling rules apply. The UK Plastic Packaging Tax does not apply to paper/pulp but Environmental Claims guidance from the CMA restricts vague "eco" language. FSC chain-of-custody is increasingly expected by large buyers. Total certification timeline estimate: 9–15 months; cost estimate: £15–40 k.',
    signals: [
      { label: 'Regulatory complexity', value: 62, color: 'amber' },
      { label: 'Certification cost', value: 45, color: 'amber' },
      { label: 'Enforcement risk', value: 30, color: 'green' },
      { label: 'Compliance timeline', value: 55, color: 'amber' },
    ],
    overallScore: 61,
    regulations: [
      { name: 'TÜV Austria OK compost HOME', difficulty: 55, sentiment: 'neutral', timeline: '6–12 months', cost: '£8–20k' },
      { name: 'EN 13432 industrial compost', difficulty: 48, sentiment: 'positive', timeline: '3–6 months', cost: '£5–12k' },
      { name: 'CMA Green Claims Code', difficulty: 40, sentiment: 'neutral', timeline: '1–2 months', cost: '£1–3k legal' },
      { name: 'FSC Chain-of-Custody', difficulty: 35, sentiment: 'positive', timeline: '2–4 months', cost: '£2–6k' },
    ],
  },
  competition: {
    summary:
      'The UK market is led by Vegware (~30 % share), BioPak (~20 %), and Biopac UK (~15 %), all of which use PLA-lined cups requiring industrial composting. Genuine home-compostable alternatives are scarce — this is the key differentiation gap. Threat from Vegware is high given brand recognition; however their industrial-only composting limitation is a documented customer complaint across Trustpilot and hospitality forums.',
    signals: [
      { label: 'Incumbent dominance', value: 65, color: 'amber' },
      { label: 'Differentiation gap', value: 80, color: 'green' },
      { label: 'Switching cost for buyers', value: 35, color: 'green' },
      { label: 'New entrant threat', value: 40, color: 'green' },
    ],
    competitors: [
      { name: 'Vegware', marketShare: 30, minOrder: '£250', eco: true, local: true, threat: 'high', analystNote: 'Strong brand but industrial-compost only — documented pain point.', radarValues: [80, 70, 60, 85, 75] },
      { name: 'BioPak', marketShare: 20, minOrder: '£200', eco: true, local: false, threat: 'high', analystNote: 'Australian brand with UK distribution; premium positioning.', radarValues: [75, 65, 70, 80, 60] },
      { name: 'Biopac UK', marketShare: 15, minOrder: '£150', eco: true, local: true, threat: 'med', analystNote: 'Good catalogue depth; weak digital presence.', radarValues: [60, 70, 50, 65, 70] },
      { name: 'Detpak', marketShare: 10, minOrder: '£500', eco: false, local: false, threat: 'med', analystNote: 'Commodity player; no sustainability story.', radarValues: [55, 80, 40, 50, 55] },
    ],
    yourRadar: [85, 55, 75, 60, 70],
  },
  distribution: {
    summary:
      'Direct outbound to independent coffee shop owners via LinkedIn and local trade directories delivers highest conversion at lowest cost. Speciality food shows (Speciality & Fine Food Fair, lunch!) provide high-density sampling opportunities. Food service wholesalers (Brakes, Bidfood) offer scale but require significant volume commitment and margin compression. Events industry procurement portals (Hire Space, SquareMeal supplier directories) are underserved by current compostable players.',
    signals: [
      { label: 'Channel accessibility', value: 72, color: 'green' },
      { label: 'Cost to acquire first account', value: 60, color: 'amber' },
      { label: 'Scalability via wholesale', value: 55, color: 'amber' },
      { label: 'Time to first order', value: 70, color: 'green' },
    ],
    overallScore: 72,
    channels: [
      { name: 'Direct outbound (LinkedIn + local trade press)', reach: 55, scalability: 60, cost: 'low', speed: 'fast', description: 'Email and LinkedIn outreach to shop owners; 2–3 week sales cycle.' },
      { name: 'Trade shows (Speciality Fair, lunch!)', reach: 70, scalability: 50, cost: 'med', speed: 'med', description: 'High-intent buyers; good for sampling and brand credibility.' },
      { name: 'Events procurement portals', reach: 60, scalability: 65, cost: 'low', speed: 'med', description: 'Hire Space and SquareMeal supplier listings; low competition from compostable brands.' },
      { name: 'Food service wholesalers (Brakes, Bidfood)', reach: 90, scalability: 90, cost: 'high', speed: 'slow', description: 'Requires volume; 6–12 month listing process; margin compression ~15 %.' },
    ],
  },
  community: {
    summary:
      'r/UKCoffee and r/barista discuss supplier choices and sustainability regularly. The Speciality Coffee Association UK Slack has an active #packaging channel. Facebook groups "UK Independent Coffee Shops" and "Sustainable Events UK" surface procurement questions weekly. Hostility to greenwashing is high — buyers respond well to certification-first messaging. HN has occasional threads on compostables but the audience is not buyer-proximate.',
    signals: [
      { label: 'Community signal strength', value: 68, color: 'green' },
      { label: 'Pain point frequency', value: 75, color: 'green' },
      { label: 'DIY workaround evidence', value: 40, color: 'amber' },
      { label: 'Unsolicited demand signals', value: 55, color: 'amber' },
    ],
    platforms: [
      { platform: 'r/UKCoffee', strength: 72, note: 'Active packaging sourcing threads; complaints about PLA industrial-only composting.' },
      { platform: 'SCA UK Slack #packaging', strength: 80, note: 'High-intent professionals; very buyer-proximate.' },
      { platform: 'FB: UK Independent Coffee Shops', strength: 65, note: '12 k members; weekly supplier recommendation requests.' },
      { platform: 'FB: Sustainable Events UK', strength: 58, note: 'Events buyers; certification-focused discussions.' },
      { platform: 'Hacker News', strength: 20, note: 'Occasional threads; not buyer-proximate.' },
    ],
  },
  customers: {
    summary:
      'Best first-customer channels are the SCA UK Slack, direct cold outreach to owners of independently-rated coffee shops (Square Meal, Time Out café guides), and posting problem-first in r/UKCoffee. Events companies can be reached via Hire Space supplier directory. Aim for 3 pilot accounts within 60 days: offer free samples, ask for a 4-week trial, request a testimonial and Trustpilot review in exchange.',
    signals: [
      { label: 'Outreach channel quality', value: 74, color: 'green' },
      { label: 'Lead gen speed', value: 68, color: 'green' },
      { label: 'Conversion friction', value: 45, color: 'amber' },
      { label: 'Reference customer potential', value: 80, color: 'green' },
    ],
    channels: [
      { name: 'SCA UK Slack #packaging', score: 88, tactic: 'Post a problem-first question; share early results openly.' },
      { name: 'r/UKCoffee cold DM', score: 75, tactic: 'Reply to packaging threads with certification data; DM owners who comment.' },
      { name: 'Square Meal / Time Out café lists', score: 70, tactic: 'Email owners directly; offer free 500-cup sample trial.' },
      { name: 'Hire Space supplier directory', score: 65, tactic: 'List as eco supplier; events companies actively search here.' },
      { name: 'LinkedIn outbound (shop owners)', score: 62, tactic: 'Target "coffee shop owner" in UK; personalise with sustainability angle.' },
    ],
  },
}

export const DEMO_SYNTHESISER_A: SynthesiserOutput = {
  verdict: 'GO',
  verdict_reason:
    'Genuine product differentiation (home-compostable vs industrial-only), strong regulatory tailwind, and an identifiable ICP with a documented pain point. Execute with a focused pilot of 5–10 UK coffee shops before committing to manufacturing scale.',
  risks: [
    'Incumbents (Vegware, BioPak) add home-compostable SKUs within 12 months, eroding differentiation.',
    'Certification timeline of 9–15 months delays revenue and burns runway.',
    'Coffee shops face continued margin pressure post-pandemic; premium pricing may face pushback.',
  ],
  opportunities: [
    'Events sector is underserved by compostable suppliers — a single festival contract could anchor early volume.',
    'CMA Green Claims crackdown is pushing buyers to demand certification; being first with OK compost HOME is a moat.',
  ],
  unknowns: [
    'Whether independent coffee shops will absorb a 20–40 % price premium without a strong local/green brand narrative.',
    'Actual manufacturing MOQ and unit economics at the 500 k cup/year scale — needs a supplier quote.',
  ],
  first_customers: [
    'SCA UK Slack #packaging — post problem-first, share certification roadmap.',
    'r/UKCoffee — reply to packaging threads; DM owners who engage.',
    'Square Meal UK top 50 independents — cold email with free 500-cup sample offer.',
    'Hire Space supplier directory — list under eco/sustainable events suppliers.',
  ],
  validation_plan: [
    'Run 10 structured interviews with independent coffee shop owners this week using a 6-question script; ask about current supplier, price paid, and what "home-compostable" is worth to them.',
    'Build a one-page landing with a waitlist and TÜV Austria OK compost HOME explainer; drive 200 visits from r/UKCoffee and SCA Slack; measure sign-up rate.',
    'Request 3 manufacturing quotes for 100 k, 500 k, and 1 M cup MOQs; confirm unit cost hypothesis and certification compatibility.',
  ],
  metrics: {
    tam: '£1.4 B',
    targetCustomers: '~12,000 UK independents',
    grossMargin: '38–44 %',
    paybackPeriod: '8–12 months',
  },
  radarData: {
    labels: ['Market size', 'Margins', 'Competition', 'Distribution', 'Regulation'],
    you: [75, 65, 80, 70, 60],
    incumbentAvg: [80, 72, 70, 65, 55],
  },
  marketGrowth: [
    { year: '2021', totalMarket: 980, yourRevenue: 0 },
    { year: '2022', totalMarket: 1050, yourRevenue: 0 },
    { year: '2023', totalMarket: 1120, yourRevenue: 0 },
    { year: '2024', totalMarket: 1200, yourRevenue: 20 },
    { year: '2025', totalMarket: 1290, yourRevenue: 75 },
    { year: '2026', totalMarket: 1400, yourRevenue: 180 },
  ],
}

// ─── Fixture B: Slack plugin (digital B2B) ────────────────────────────────────

export const DEMO_IDEA_B = `A Slack plugin that automatically surfaces relevant past conversations and decisions when a new message is posted. It embeds a semantic search index of your workspace history and shows a "Related context" sidebar without you having to search manually. Targeted at remote-first engineering and product teams.`

export const DEMO_PLANNER_B: PlannerOutput = {
  type: 'digital',
  model: 'B2B',
  geography: 'Global',
  stage: 'pure idea',
  product: 'Slack app that surfaces semantically related past conversations inline, reducing context-switching and re-litigated decisions.',
  customer: 'Remote-first engineering and product teams at Series A–C companies (50–500 people).',
  problem: 'Knowledge buried in Slack is rediscovered by accident or not at all; teams repeat decisions and lose institutional memory.',
  assumptions: [
    'Teams will grant workspace-wide Slack read permissions to a third-party app.',
    'Semantic retrieval quality is high enough to avoid noise that degrades trust.',
    'The workflow disruption from the sidebar is net positive — users do not dismiss it.',
    'Series A–C companies have discretionary budget for productivity tooling.',
    'Slack Marketplace discoverability provides meaningful organic acquisition.',
  ],
  questions: {
    market: 'How large is the team knowledge management and Slack-adjacent productivity market, and what is the growth rate?',
    economics: 'What are typical ARR, CAC, and LTV benchmarks for Slack-native B2B SaaS tools?',
    rules: 'What data privacy and compliance requirements apply to indexing Slack workspace history?',
    competition: 'Who are the main Slack search and knowledge management competitors, and what are their funding levels?',
    distribution: 'What are the most effective channels to reach engineering and product leads at remote-first startups?',
    community: 'Where do engineering and product leaders discuss Slack tooling and knowledge management challenges?',
    customers: 'What are the best communities, directories, and tactics for finding the first 10 paying teams?',
  },
}

export const DEMO_EXECUTOR_B: ExecutorOutput = {
  market: {
    summary:
      'The team knowledge management market is estimated at $4.4 B in 2024, growing at 22 % CAGR. Slack has 38 M daily active users; the Slack Marketplace has over 2,600 apps. The "search and retrieval within collaboration tools" sub-category is nascent but expanding rapidly with AI-powered entrants — Notion AI, Guru, and Glean each raised $100 M+ rounds in 2023–2024. Willingness-to-pay surveys suggest engineering teams allocate $8–20 per seat/month for productivity tooling.',
    signals: [
      { label: 'Market growth rate', value: 82, color: 'green' },
      { label: 'Platform distribution leverage', value: 75, color: 'green' },
      { label: 'ICP spending willingness', value: 70, color: 'green' },
      { label: 'Market saturation risk', value: 55, color: 'amber' },
    ],
    chartData: [
      { year: '2021', totalMarket: 2200, yourRevenue: 0 },
      { year: '2022', totalMarket: 2800, yourRevenue: 0 },
      { year: '2023', totalMarket: 3500, yourRevenue: 0 },
      { year: '2024', totalMarket: 4400, yourRevenue: 15 },
      { year: '2025', totalMarket: 5400, yourRevenue: 80 },
      { year: '2026', totalMarket: 6600, yourRevenue: 250 },
    ],
  },
  economics: {
    summary:
      'Comparable Slack-native SaaS tools price at $6–15/seat/month. At $10/seat, a 50-person team yields $500 MRR. CAC via Product Hunt + HN launch is approximately $200–400 per team account. LTV at 24-month retention is $12 k per mid-size team account — LTV:CAC ratio of 30–60x at low volume. Infrastructure cost for semantic indexing (embedding + vector DB) runs ~$0.003 per message indexed; a 100 k message workspace costs ~$300/year in infra. Margins above 80 % at scale.',
    signals: [
      { label: 'Gross margin potential', value: 85, color: 'green' },
      { label: 'LTV:CAC ratio', value: 78, color: 'green' },
      { label: 'Infrastructure cost risk', value: 25, color: 'green' },
      { label: 'Pricing power', value: 65, color: 'amber' },
    ],
    chartData: [
      { label: 'Monthly revenue / team', value: 500, type: 'revenue' },
      { label: 'Infra cost', value: -25, type: 'cost' },
      { label: 'Support & ops', value: -50, type: 'cost' },
      { label: 'Gross profit', value: 425, type: 'profit' },
    ],
  },
  rules: {
    summary:
      'Slack requires all apps accessing message content to complete a security review. GDPR and CCPA mandate data processing agreements; message content is classified as personal data under GDPR Article 4. SOC 2 Type II is expected by enterprise buyers and required by many procurement teams above 200 seats. Slack\'s API Terms of Service prohibit storing message content for purposes beyond the app\'s stated function — legal review is essential before indexing workspace history.',
    signals: [
      { label: 'Regulatory complexity', value: 70, color: 'amber' },
      { label: 'Compliance timeline', value: 65, color: 'amber' },
      { label: 'Enforcement risk', value: 60, color: 'amber' },
      { label: 'Buyer security bar', value: 75, color: 'amber' },
    ],
    overallScore: 52,
    regulations: [
      { name: 'Slack App Security Review', difficulty: 65, sentiment: 'neutral', timeline: '4–8 weeks', cost: '$0 direct / eng cost' },
      { name: 'GDPR Data Processing Agreement', difficulty: 55, sentiment: 'neutral', timeline: '1–3 months', cost: '$2–8k legal' },
      { name: 'SOC 2 Type II', difficulty: 75, sentiment: 'negative', timeline: '6–12 months', cost: '$15–40k' },
      { name: "Slack API ToS compliance", difficulty: 60, sentiment: 'neutral', timeline: '2–4 weeks', cost: '$1–3k legal' },
    ],
  },
  competition: {
    summary:
      'Glean ($260 M raised, enterprise search) and Guru ($45 M, knowledge base) are well-funded but target broader enterprise search, not Slack-native inline context. Rewind.ai ($15 M) captures screen history including Slack but is desktop-only. Slack\'s own "AI" feature (launched 2024) adds summarisation but not cross-conversation semantic retrieval. The inline-context-as-you-type niche is genuinely underserved at the SMB/mid-market layer.',
    signals: [
      { label: 'Incumbent funding depth', value: 72, color: 'amber' },
      { label: 'Direct competitor in niche', value: 30, color: 'green' },
      { label: 'Switching cost from incumbents', value: 55, color: 'amber' },
      { label: 'Platform risk (Slack builds it)', value: 65, color: 'amber' },
    ],
    competitors: [
      { name: 'Glean', marketShare: 18, minOrder: '$25k/yr', eco: false, local: false, threat: 'med', analystNote: 'Enterprise-only; too heavy for Series A–C teams; different buyer.', radarValues: [85, 80, 70, 90, 60] },
      { name: 'Guru', marketShare: 12, minOrder: '$10/seat/mo', eco: false, local: false, threat: 'med', analystNote: 'Explicit knowledge base approach; not passive inline surfacing.', radarValues: [70, 72, 65, 75, 80] },
      { name: 'Rewind.ai', marketShare: 5, minOrder: '$20/mo', eco: false, local: false, threat: 'low', analystNote: 'Individual desktop tool; no workspace-wide semantic index.', radarValues: [55, 60, 70, 40, 65] },
      { name: 'Slack AI (native)', marketShare: 25, minOrder: '$12.50/seat', eco: false, local: false, threat: 'high', analystNote: 'Summarisation only; no cross-conversation retrieval yet — watch for roadmap.', radarValues: [60, 85, 80, 95, 70] },
    ],
    yourRadar: [70, 80, 85, 55, 75],
  },
  distribution: {
    summary:
      'Product Hunt and HN Show launch are the highest-leverage zero-cost channels for a Slack app targeting technical founders and PMs. Slack Marketplace organic search delivers ongoing inbound once listed. Cold outbound to VP Eng / Head of Product at remote-first Series A–C (sourced from Crunchbase, LinkedIn) converts at 3–6 % to a free trial. Integration directories (Zapier, Notion integrations page) provide long-tail discovery. Developer communities on Twitter/X are high-signal for early adoption.',
    signals: [
      { label: 'Platform distribution leverage', value: 80, color: 'green' },
      { label: 'Community channel quality', value: 75, color: 'green' },
      { label: 'Cold outbound conversion', value: 50, color: 'amber' },
      { label: 'Paid acquisition viability', value: 40, color: 'amber' },
    ],
    overallScore: 80,
    channels: [
      { name: 'Product Hunt launch', reach: 85, scalability: 70, cost: 'low', speed: 'fast', description: 'Target top 5 of the day; requires pre-launch community seeding.' },
      { name: 'Slack Marketplace listing', reach: 80, scalability: 90, cost: 'low', speed: 'med', description: 'Organic discoverability; long-tail sustained inbound.' },
      { name: 'HN Show HN post', reach: 70, scalability: 55, cost: 'low', speed: 'fast', description: 'High-quality early adopters; engineers and technical PMs.' },
      { name: 'LinkedIn cold outbound (VP Eng / Head of Product)', reach: 60, scalability: 65, cost: 'low', speed: 'med', description: 'Personalised outreach to remote-first Series A–C; 3–6 % trial conversion.' },
      { name: 'Zapier / integration directories', reach: 55, scalability: 75, cost: 'low', speed: 'slow', description: 'Long-tail discovery; lower intent but broad reach.' },
    ],
  },
  community: {
    summary:
      'r/remotework, r/devops, and r/productivity surface Slack frustration threads weekly. "Remote-first founders" Slack communities (e.g. Rands Leadership Slack, Software Lead Weekly) have highly proximate buyers. Twitter/X #buildinpublic and #remotework see frequent complaints about losing decisions in Slack. Indie Hackers has multiple threads on async communication tools. HN comments sections under async-work posts are a strong signal source.',
    signals: [
      { label: 'Community signal strength', value: 76, color: 'green' },
      { label: 'Pain point frequency', value: 82, color: 'green' },
      { label: 'Willingness to share publicly', value: 70, color: 'green' },
      { label: 'Competitor discussion volume', value: 55, color: 'amber' },
    ],
    platforms: [
      { platform: 'Rands Leadership Slack', strength: 88, note: 'Engineering leaders; active async-work discussion; buyer-proximate.' },
      { platform: 'r/remotework', strength: 75, note: 'High volume; Slack frustration threads; some signal-to-noise.' },
      { platform: 'Indie Hackers', strength: 70, note: 'Founder audience; willing to give feedback and become early adopters.' },
      { platform: 'Twitter/X #buildinpublic', strength: 68, note: 'Technical founders; good for pre-launch seeding.' },
      { platform: 'r/devops', strength: 55, note: 'Engineering-heavy; async comms pain points surface regularly.' },
    ],
  },
  customers: {
    summary:
      'Best routes to first 10 paying teams: post to Rands Leadership Slack and Software Lead Weekly with a problem-first framing and a 30-day free trial offer; DM founders from the "remote-first" filter on Crunchbase; post a Show HN with a live demo link. Offer a personal onboarding call for the first 20 teams — high-touch early feedback is worth more than revenue at this stage. Target a $0 to first paid conversion goal within 30 days of launch.',
    signals: [
      { label: 'Outreach channel quality', value: 82, color: 'green' },
      { label: 'Lead gen speed', value: 76, color: 'green' },
      { label: 'Trial-to-paid conversion', value: 55, color: 'amber' },
      { label: 'First-mover advantage', value: 70, color: 'green' },
    ],
    channels: [
      { name: 'Rands Leadership Slack', score: 90, tactic: 'Problem-first post in #tools; offer 30-day free trial; follow up personally.' },
      { name: 'Show HN (Hacker News)', score: 82, tactic: 'Post with live demo; engage every comment within 2 hours.' },
      { name: 'Crunchbase remote-first Series A–C outbound', score: 74, tactic: 'LinkedIn DM to Head of Product; personalise with their stack if visible.' },
      { name: 'Indie Hackers product page', score: 68, tactic: 'Launch page with problem framing; ask for roast feedback.' },
      { name: 'Twitter/X #buildinpublic thread', score: 65, tactic: 'Document build process; tag Slack power users for input.' },
    ],
  },
}

export const DEMO_SYNTHESISER_B: SynthesiserOutput = {
  verdict: 'GO',
  verdict_reason:
    'Strong product differentiation in an underserved niche, exceptional unit economics, and clear distribution via Product Hunt and Slack Marketplace. Primary risk is platform dependency on Slack — mitigate by shipping fast and building switching costs through integrations.',
  risks: [
    'Slack ships native semantic retrieval within 12 months, commoditising the core feature.',
    'SOC 2 and GDPR compliance timeline delays enterprise deals and burns runway.',
    'Workspace-wide read permissions cause friction at security-conscious buyers — deal-breaker at >200 seats.',
  ],
  opportunities: [
    'No well-funded direct competitor at the Slack-native inline-context niche for SMB/mid-market — 12-month window.',
    'Once trusted with Slack data, expansion to Notion, Linear, and GitHub context is a natural platform play.',
  ],
  unknowns: [
    'Whether teams will maintain engagement after the first week or dismiss the sidebar as noise.',
    'Actual Slack API rate limits at workspace scale — needs a technical spike before committing to the architecture.',
  ],
  first_customers: [
    'Rands Leadership Slack #tools — problem-first post with 30-day free trial.',
    'Show HN with live demo link — engage every comment for the first 6 hours.',
    'LinkedIn outbound to Head of Product at remote-first Series A–C via Crunchbase filter.',
    'Indie Hackers product page with build-in-public framing.',
  ],
  validation_plan: [
    'This week: post a Loom demo in Rands Leadership Slack and r/remotework; collect 10 structured async feedback responses using a 5-question Typeform.',
    'Days 8–14: build a minimal Slack app that indexes the last 30 days of a single channel and surfaces 3 related messages inline; test with 2 friendly teams and measure daily active usage.',
    'Days 15–14: deploy to Slack Marketplace as a free beta; target 50 installs and 5 teams who use it 3+ days in a row — that cohort becomes your first $10/seat conversion target.',
  ],
  metrics: {
    tam: '$6.6 B by 2026',
    targetCustomers: '~2,400 remote-first Series A–C teams',
    grossMargin: '82–87 %',
    paybackPeriod: '1–2 months',
  },
  radarData: {
    labels: ['Market size', 'Margins', 'Competition', 'Distribution', 'Regulation'],
    you: [70, 85, 80, 78, 52],
    incumbentAvg: [82, 78, 72, 70, 60],
  },
  marketGrowth: [
    { year: '2021', totalMarket: 2200, yourRevenue: 0 },
    { year: '2022', totalMarket: 2800, yourRevenue: 0 },
    { year: '2023', totalMarket: 3500, yourRevenue: 0 },
    { year: '2024', totalMarket: 4400, yourRevenue: 15 },
    { year: '2025', totalMarket: 5400, yourRevenue: 80 },
    { year: '2026', totalMarket: 6600, yourRevenue: 250 },
  ],
}

// ─── Example chips ────────────────────────────────────────────────────────────

export const EXAMPLE_IDEAS = [
  { label: 'Physical B2B', idea: DEMO_IDEA_A },
  { label: 'Digital B2B', idea: DEMO_IDEA_B },
  {
    label: 'Physical B2C',
    idea: 'A home meal-prep service that delivers pre-portioned ingredients for batch cooking on Sundays, targeted at busy UK families who want healthy weeknight meals without the planning overhead.',
  },
  {
    label: 'Digital B2B service',
    idea: 'An AI-powered contract review service for UK SMEs. You upload a supplier contract and get a plain-English risk summary, flagged clauses, and suggested redlines within 4 hours — no law firm needed for routine agreements.',
  },
]
