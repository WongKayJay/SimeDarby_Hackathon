import { cx, type Tone } from './ui'

export interface Bar {
  key: string
  label: string
  value: number
  /** The current, still-running month — drawn darker with a dashed outline. */
  current?: boolean
}

const fill: Record<Tone, string> = {
  brand: 'bg-brand',
  leaf: 'bg-leaf-fill',
  power: 'bg-power-fill',
  water: 'bg-water-fill',
  alert: 'bg-alert',
}

/**
 * Lightweight bar chart in HTML so labels stay crisp at any width.
 * A hidden table carries the same numbers for screen readers.
 */
export function BarChart({
  bars,
  target,
  targetLabel,
  tone,
  format,
  caption,
}: {
  bars: Bar[]
  target?: number
  targetLabel: string
  tone: Tone
  format: (v: number) => string
  caption: string
}) {
  const max = Math.max(...bars.map((b) => b.value), target ?? 0) * 1.12 || 1
  const targetPct = target ? (target / max) * 100 : undefined

  return (
    <figure className="m-0">
      <div className="relative h-44" aria-hidden>
        {targetPct !== undefined && (
          <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-leaf" style={{ bottom: `${targetPct}%` }}>
            <span className="absolute -top-6 right-0 rounded-full bg-paper-2 px-2 text-xs font-medium text-leaf num">
              {targetLabel} {format(target!)}
            </span>
          </div>
        )}
        <div className="flex h-full items-end gap-[3%]">
          {bars.map((b, i) => (
            <div key={b.key} className="relative flex h-full min-w-0 flex-1 items-end" title={`${b.label}: ${format(b.value)}`}>
              {/* The reveal animation owns opacity, so the dimming lives on an inner element. */}
              <div className="reveal flex w-full items-end" style={{ height: `${(b.value / max) * 100}%`, ['--i' as string]: Math.min(i, 8) }}>
                <div
                  className={cx(
                    'h-full w-full rounded-t-[6px]',
                    fill[tone],
                    b.current ? 'outline-2 outline-offset-2 outline-dashed text-ink-2 outline-current' : 'opacity-45',
                  )}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex gap-[3%] text-[0.7rem] text-muted" aria-hidden>
        {bars.map((b, i) => (
          <span
            key={b.key}
            className={cx(
              'min-w-0 flex-1 text-center no-wrap',
              b.current && 'font-semibold text-ink',
              // On phones, label every third month counting back from the current one.
              (bars.length - 1 - i) % 3 !== 0 && 'max-sm:invisible',
            )}
          >
            {b.label}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 text-xs text-muted">{caption}</figcaption>
      {/* Tables ignore sr-only's 1px width, so the wrapper does the clipping. */}
      <div className="sr-only">
        <table>
          <caption>{caption}</caption>
          <tbody>
            {bars.map((b) => (
              <tr key={b.key}>
                <th scope="row">{b.label}</th>
                <td>{format(b.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
