import type { Localized } from '../types'
import { useApp } from '../store'
import { SectionTitle } from './ui'

/** Short tips as a plain list — no card, the page spacing does the grouping. */
export function TipList({ title, tips, icon }: { title: string; tips: Localized[]; icon: React.ReactNode }) {
  const { L } = useApp()
  return (
    <section>
      <SectionTitle>{title}</SectionTitle>
      <ul className="flex flex-col gap-4">
        {tips.map((tip, i) => (
          <li key={i} className="flex items-start gap-3 text-ink-2">
            <span className="mt-0.5 shrink-0">{icon}</span>
            {L(tip)}
          </li>
        ))}
      </ul>
    </section>
  )
}
