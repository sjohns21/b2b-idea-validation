import type { CommunityTrack } from '@/lib/types'
import BarChart from '@/components/charts/BarChart'
import Signals from '@/components/ui/Signals'
import CitedText from '@/components/ui/CitedText'

export default function CommunityTab({ data }: { data: CommunityTrack }) {
  return (
    <div className="space-y-5">
      <CitedText text={data.summary} sources={data.sources ?? []} />
      <Signals signals={data.signals} />
      <div className="pt-2 space-y-3">
        <BarChart mode="community" data={data.platforms} colorRamp="teal" />
        <div className="space-y-2">
          {data.platforms.map((p) => (
            <div key={p.platform} className="flex items-start gap-2">
              <span className="text-xs text-zinc-500 w-36 shrink-0 pt-0.5">{p.platform}</span>
              <p className="text-xs text-zinc-400">{p.note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
