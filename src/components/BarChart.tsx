import { useRef, useState, type ReactNode } from 'react'
import { useApp } from '../store'
import { cx, type Tone } from './ui'

export interface Bar {
  key: string
  label: string
  /** Longer name for the readout (e.g. "Thu 16 Oct" for a bar labelled "16"). */
  title?: string
  value: number
  /** The current, still-running month — drawn with a dashed outline. */
  current?: boolean
  /** Flag an unusual reading (e.g. a possible leak) in amber. */
  alert?: boolean
}

const fill: Record<Tone, string> = {
  brand: 'bg-brand',
  sun: 'bg-sun',
  leaf: 'bg-leaf-fill',
  power: 'bg-power-fill',
  water: 'bg-water-fill',
  alert: 'bg-alert',
}

/**
 * Bar chart in HTML so labels stay crisp at any width. Bars are a radio group: hover, tap or use
 * the arrow keys to read any bar in the panel above, compared against the target line.
 */
export function BarChart({
  bars,
  target,
  targetLabel,
  tone,
  format,
  caption,
  detail,
  labelStep,
}: {
  bars: Bar[]
  target?: number
  targetLabel: string
  tone: Tone
  format: (v: number) => string
  caption: string
  /** Extra line in the readout for the active bar, e.g. the estimated bill. */
  detail?: (bar: Bar) => ReactNode
  /** Label every Nth bar (counting back from the last). Defaults to every bar, every third on phones. */
  labelStep?: number
}) {
  const { t } = useApp()
  const [selected, setSelected] = useState(bars.length - 1)
  const [hover, setHover] = useState<number>()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const max = Math.max(...bars.map((b) => b.value), target ?? 0) * 1.12 || 1
  const targetPct = target ? (target / max) * 100 : undefined
  const active = Math.min(hover ?? selected, bars.length - 1)
  const a = bars[active]
  const diff = target !== undefined && a ? a.value - target : undefined
  // Within 1% of the target reads as "on target" rather than "0 L over".
  const level = diff === undefined ? undefined : Math.abs(diff) <= (target ?? 0) * 0.01 ? 'on' : diff < 0 ? 'under' : 'over'
  // Many bars (a month of days) need tighter gaps so each bar keeps some width.
  const gap = bars.length > 14 ? '1.2%' : '3%'

  const move = (i: number) => {
    const n = Math.max(0, Math.min(bars.length - 1, i))
    setSelected(n)
    refs.current[n]?.focus()
  }

  const showLabel = (i: number) => {
    const back = bars.length - 1 - i
    return labelStep ? back % labelStep === 0 : true
  }

  return (
    <figure className="m-0">
      {a && (
        <div className="mb-6 flex min-h-12 flex-wrap items-baseline gap-x-4 gap-y-1">
          <p className="font-semibold">{a.title ?? a.label}</p>
          <p className="font-display text-2xl font-semibold leading-none num">{format(a.value)}</p>
          {diff !== undefined && (
            <p className={cx('text-sm font-semibold num', a.alert || level === 'over' ? 'text-alert' : 'text-leaf')}>
              {level === 'on' ? t('common.onTrack') : level === 'under' ? t('chart.under', { v: format(-diff) }) : t('chart.over', { v: format(diff) })}
            </p>
          )}
          {detail && <p className="text-sm text-muted num">{detail(a)}</p>}
        </div>
      )}

      <div className="relative h-44">
        {targetPct !== undefined && (
          <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-leaf" style={{ bottom: `${targetPct}%` }} />
        )}
        <div role="radiogroup" aria-label={caption} className="flex h-full items-end" style={{ gap }} onPointerLeave={() => setHover(undefined)}>
          {bars.map((b, i) => (
            <button
              key={b.key}
              ref={(el) => {
                refs.current[i] = el
              }}
              role="radio"
              aria-checked={i === selected}
              aria-label={`${b.title ?? b.label}: ${format(b.value)}`}
              tabIndex={i === selected ? 0 : -1}
              onClick={() => setSelected(i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i)}
              onKeyDown={(e) => {
                const step = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : 0
                if (step) {
                  e.preventDefault()
                  move(i + step)
                } else if (e.key === 'Home' || e.key === 'End') {
                  e.preventDefault()
                  move(e.key === 'Home' ? 0 : bars.length - 1)
                }
              }}
              className="group relative flex h-full min-w-0 flex-1 cursor-pointer items-end rounded-t-[6px] outline-offset-4"
            >
              {/* The reveal animation owns opacity, so the dimming lives on an inner element. */}
              <span className="reveal flex w-full items-end" style={{ height: `${(b.value / max) * 100}%`, ['--i' as string]: Math.min(i, 8) }}>
                <span
                  className={cx(
                    'h-full w-full rounded-t-[6px] transition-opacity duration-(--dur-micro) ease-out',
                    b.alert ? 'bg-alert' : fill[tone],
                    i === active || b.alert ? 'opacity-100' : 'opacity-45 group-hover:opacity-70',
                    b.current && 'outline-2 outline-offset-2 outline-dashed text-ink-2 outline-current',
                  )}
                />
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 flex text-xs text-muted" style={{ gap }} aria-hidden>
        {bars.map((b, i) => (
          <span
            key={b.key}
            className={cx(
              'min-w-0 flex-1 text-center no-wrap',
              i === active && 'font-semibold text-ink',
              !showLabel(i) && 'invisible',
              // Without a fixed step, label every third bar on phones, counting back from the latest.
              !labelStep && (bars.length - 1 - i) % 3 !== 0 && 'max-sm:invisible',
            )}
          >
            {b.label}
          </span>
        ))}
      </div>
      {target !== undefined && (
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-leaf num">
          <span aria-hidden className="w-6 border-t-2 border-dashed border-leaf" />
          {targetLabel} {format(target)}
        </p>
      )}
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  )
}
