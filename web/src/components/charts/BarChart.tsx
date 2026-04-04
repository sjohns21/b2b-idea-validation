'use client'

import { useEffect, useRef } from 'react'
import { Chart, CategoryScale, LinearScale, BarController, BarElement, Tooltip } from 'chart.js'
import type { EconomicsBar, PlatformSignal, CustomerChannel } from '@/lib/types'

Chart.register(CategoryScale, LinearScale, BarController, BarElement, Tooltip)

const TEAL = ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4', '#ccfbf1']
const PURPLE = ['#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe']

type Props =
  | { mode: 'economics'; data: EconomicsBar[] }
  | { mode: 'community'; data: PlatformSignal[]; colorRamp: 'teal' | 'purple' }
  | { mode: 'customers'; data: CustomerChannel[]; colorRamp: 'teal' | 'purple' }

export default function BarChart(props: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chartRef = useRef<any>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const grid = isDark ? '#27272a' : '#e4e4e7'
    const tick = isDark ? '#a1a1aa' : '#52525b'

    if (props.mode === 'economics') {
      const { data } = props
      chartRef.current = new Chart(canvasRef.current, {
        type: 'bar',
        data: {
          labels: data.map((d) => d.label),
          datasets: [{
            data: data.map((d) => d.value),
            backgroundColor: data.map((d) =>
              d.type === 'cost' ? 'rgba(239,68,68,0.65)' : d.type === 'profit' ? 'rgba(34,197,94,0.75)' : 'rgba(34,197,94,0.5)'
            ),
            borderColor: data.map((d) => d.type === 'cost' ? '#ef4444' : '#22c55e'),
            borderWidth: 1,
            borderRadius: 3,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: tick, font: { size: 11 } } },
            y: { grid: { display: false }, ticks: { color: tick, font: { size: 11 } } },
          },
        },
      })
    } else {
      const ramp = ('colorRamp' in props && props.colorRamp === 'purple') ? PURPLE : TEAL
      const labels = props.mode === 'community'
        ? props.data.map((d) => d.platform)
        : props.data.map((d) => d.name)
      const values = props.mode === 'community'
        ? props.data.map((d) => d.strength)
        : props.data.map((d) => d.score)

      chartRef.current = new Chart(canvasRef.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            data: values,
            backgroundColor: labels.map((_, i) => ramp[i % ramp.length]),
            borderRadius: 3,
          }],
        },
        options: {
          indexAxis: 'y' as const,
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { min: 0, max: 100, grid: { display: false }, ticks: { color: tick, font: { size: 11 } } },
            y: { grid: { display: false }, ticks: { color: tick, font: { size: 11 } } },
          },
        },
      })
    }

    return () => { if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null } }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(props)])

  const h = props.mode === 'economics'
    ? '200px'
    : `${Math.max(props.data.length * 46, 120)}px`

  return (
    <div style={{ position: 'relative', height: h }}>
      <canvas ref={canvasRef} />
    </div>
  )
}
