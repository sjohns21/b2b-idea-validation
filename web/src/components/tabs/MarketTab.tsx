import type { MarketTrack } from '@/lib/types'
import LineChart from '@/components/charts/LineChart'
import Signals from '@/components/ui/Signals'
import CitedText from '@/components/ui/CitedText'

export default function MarketTab({ data }: { data: MarketTrack }) {
  return (
    <div className="space-y-5">
      <CitedText text={data.summary} sources={data.sources ?? []} />
      <Signals signals={data.signals} />
      <div className="pt-2">
        <LineChart data={data.chartData} />
      </div>
    </div>
  )
}
