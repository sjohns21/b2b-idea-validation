import type { CustomersTrack } from '@/lib/types'
import BarChart from '@/components/charts/BarChart'
import Signals from '@/components/ui/Signals'
import CitedText from '@/components/ui/CitedText'

export default function CustomersTab({ data }: { data: CustomersTrack }) {
  return (
    <div className="space-y-5">
      <CitedText text={data.summary} sources={data.sources ?? []} />
      <Signals signals={data.signals} />
      <div className="pt-2 space-y-3">
        <BarChart mode="customers" data={data.channels} colorRamp="purple" />
        <div className="space-y-2">
          {data.channels.map((ch) => (
            <div key={ch.name} className="flex items-start gap-2">
              <span className="text-xs text-zinc-500 w-44 shrink-0 pt-0.5">{ch.name}</span>
              <p className="text-xs text-zinc-400">{ch.tactic}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
