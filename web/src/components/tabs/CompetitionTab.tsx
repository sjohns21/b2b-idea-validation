import type { CompetitionTrack } from '@/lib/types'
import RadarChart from '@/components/charts/RadarChart'
import Signals from '@/components/ui/Signals'
import CitedText from '@/components/ui/CitedText'

const THREAT_STYLE = {
  high: 'bg-red-500/20 text-red-400 border border-red-500/30',
  med:  'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  low:  'bg-green-500/20 text-green-400 border border-green-500/30',
}

const RADAR_LABELS = ['Market presence', 'Pricing power', 'Product breadth', 'Distribution', 'Brand strength']

export default function CompetitionTab({ data }: { data: CompetitionTrack }) {
  const incumbentAvg = data.competitors[0]?.radarValues.map((_, i) =>
    Math.round(data.competitors.reduce((sum, c) => sum + c.radarValues[i], 0) / data.competitors.length)
  ) ?? [0, 0, 0, 0, 0]

  return (
    <div className="space-y-5">
      <CitedText text={data.summary} sources={data.sources ?? []} />
      <Signals signals={data.signals} />

      {/* Competitor table */}
      <div className="pt-2 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-zinc-500 border-b border-zinc-800">
              <th className="text-left py-2 pr-3 font-medium">Competitor</th>
              <th className="text-left py-2 pr-3 font-medium w-28">Share</th>
              <th className="text-left py-2 pr-3 font-medium">Min order</th>
              <th className="text-left py-2 pr-3 font-medium">Eco</th>
              <th className="text-left py-2 pr-3 font-medium">Local</th>
              <th className="text-left py-2 font-medium">Threat</th>
            </tr>
          </thead>
          <tbody>
            {data.competitors.map((c) => (
              <tr
                key={c.name}
                className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors group"
                title={c.analystNote}
              >
                <td className="py-2.5 pr-3 font-medium text-white">{c.name}</td>
                <td className="py-2.5 pr-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-zinc-700 rounded-full overflow-hidden">
                      <div style={{ width: `${c.marketShare}%`, background: '#8b5cf6' }} className="h-full rounded-full" />
                    </div>
                    <span className="text-zinc-400">{c.marketShare}%</span>
                  </div>
                </td>
                <td className="py-2.5 pr-3 text-zinc-300">{c.minOrder}</td>
                <td className="py-2.5 pr-3">{c.eco ? '🌿' : '—'}</td>
                <td className="py-2.5 pr-3">{c.local ? '📍' : '—'}</td>
                <td className="py-2.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${THREAT_STYLE[c.threat]}`}>
                    {c.threat}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-zinc-600 mt-1.5 italic">Hover rows to see analyst notes.</p>
      </div>

      {/* Radar */}
      <RadarChart
        labels={RADAR_LABELS}
        you={data.yourRadar}
        incumbentAvg={incumbentAvg}
      />
    </div>
  )
}
