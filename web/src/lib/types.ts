// ─── Citations ───────────────────────────────────────────────────────────────

export interface CitationSource {
  title: string
  url: string
  snippet?: string
}

// ─── Planner ─────────────────────────────────────────────────────────────────

export interface PlannerQuestions {
  market: string
  economics: string
  rules: string
  competition: string
  distribution: string
  community: string
  customers: string
}

export interface PlannerOutput {
  type: 'physical' | 'digital' | 'service'
  model: 'B2B' | 'B2C' | 'B2B2C'
  geography: string
  stage: 'pure idea' | 'early validation' | 'has traction'
  product: string
  customer: string
  problem: string
  assumptions: string[]
  questions: PlannerQuestions
}

// ─── Executor tracks ─────────────────────────────────────────────────────────

export interface MarketDataPoint {
  year: string
  totalMarket: number   // $M
  yourRevenue: number   // $k
}

export interface MarketTrack {
  summary: string
  signals: Signal[]
  chartData: MarketDataPoint[]
  sources?: CitationSource[]
}

export interface EconomicsBar {
  label: string
  value: number
  type: 'revenue' | 'cost' | 'profit'
}

export interface EconomicsTrack {
  summary: string
  signals: Signal[]
  chartData: EconomicsBar[]
  sources?: CitationSource[]
}

export interface Regulation {
  name: string
  difficulty: number   // 0–100
  sentiment: 'positive' | 'neutral' | 'negative'
  timeline: string     // e.g. "3–6 months"
  cost: string         // e.g. "£500–2k"
}

export interface RulesTrack {
  summary: string
  signals: Signal[]
  overallScore: number  // 0–100
  regulations: Regulation[]
  sources?: CitationSource[]
}

export interface Competitor {
  name: string
  marketShare: number   // 0–100
  minOrder: string
  eco: boolean
  local: boolean
  threat: 'high' | 'med' | 'low'
  analystNote: string
  radarValues: number[] // 5 axes
}

export interface CompetitionTrack {
  summary: string
  signals: Signal[]
  competitors: Competitor[]
  yourRadar: number[]   // 5 axes
  sources?: CitationSource[]
}

export interface DistributionChannel {
  name: string
  reach: number        // 0–100
  scalability: number  // 0–100
  cost: 'low' | 'med' | 'high'
  speed: 'slow' | 'med' | 'fast'
  description: string
}

export interface DistributionTrack {
  summary: string
  signals: Signal[]
  overallScore: number  // 0–100
  channels: DistributionChannel[]
  sources?: CitationSource[]
}

export interface PlatformSignal {
  platform: string
  strength: number  // 0–100
  note: string
}

export interface CommunityTrack {
  summary: string
  signals: Signal[]
  platforms: PlatformSignal[]
  sources?: CitationSource[]
}

export interface CustomerChannel {
  name: string
  score: number  // 0–100
  tactic: string
}

export interface CustomersTrack {
  summary: string
  signals: Signal[]
  channels: CustomerChannel[]
  sources?: CitationSource[]
}

export interface Signal {
  label: string
  value: number   // 0–100
  color: 'green' | 'amber' | 'red' | 'blue'
}

// Union of all track outputs
export interface ExecutorOutput {
  market?: MarketTrack
  economics?: EconomicsTrack
  rules?: RulesTrack
  competition?: CompetitionTrack
  distribution?: DistributionTrack
  community?: CommunityTrack
  customers?: CustomersTrack
}

export type TrackName = keyof ExecutorOutput

// ─── Synthesiser ─────────────────────────────────────────────────────────────

export type Verdict = 'GO' | 'CAUTION' | 'NO-GO'

export interface SynthesiserOutput {
  verdict: Verdict
  verdict_reason: string
  risks: string[]
  opportunities: string[]
  unknowns: string[]
  first_customers: string[]
  validation_plan: string[]
  metrics: {
    tam: string
    targetCustomers: string
    grossMargin: string
    paybackPeriod: string
  }
  radarData: {
    labels: string[]
    you: number[]
    incumbentAvg: number[]
  }
  marketGrowth: MarketDataPoint[]
}

// ─── Pipeline state ───────────────────────────────────────────────────────────

export type TrackStatus = 'idle' | 'loading' | 'done' | 'error'

export interface PipelineState {
  plannerStatus: TrackStatus
  plannerOutput: PlannerOutput | null
  trackStatuses: Record<TrackName, TrackStatus>
  executorOutput: ExecutorOutput
  synthesiserStatus: TrackStatus
  synthesiserOutput: SynthesiserOutput | null
  error: string | null
}

// ─── Iterations ───────────────────────────────────────────────────────────────

export interface ValidationIteration {
  refinement: string | null   // null for the initial run
  planner: PlannerOutput
  executor: ExecutorOutput
  synthesiser: SynthesiserOutput | null
  createdAt: string
}
