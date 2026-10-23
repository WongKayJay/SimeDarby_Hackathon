import { X } from 'lucide-react'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useApp } from '../store'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export { cx }

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-on-brand hover:bg-brand-strong',
  secondary: 'bg-paper-2 text-ink border border-rule hover:border-ink-2 hover:bg-paper-3',
  ghost: 'text-sign-strong hover:bg-leaf-soft',
  danger: 'bg-paper-2 text-alert border border-rule hover:bg-alert-soft',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'sm' | 'md'
  loading?: boolean
  icon?: ReactNode
}

export function Button({ variant = 'primary', size = 'md', loading, icon, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md font-bold no-wrap select-none',
        'transition-[background-color,transform] duration-(--dur-micro) ease-out active:translate-y-px',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0',
        size === 'md' ? 'min-h-11 px-5 text-[0.95rem]' : 'min-h-9 px-3.5 text-sm',
        variants[variant],
        className,
      )}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  )
}

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={cx(
        'inline-grid size-11 place-items-center rounded-md text-ink-2 hover:bg-paper-3',
        'transition-colors duration-(--dur-micro) ease-out',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx('inline-block size-4 rounded-full border-2 border-current border-r-transparent', className)}
      style={{ animation: 'spin 700ms linear infinite' }}
    />
  )
}

export function Card({ className, children, as: Tag = 'section' }: { className?: string; children: ReactNode; as?: 'section' | 'div' | 'article' | 'li' }) {
  return <Tag className={cx('rounded-lg border border-rule-2 bg-paper-2 p-5 shadow-card sm:p-6', className)}>{children}</Tag>
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <h2 className="text-lg">{children}</h2>
      {action}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[1.875rem] sm:text-[2.25rem]">{title}</h1>
        {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}

/** The Sime Darby brand plate: a small red square and the developer's name, like the sponsor plate on a township sign. */
export function BrandPlate({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-2 text-xs font-bold', className)}>
      <span aria-hidden className="size-3 rounded-[2px] bg-brand" />
      Sime Darby Property
    </span>
  )
}

/** The amber warning diamond used for every alert. */
export function WarnDiamond({ size = 'md', className }: { size?: 'sm' | 'md'; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        'inline-block shrink-0 rotate-45 rounded-[3px] border-2 border-ink bg-alert-fill',
        size === 'sm' ? 'size-3' : 'size-5',
        className,
      )}
    />
  )
}

/**
 * A direction-sign panel: solid sign colour, white legend and the inset white border rule.
 * Tones map to the tracker colours (sign green, info blue, sign yellow).
 */
export function SignPanel({ tone = 'leaf', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return <div className={cx('sign-rule rounded-lg', panels[tone], className)}>{children}</div>
}

/** Vertical rhythm for a page: generous separation between groups. */
export const pageStack = 'flex flex-col gap-8 lg:gap-10'

export type Tone = 'brand' | 'sun' | 'leaf' | 'power' | 'water' | 'alert'

const fills: Record<Tone, string> = {
  brand: 'bg-brand',
  sun: 'bg-sun',
  leaf: 'bg-leaf-fill',
  power: 'bg-power-fill',
  water: 'bg-water-fill',
  alert: 'bg-alert-fill',
}

/** Solid sign colours with their legend colour, for SignPanel and IconChip. */
const panels: Record<Tone, string> = {
  brand: 'bg-brand text-on-brand',
  sun: 'bg-sun text-on-power',
  leaf: 'bg-sign text-on-sign',
  power: 'bg-power-fill text-on-power [--color-on-sign:var(--color-on-power)]',
  water: 'bg-water-fill text-on-sign',
  alert: 'bg-alert-fill text-on-power [--color-on-sign:var(--color-on-power)]',
}

/**
 * Horizontal progress. Value is 0–1; anything above 1 shows full. Animates transform only.
 * `pace` (0–1) draws a thin tick where the bar should be by today, so "ahead" or "behind" reads at a glance.
 */
export function Progress({
  value,
  tone = 'leaf',
  label,
  pace,
  className,
}: {
  value: number
  tone?: Tone
  label: string
  pace?: number
  className?: string
}) {
  const v = Math.max(0, Math.min(1, value))
  const p = pace === undefined ? undefined : Math.max(0, Math.min(1, pace))
  return (
    <div className={cx('relative', className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(v * 100)}
        className="h-2.5 overflow-hidden rounded-[3px] bg-paper-3"
      >
        <div
          className={cx('h-full origin-left rounded-[3px] transition-transform duration-(--dur-long) ease-out', fills[tone])}
          style={{ transform: `scaleX(${v})` }}
        />
      </div>
      {p !== undefined && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-1 h-[1.125rem] w-[3px] -translate-x-1/2 rounded-[1px] bg-ink"
          style={{ left: `${p * 100}%` }}
        />
      )}
    </div>
  )
}

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Eases a number toward its latest value (400 ms, ease-out on the value). Reduced motion jumps straight there. */
export function useCountUp(value: number, duration = 400) {
  const [shown, setShown] = useState(prefersReducedMotion() ? value : 0)
  const from = useRef(shown)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(value)
      return
    }
    const start = performance.now()
    const a = from.current
    let raf = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - k, 3)
      const v = a + (value - a) * eased
      from.current = v
      setShown(v)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])

  return shown
}

/** A number that ticks to its value. Screen readers get the final value once, not every frame. */
export function CountUp({ value, format, className }: { value: number; format: (v: number) => string; className?: string }) {
  const shown = useCountUp(value)
  return (
    <span className={cx('num', className)}>
      <span aria-hidden>{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}

const softs: Record<Tone, string> = {
  brand: 'bg-brand text-on-brand',
  sun: 'bg-sun-soft text-sun-ink',
  leaf: 'bg-leaf-soft text-leaf',
  power: 'bg-power-soft text-power',
  water: 'bg-water-soft text-water',
  alert: 'bg-alert-soft text-alert',
}

export function Badge({ tone = 'brand', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-bold no-wrap', softs[tone], className)}>
      {children}
    </span>
  )
}

export function IconChip({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={cx('inline-grid size-10 shrink-0 place-items-center rounded-md', panels[tone], className)}>{children}</span>
}

/** Segmented control for switching views. Rendered as buttons so taps never scroll the page. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string; icon?: ReactNode }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="tablist" aria-label={label} className="mb-8 flex">
      <div className="flex w-full gap-1 rounded-md bg-paper-3 p-1 sm:w-auto">
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              role="tab"
              aria-selected={active}
              onClick={() => {
                onChange(o.value)
                window.scrollTo({ top: 0, left: 0 })
              }}
              className={cx(
                'inline-flex min-h-10 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-sm px-3 text-sm font-bold no-wrap sm:flex-none sm:px-4',
                'transition-colors duration-(--dur-micro) ease-out',
                active ? 'bg-sign text-on-sign' : 'text-ink-2 hover:bg-paper-2',
              )}
            >
              {o.icon && <span className="max-sm:hidden">{o.icon}</span>}
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Bottom sheet on phones, centred dialog on wider screens. Uses the native <dialog> for focus trapping. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const { t } = useApp()

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      // Focus the sheet itself rather than the close button, so no ring flashes on open.
      bodyRef.current?.focus()
    }
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      {open && (
        <div ref={bodyRef} tabIndex={-1} className="safe-bottom max-h-[92dvh] overflow-y-auto p-6 outline-none sm:p-7">
          <div className="mb-6 flex items-start justify-between gap-3">
            <h2 className="pt-1.5 text-xl font-semibold">{title}</h2>
            <IconButton label={t('common.close')} onClick={onClose} className="-mr-2 -mt-1">
              <X size={20} />
            </IconButton>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-semibold">
        {label}
        {hint && <span className="font-normal text-muted">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-sm text-alert">{error}</span>}
    </label>
  )
}

export const inputClass =
  'block w-full rounded-sm border border-rule bg-paper-2 px-3.5 py-2.5 text-base text-ink placeholder:text-muted ' +
  'transition-colors duration-(--dur-micro) ease-out hover:border-muted focus-visible:border-focus aria-invalid:border-alert'

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-md border border-dashed border-rule px-4 py-8 text-center text-muted">{children}</p>
}
