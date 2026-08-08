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
import { SourceReferences } from '../SourceReferences'
import { Button } from '../ui'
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

export function DataCarousel() {
  const [trends, setTrends] = useState<PopulationTrends | null>(null)
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  )
  const [active, setActive] = useState<SlideId>('trend')
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const mountedRef = useRef(true)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const loadTrends = useCallback(() => {
    setLoadStatus('loading')
    fetchPopulationTrends()
      .then((data) => {
        if (!mountedRef.current) return
        setTrends(data)
        setLoadStatus('ready')
      })
      .catch(() => {
        if (!mountedRef.current) return
        setTrends(null)
        setLoadStatus('error')
      })
  }, [])

  useEffect(() => {
    mountedRef.current = true
    loadTrends()
    return () => {
      mountedRef.current = false
    }
  }, [loadTrends])

  useEffect(() => {
    const el = containerRef.current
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
  }, [trends])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(media.matches)
    updatePreference()
    media.addEventListener('change', updatePreference)
    return () => media.removeEventListener('change', updatePreference)
  }, [])

  const advance = useCallback(() => {
    setActive((prev) => {
      const idx = SLIDES.indexOf(prev)
      return SLIDES[(idx + 1) % SLIDES.length]
    })
  }, [])

  useEffect(() => {
    if (!visible || reducedMotion) return
    const timer = setInterval(advance, INTERVAL_MS)
    return () => clearInterval(timer)
  }, [visible, reducedMotion, active, advance])

  const goTo = (slide: SlideId) => {
    setActive(slide)
  }

  if (loadStatus === 'loading') {
    return (
      <div className="carousel-container">
        <p role="status">{messages.welcome.populationChartsLoading}</p>
      </div>
    )
  }

  if (loadStatus === 'error' || !trends) {
    return (
      <div className="carousel-container">
        <div className="notice notice-warning" role="alert">
          <p>{messages.welcome.populationChartsUnavailable}</p>
          <Button variant="secondary" type="button" onClick={loadTrends}>
            {messages.welcome.populationChartsRetry}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="carousel-container" ref={containerRef}>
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
              Malaysia Crude Death Rate · {trends.trendStartYear}–{trends.trendEndYear}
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
              Crude Death Rate by Ethnicity · {trends.ethnicityYear}
            </p>
            <div className="carousel-chart">
              <EthnicityChart data={trends.ethnicityRates} />
            </div>
          </div>
        </div>
      </div>

      <SourceReferences
        sourceIds={[trends.source.id]}
        sources={[trends.source]}
      />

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
