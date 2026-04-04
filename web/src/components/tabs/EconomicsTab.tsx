import type { EconomicsTrack } from '@/lib/types'
import BarChart from '@/components/charts/BarChart'
import Signals from '@/components/ui/Signals'

export default function EconomicsTab({ data }: { data: EconomicsTrack }) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-zinc-300 leading-relaxed">{data.summary}</p>
      <Signals signals={data.signals} />
      <div className="pt-2">
        <BarChart mode="economics" data={data.chartData} />
      </div>
    </div>
  )
}
