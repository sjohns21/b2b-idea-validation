'use client'

import { useState } from 'react'
import type { ExecutorOutput, TrackName, TrackStatus } from '@/lib/types'
import MarketTab from '@/components/tabs/MarketTab'
import EconomicsTab from '@/components/tabs/EconomicsTab'
import RulesTab from '@/components/tabs/RulesTab'
import CompetitionTab from '@/components/tabs/CompetitionTab'
import DistributionTab from '@/components/tabs/DistributionTab'
import CommunityTab from '@/components/tabs/CommunityTab'
import CustomersTab from '@/components/tabs/CustomersTab'

const TRACKS: { key: TrackName; label: string }[] = [
  { key: 'market',       label: 'Market' },
  { key: 'economics',    label: 'Economics' },
  { key: 'rules',        label: 'Rules' },
  { key: 'competition',  label: 'Competition' },
  { key: 'distribution', label: 'Distribution' },
  { key: 'community',    label: 'Community' },
  { key: 'customers',    label: 'Customers' },
]

function Dot({ status }: { status: TrackStatus }) {
  if (status === 'done')    return <span className="w-2 h-2 rounded-full bg-green-400 shrink-0" />
  if (status === 'loading') return <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 animate-pulse" />
  if (status === 'error')   return <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
  return <span className="w-2 h-2 rounded-full bg-zinc-600 shrink-0" />
}

interface Props {
  output: ExecutorOutput
  statuses: Record<TrackName, TrackStatus>
}

export default function ExecutorCard({ output, statuses }: Props) {
  const firstDone = TRACKS.find((t) => statuses[t.key] === 'done')?.key ?? 'market'
  const [activeTab, setActiveTab] = useState<TrackName>(firstDone)

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      <div className="px-6 pt-5 pb-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Stage 2 — Executor</h2>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>{Object.values(statuses).filter((s) => s === 'done').length}/7</span>
            <span>tracks</span>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 overflow-x-auto pb-0 -mx-1 px-1">
          {TRACKS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => statuses[key] === 'done' && setActiveTab(key)}
              disabled={statuses[key] !== 'done'}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-t-lg whitespace-nowrap transition-colors
                ${activeTab === key
                  ? 'bg-zinc-800 text-white border-t border-x border-zinc-700'
                  : statuses[key] === 'done'
                    ? 'text-zinc-400 hover:text-zinc-200'
                    : 'text-zinc-600 cursor-not-allowed'
                }`}
            >
              <Dot status={statuses[key]} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab panel */}
      <div className="p-6 bg-zinc-800/20 min-h-48">
        {statuses[activeTab] === 'loading' && (
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            Researching…
          </div>
        )}
        {statuses[activeTab] === 'error' && (
          <p className="text-sm text-red-400">Could not retrieve data for this track.</p>
        )}
        {statuses[activeTab] === 'done' && (
          <>
            {activeTab === 'market'       && output.market       && <MarketTab       data={output.market} />}
            {activeTab === 'economics'    && output.economics    && <EconomicsTab    data={output.economics} />}
            {activeTab === 'rules'        && output.rules        && <RulesTab        data={output.rules} />}
            {activeTab === 'competition'  && output.competition  && <CompetitionTab  data={output.competition} />}
            {activeTab === 'distribution' && output.distribution && <DistributionTab data={output.distribution} />}
            {activeTab === 'community'    && output.community    && <CommunityTab    data={output.community} />}
            {activeTab === 'customers'    && output.customers    && <CustomersTab    data={output.customers} />}
          </>
        )}
      </div>
    </div>
  )
}
