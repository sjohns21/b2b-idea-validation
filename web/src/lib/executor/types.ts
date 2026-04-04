export type TabKind = 'general' | 'competition'

export type OrchestratorTab = {
  id: string
  label: string
  kind: TabKind
}

export type SignalBar = {
  label: string
  value: number
  tone?: 'green' | 'orange' | 'purple' | 'red' | 'zinc'
}

export type CompetitorRow = {
  name: string
  fundingStage: string
  investors: string[]
  notes?: string
}

/** Agent-emitted chart specs — UI renders known types; unknown shapes fall back to "raw". */
export type ChartSpec =
  | { type: 'none' }
  | {
      type: 'line'
      title?: string
      xLabel?: string
      yLabel?: string
      series: { name: string; color?: string; points: { x: string; y: number }[] }[]
    }
  | {
      type: 'bar'
      title?: string
      categories: string[]
      series: { name: string; color?: string; values: number[] }[]
    }
  | {
      type: 'radar'
      title?: string
      axes: string[]
      series: { name: string; color?: string; values: number[] }[]
    }
  | {
      type: 'table'
      title?: string
      columns: string[]
      rows: (string | number | boolean | null)[][]
    }
  | {
      type: 'scatter'
      title?: string
      series: { name: string; color?: string; points: { x: number; y: number; label?: string }[] }[]
    }
  | {
      type: 'pie'
      title?: string
      slices: { name: string; value: number; color?: string }[]
    }
  | {
      type: 'raw'
      title?: string
      note?: string
      payload: Record<string, unknown>
    }

export type ResearchLensOutput = {
  id: string
  label: string
  kind: TabKind
  status: 'complete' | 'error'
  statusDot: 'green' | 'orange' | 'red'
  summary: string
  signals: SignalBar[]
  chart: ChartSpec | null
  competitors: CompetitorRow[]
  errorMessage?: string
}

export type ExecutorResearchBundle = {
  tabs: ResearchLensOutput[]
}
