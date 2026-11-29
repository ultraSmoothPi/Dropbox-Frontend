"use client"

import { useEffect, useRef, useState } from "react"

export type DayBucket = { date: Date; delivered: number; rejected: number }

const HEIGHT = 220
const MARGIN = { top: 10, right: 4, bottom: 26, left: 26 }
const RADIUS = 4

const dayLabel = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" })
const weekdayLabel = new Intl.DateTimeFormat(undefined, { weekday: "short" })

// Rounded top corners only, so the bar stays anchored to the baseline.
function barPath(x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, height, width / 2)
  if (r <= 0) return `M${x},${y + height}V${y}H${x + width}V${y + height}Z`
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`
}

export function DeliveriesChart({ data }: { data: DayBucket[] }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(600)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const node = wrapRef.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(280, entry.contentRect.width)))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const innerWidth = width - MARGIN.left - MARGIN.right
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const maxValue = Math.max(2, ...data.map((d) => d.delivered + d.rejected))
  const top = Math.ceil(maxValue / 2) * 2
  const step = top <= 6 ? 2 : Math.ceil(top / 3)
  const ticks: number[] = []
  for (let v = 0; v <= top; v += step) ticks.push(v)
  const y = (v: number) => MARGIN.top + innerHeight - (v / top) * innerHeight
  const band = innerWidth / Math.max(1, data.length)
  const barWidth = Math.min(28, band * 0.56)
  const short = data.length <= 7
  const hovered = hover === null ? null : data[hover]

  const summary = data
    .map((d) => `${dayLabel.format(d.date)}: ${d.delivered} delivered, ${d.rejected} rejected`)
    .join("; ")

  return (
    <div ref={wrapRef} className="relative">
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        className="block h-[220px] w-full"
        role="img"
        aria-label={`Daily deliveries. ${summary}`}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((v) => (
          <g key={v}>
            <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(v)} y2={y(v)} className="stroke-muted" strokeWidth={1} />
            <text x={MARGIN.left - 8} y={y(v) + 4} textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">{v}</text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = MARGIN.left + band * i + band / 2
          const x = cx - barWidth / 2
          const yDelivered = y(d.delivered)
          const yTotal = y(d.delivered + d.rejected)
          // 2px surface gap between stacked segments
          const rejectedHeight = Math.max(0, yDelivered - yTotal - (d.delivered ? 2 : 0))
          const showLabel = short || i % 2 === (data.length - 1) % 2
          return (
            <g key={d.date.toISOString()}>
              {hover === i && <rect x={MARGIN.left + band * i} y={MARGIN.top} width={band} height={innerHeight} className="fill-accent" opacity={0.6} />}
              {d.delivered > 0 && (
                <path d={barPath(x, yDelivered, barWidth, y(0) - yDelivered, d.rejected ? 0 : RADIUS)} className="fill-chart-delivered" />
              )}
              {d.rejected > 0 && rejectedHeight > 0 && (
                <path d={barPath(x, yTotal, barWidth, rejectedHeight, RADIUS)} className="fill-chart-rejected" />
              )}
              {showLabel && (
                <text x={cx} y={HEIGHT - 8} textAnchor="middle" className="fill-muted-foreground text-[11px] tabular-nums">
                  {short ? weekdayLabel.format(d.date) : d.date.getDate()}
                </text>
              )}
              <rect
                x={MARGIN.left + band * i}
                y={MARGIN.top}
                width={band}
                height={innerHeight}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onClick={() => setHover(i)}
              />
            </g>
          )
        })}
      </svg>
      {hovered && hover !== null && (
        <div
          className="pointer-events-none absolute min-w-36 -translate-x-1/2 -translate-y-[calc(100%+10px)] rounded-md border bg-popover px-2.5 py-2 text-xs shadow-lg"
          style={{
            left: Math.min(Math.max(MARGIN.left + band * hover + band / 2, 75), width - 75),
            top: y(hovered.delivered + hovered.rejected),
          }}
        >
          <p className="mb-1 font-semibold">{weekdayLabel.format(hovered.date)} {dayLabel.format(hovered.date)}</p>
          <p className="flex justify-between gap-3 text-muted-foreground">
            <span className="flex items-center gap-1.5"><i className="size-2 rounded-sm bg-chart-delivered" />Delivered</span>
            <span className="tabular-nums text-foreground">{hovered.delivered}</span>
          </p>
          <p className="flex justify-between gap-3 text-muted-foreground">
            <span className="flex items-center gap-1.5"><i className="size-2 rounded-sm bg-chart-rejected" />Rejected</span>
            <span className="tabular-nums text-foreground">{hovered.rejected}</span>
          </p>
        </div>
      )}
    </div>
  )
}
