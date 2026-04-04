import type { EconomicsTrack } from '@/lib/types'
import BarChart from '@/components/charts/BarChart'
import Signals from '@/components/ui/Signals'
import CitedText from '@/components/ui/CitedText'

export default function EconomicsTab({ data }: { data: EconomicsTrack }) {
  return (
    <div className="space-y-5">
      <CitedText text={data.summary} sources={data.sources ?? []} />
      <Signals signals={data.signals} />
      <div className="pt-2">
        <BarChart mode="economics" data={data.chartData} />
      </div>
    </div>
  )
}
