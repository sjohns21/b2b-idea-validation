'use client'

import { useEffect, useRef } from 'react'
import {
  Chart,
  RadialLinearScale,
  RadarController,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'

Chart.register(RadialLinearScale, RadarController, PointElement, LineElement, Filler, Tooltip, Legend)

interface Props {
  labels: string[]
  you: number[]
  incumbentAvg: number[]
}

export default function RadarChart({ labels, you, incumbentAvg }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chartRef = useRef<any>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }

    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const grid = isDark ? '#3f3f46' : '#d4d4d8'
    const tick = isDark ? '#a1a1aa' : '#52525b'

    chartRef.current = new Chart(canvasRef.current, {
      type: 'radar',
      data: {
        labels,
        datasets: [
          {
            label: 'You',
            data: you,
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20,184,166,0.15)',
            pointBackgroundColor: '#14b8a6',
            pointRadius: 3,
            borderWidth: 2,
          },
          {
            label: 'Incumbent avg.',
            data: incumbentAvg,
            borderColor: '#fb7185',
            backgroundColor: 'rgba(251,113,133,0.1)',
            pointBackgroundColor: '#fb7185',
            pointRadius: 3,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { stepSize: 25, color: tick, backdropColor: 'transparent', font: { size: 10 } },
            grid: { display: false },
            pointLabels: { color: tick, font: { size: 11 } },
            angleLines: { display: false },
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
  }, [JSON.stringify({ labels, you, incumbentAvg })])

  return (
    <div style={{ position: 'relative', height: '220px' }}>
      <canvas ref={canvasRef} />
    </div>
  )
}
