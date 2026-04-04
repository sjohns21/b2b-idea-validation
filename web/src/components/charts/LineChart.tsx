'use client'

import { useEffect, useRef } from 'react'
import {
  Chart,
  CategoryScale,
  LinearScale,
  LineController,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'
import type { MarketDataPoint } from '@/lib/types'

Chart.register(CategoryScale, LinearScale, LineController, PointElement, LineElement, Filler, Tooltip, Legend)

interface Props {
  data: MarketDataPoint[]
  compact?: boolean
}

export default function LineChart({ data, compact = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chartRef = useRef<any>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const grid = isDark ? '#27272a' : '#e4e4e7'
    const tick = isDark ? '#a1a1aa' : '#52525b'

    chartRef.current = new Chart(canvasRef.current, {
      type: 'line',
      data: {
        labels: data.map((d) => d.year),
        datasets: [
          {
            label: 'Total Market ($M)',
            data: data.map((d) => d.totalMarket),
            borderColor: '#6b7280',
            backgroundColor: 'rgba(107,114,128,0.08)',
            tension: 0.35,
            yAxisID: 'y',
            pointRadius: 3,
          },
          {
            label: 'Your Revenue ($k)',
            data: data.map((d) => d.yourRevenue),
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20,184,166,0.12)',
            tension: 0.35,
            fill: true,
            yAxisID: 'y1',
            pointRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { grid: { display: false }, ticks: { color: tick, font: { size: 11 } } },
          y: {
            type: 'linear',
            position: 'left',
            grid: { display: false },
            ticks: {
              color: tick,
              font: { size: 11 },
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              callback: (v: any) => `$${v}M`,
            },
          },
          y1: {
            type: 'linear',
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: {
              color: '#14b8a6',
              font: { size: 11 },
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              callback: (v: any) => `$${v}k`,
            },
          },
        },
        plugins: {
          legend: {
            position: 'top',
            labels: { color: tick, boxWidth: 10, font: { size: 11 } },
          },
        },
      },
    })

    return () => { if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null } }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(data)])

  return (
    <div style={{ position: 'relative', height: compact ? '160px' : '220px' }}>
      <canvas ref={canvasRef} />
    </div>
  )
}
