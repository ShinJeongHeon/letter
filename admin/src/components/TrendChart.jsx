import { useMemo, useState } from 'react'

const DAYS = 14
const W = 640
const H = 190
const PAD = { top: 16, right: 8, bottom: 24, left: 32 }

function niceMax(m) {
  if (m <= 4) return 4
  const pow = Math.pow(10, Math.floor(Math.log10(m)))
  for (const k of [1, 2, 4, 6, 10]) {
    if (m <= k * pow) return k * pow
  }
  return 10 * pow
}

function barPath(x, y, w, h) {
  if (h <= 0) return ''
  const r = Math.min(4, w / 2, h)
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`
}

export default function TrendChart({ rows }) {
  const [hover, setHover] = useState(null)

  const data = useMemo(() => {
    const now = new Date()
    const days = []
    for (let i = DAYS - 1; i >= 0; i--) {
      days.push({ date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), count: 0 })
    }
    const start = days[0].date.getTime()
    for (const r of rows) {
      const t = new Date(r.created_at)
      const dayStart = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()
      const idx = Math.round((dayStart - start) / 86400000)
      if (idx >= 0 && idx < DAYS) days[idx].count++
    }
    return days
  }, [rows])

  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const yMax = niceMax(Math.max(...data.map(d => d.count)))
  const ticks = yMax % 2 === 0 ? [0, yMax / 2, yMax] : [0, yMax]
  const slot = innerW / DAYS
  const barW = Math.min(28, slot - 6)
  const yOf = v => PAD.top + innerH * (1 - v / yMax)

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="최근 14일 일별 사전 등록 신청 수"
        onMouseLeave={() => setHover(null)}
      >
        {/* 그리드 + y 눈금 */}
        {ticks.map(t => (
          <g key={t}>
            <line
              x1={PAD.left} x2={W - PAD.right} y1={yOf(t)} y2={yOf(t)}
              stroke={t === 0 ? '#c3c2b7' : '#e1e0d9'} strokeWidth="1"
            />
            <text x={PAD.left - 6} y={yOf(t) + 3.5} textAnchor="end" fontSize="11" fill="#898781">
              {t}
            </text>
          </g>
        ))}

        {/* 막대 */}
        {data.map((d, i) => {
          const x = PAD.left + i * slot + (slot - barW) / 2
          const h = (d.count / yMax) * innerH
          return (
            <path
              key={i}
              d={barPath(x, yOf(d.count), barW, h)}
              fill={hover === i ? '#1c5cab' : '#2a78d6'}
            />
          )
        })}

        {/* x 라벨 (3일 간격) */}
        {data.map((d, i) =>
          (DAYS - 1 - i) % 3 === 0 ? (
            <text
              key={i}
              x={PAD.left + i * slot + slot / 2}
              y={H - 7}
              textAnchor="middle"
              fontSize="11"
              fill="#898781"
            >
              {d.date.getMonth() + 1}/{d.date.getDate()}
            </text>
          ) : null,
        )}

        {/* 호버 히트 영역 (막대보다 넓게) */}
        {data.map((_, i) => (
          <rect
            key={i}
            x={PAD.left + i * slot} y={PAD.top}
            width={slot} height={innerH}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}
      </svg>

      {hover != null && (
        <div
          className="chart-tip"
          style={{ left: `${((PAD.left + hover * slot + slot / 2) / W) * 100}%` }}
        >
          {data[hover].date.getMonth() + 1}월 {data[hover].date.getDate()}일 · {data[hover].count}건
        </div>
      )}
    </div>
  )
}
