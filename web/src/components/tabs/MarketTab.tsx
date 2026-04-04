import type { MarketTrack } from '@/lib/types'
import LineChart from '@/components/charts/LineChart'
import Signals from '@/components/ui/Signals'

export default function MarketTab({ data }: { data: MarketTrack }) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-zinc-300 leading-relaxed">{data.summary}</p>
      <Signals signals={data.signals} />
      <div className="pt-2">
        <LineChart data={data.chartData} />
      </div>
    </div>
  )
}
