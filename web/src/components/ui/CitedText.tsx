'use client'

import { useState } from 'react'
import type { CitationSource } from '@/lib/types'

interface Part {
  type: 'text' | 'cite'
  content: string
  indices: number[]   // 1-based, into sources array
}

function parse(text: string): Part[] {
  const parts: Part[] = []
  // Match <cite index="..."> — handles both "N" and Anthropic's "N-M" / "N-M,N-M" formats
  const re = /<cite\s+index="([^"]+)">/gi
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) {
      const seg = text.slice(last, m.index).replace(/<\/cite>/gi, '')
      if (seg) parts.push({ type: 'text', content: seg, indices: [] })
    }
    const indices = m[1].split(',').map((s) => {
      const seg = s.trim().split('-')
      return parseInt(seg[seg.length - 1], 10)
    }).filter((n) => !isNaN(n))
    parts.push({ type: 'cite', content: m[0], indices })
    last = m.index + m[0].length
  }
  // Skip any matching </cite> closing tags
  const rest = text.slice(last).replace(/<\/cite>/gi, '')
  if (rest) parts.push({ type: 'text', content: rest, indices: [] })
  return parts
}

function CitationMark({ index, source }: { index: number; source: CitationSource | undefined }) {
  const [open, setOpen] = useState(false)
  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <sup className="text-violet-400 cursor-pointer text-[10px] font-semibold hover:text-violet-300 transition-colors">
        [{index}]
      </sup>
      {open && source && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-72 bg-zinc-800 border border-zinc-700 rounded-xl p-3 text-xs shadow-2xl pointer-events-none">
          <p className="font-semibold text-white leading-snug mb-1">{source.title}</p>
          {source.snippet && <p className="text-zinc-400 leading-relaxed mb-2">{source.snippet}</p>}
          <p className="text-violet-400 truncate">{source.url}</p>
        </div>
      )}
      {open && !source && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-40 bg-zinc-800 border border-zinc-700 rounded-xl p-2 text-xs text-zinc-400 shadow-xl pointer-events-none">
          Source {index}
        </div>
      )}
    </span>
  )
}

interface Props {
  text: string
  sources: CitationSource[]
  className?: string
}

export default function CitedText({ text, sources, className = 'text-sm text-zinc-300 leading-relaxed' }: Props) {
  const parts = parse(text)
  // Track citation number per unique index group for display
  const seenIndices: number[] = []

  return (
    <p className={className}>
      {parts.map((part, i) => {
        if (part.type === 'text') return <span key={i}>{part.content}</span>
        return part.indices.map((idx, j) => {
          if (!seenIndices.includes(idx)) seenIndices.push(idx)
          const displayNum = seenIndices.indexOf(idx) + 1
          return (
            <CitationMark
              key={`${i}-${j}`}
              index={displayNum}
              source={sources[idx - 1]}
            />
          )
        })
      })}
    </p>
  )
}
