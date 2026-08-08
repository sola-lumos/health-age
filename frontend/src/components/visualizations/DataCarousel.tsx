import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import {
  fetchPopulationTrends,
  type PopulationTrends,
} from '../../services/api'
import { messages } from '../../content/en'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

const SLIDES = ['trend', 'ethnicity'] as const
type SlideId = (typeof SLIDES)[number]
const INTERVAL_MS = 6000

const barPalette = [
  '#FF8A65', // 珊瑚橙
  '#FFB74D', // 琥珀
  '#E57373', // 暖红
  '#4DD0E1', // 青蓝
  '#BA68C8', // 淡紫
  '#81C784', // 草绿
  '#F06292', // 粉红
  '#FFD54F', // 金黄
]
const femaleColor = '#E91E63'
const maleColor = '#42A5F5'
const inkColor = 'rgba(30, 46, 33, 0.55)'
const gridColor = 'rgba(30, 46, 33, 0.08)'

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: {
      ticks: { color: inkColor, font: { size: 10 } },
      grid: { color: gridColor },
    },
    y: {
      ticks: { color: inkColor, font: { size: 10 } },
      grid: { color: gridColor },
    },
  },
}

function TrendChart({ data }: { data: PopulationTrends['trend'] }) {
  const labels = data.female.map((p) => p.year.toString())
  return (
    <Line
      data={{
        labels,
        datasets: [
          {
            label: 'Female',
            data: data.female.map((p) => (p.rate === 0 ? null : p.rate)),
            borderColor: femaleColor,
            backgroundColor: `${femaleColor}18`,
            fill: true,
            tension: 0.4,
            pointRadius: 1,
            pointHoverRadius: 5,
            borderWidth: 2,
          },
          {
            label: 'Male',
            data: data.male.map((p) => (p.rate === 0 ? null : p.rate)),
            borderColor: maleColor,
            backgroundColor: `${maleColor}18`,
            fill: true,
            tension: 0.4,
            pointRadius: 1,
            pointHoverRadius: 5,
            borderWidth: 2,
          },
        ],
      }}
      options={chartOptions}
    />
  )
}

function EthnicityChart({
  data,
}: {
  data: Record<string, number>
}) {
  const entries = Object.entries(data)
    .map(([key, val]) => ({
      key: key === 'overall' ? 'National' : key.replace('_', ' '),
      val,
    }))
    .filter((e) => e.val > 0)
  return (
    <Bar
      data={{
        labels: entries.map((e) => e.key),
        datasets: [
          {
            data: entries.map((e) => e.val),
            backgroundColor: entries.map((_, i) =>
              barPalette[i % barPalette.length],
            ),
            borderRadius: 4,
            barPercentage: 0.7,
          },
        ],
      }}
      options={{
        ...chartOptions,
        indexAxis: 'y' as const,
        scales: {
          x: {
            ticks: { color: inkColor, font: { size: 10 } },
            grid: { color: gridColor },
          },
          y: {
            ticks: { color: 'rgba(30, 46, 33, 0.75)', font: { size: 11 } },
            grid: { display: false },
          },
        },
      }}
    />
  )
}

function StatsSlide({ data }: { data: PopulationTrends['stats'] }) {
  return (
    <div className="carousel-stats">
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-value">{data.female2024?.rate ?? '—'}</span>
          <span className="stat-label">Female 2024</span>
          <span className="stat-unit">per 1,000</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">{data.male2024?.rate ?? '—'}</span>
          <span className="stat-label">Male 2024</span>
          <span className="stat-unit">per 1,000</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">2000–2024</span>
          <span className="stat-label">Time span</span>
          <span className="stat-unit">25 years</span>
        </div>
      </div>
      <p className="stat-source">
        {data.dataSource} · {data.licence}
      </p>
    </div>
  )
}

export function DataCarousel() {
  const [trends, setTrends] = useState<PopulationTrends | null>(null)
  const [active, setActive] = useState<SlideId>('trend')
  const [visible, setVisible] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    fetchPopulationTrends()
      .then((data) => {
        if (mountedRef.current) setTrends(data)
      })
      .catch(() => {})
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    const el = document.querySelector('.carousel-container')
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true)
        else setVisible(false)
      },
      { threshold: 0.3 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const advance = useCallback(() => {
    setActive((prev) => {
      const idx = SLIDES.indexOf(prev)
      return SLIDES[(idx + 1) % SLIDES.length]
    })
  }, [])

  useEffect(() => {
    if (!visible) return
    timerRef.current = setInterval(advance, INTERVAL_MS)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [visible, advance])

  const goTo = (slide: SlideId) => {
    setActive(slide)
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(advance, INTERVAL_MS)
  }

  if (!trends) return null

  return (
    <div className="carousel-container">
      <div className="carousel-header">
        <span className="carousel-pill">
          {messages.welcome.eyebrow}
        </span>
      </div>

      <div className="carousel-panels">
        <div
          className={`carousel-panel ${active === 'trend' ? 'active' : ''}`}
        >
          <div className="carousel-panel-inner">
            <p className="carousel-slide-label">
              Malaysia Crude Death Rate · 2000–2024
            </p>
            <div className="carousel-chart">
              <TrendChart data={trends.trend} />
            </div>
            <div className="carousel-legend">
              <span className="legend-dot female" /> Female
              <span className="legend-dot male" /> Male
            </div>
          </div>
        </div>

        <div
          className={`carousel-panel ${active === 'ethnicity' ? 'active' : ''}`}
        >
          <div className="carousel-panel-inner">
            <p className="carousel-slide-label">
              Crude Death Rate by Ethnicity · 2024
            </p>
            <div className="carousel-chart">
              <EthnicityChart data={trends.ethnicity2024} />
            </div>
          </div>
        </div>
      </div>

      <div className="carousel-dots">
        {SLIDES.map((slide) => (
          <button
            key={slide}
            className={`carousel-dot ${active === slide ? 'active' : ''}`}
            onClick={() => goTo(slide)}
            aria-label={`Go to slide ${SLIDES.indexOf(slide) + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
