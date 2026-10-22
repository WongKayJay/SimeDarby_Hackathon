import { useMemo } from 'react'
import type { CoachContext } from './lib/coach'
import { useApp } from './store'

export function useCoachContext(): CoachContext {
  const { lang, state, summaries } = useApp()
  return useMemo(
    () => ({
      lang,
      name: state.profile.name,
      s: summaries,
      rewardsFrom: Math.min(...state.rewards.map((r) => r.cost)),
    }),
    [lang, state.profile.name, state.rewards, summaries],
  )
}
