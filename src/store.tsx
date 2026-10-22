import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { createSeedState, STATE_VERSION } from './data/seed'
import { makeT, pick, type TFn } from './i18n'
import { selectSummaries, type Summaries } from './lib/calc'
import { uid } from './lib/dates'
import type {
  AppState,
  Challenge,
  Deposit,
  Lang,
  Localized,
  RequestStatus,
  ServiceRequest,
  ThemePref,
} from './types'

const STORAGE_KEY = 'ecotrack-state'

type Action =
  | { type: 'setLang'; lang: Lang }
  | { type: 'setTheme'; theme: ThemePref }
  | { type: 'setTarget'; kind: 'electricity' | 'water'; pct: number }
  | { type: 'addDeposit'; deposit: Deposit }
  | { type: 'verifyDeposit'; id: string }
  | { type: 'redeem'; rewardId: string; code: string }
  | { type: 'toggleChallenge'; id: string }
  | { type: 'createChallenge'; challenge: Challenge }
  | { type: 'toggleGroup'; id: string }
  | { type: 'addRequest'; request: ServiceRequest }
  | { type: 'advanceRequest'; id: string; status: RequestStatus }
  | { type: 'dismissAlert'; id: string }
  | { type: 'reset' }

function reducer(state: AppState, action: Action): AppState {
  const now = new Date().toISOString()
  switch (action.type) {
    case 'setLang':
      return { ...state, settings: { ...state.settings, lang: action.lang } }
    case 'setTheme':
      return { ...state, settings: { ...state.settings, theme: action.theme } }
    case 'setTarget':
      return {
        ...state,
        settings: { ...state.settings, [action.kind === 'electricity' ? 'electricityTargetPct' : 'waterTargetPct']: action.pct },
      }
    case 'addDeposit':
      return { ...state, deposits: [action.deposit, ...state.deposits] }
    case 'verifyDeposit': {
      const dep = state.deposits.find((d) => d.id === action.id)
      if (!dep || dep.status === 'verified') return state
      return {
        ...state,
        deposits: state.deposits.map((d) => (d.id === action.id ? { ...d, status: 'verified' } : d)),
        ledger: [{ id: `led-${dep.id}`, date: now, amount: dep.points, kind: 'recycling', note: dep.material }, ...state.ledger],
      }
    }
    case 'redeem': {
      const reward = state.rewards.find((r) => r.id === action.rewardId)
      const balance = state.ledger.reduce((a, l) => a + l.amount, 0)
      if (!reward || balance < reward.cost) return state
      return {
        ...state,
        redemptions: [{ id: uid(), rewardId: reward.id, date: now, code: action.code }, ...state.redemptions],
        ledger: [{ id: uid(), date: now, amount: -reward.cost, kind: 'redeem', note: reward.id }, ...state.ledger],
      }
    }
    case 'toggleChallenge':
      return { ...state, challenges: state.challenges.map((c) => (c.id === action.id ? { ...c, joined: !c.joined } : c)) }
    case 'createChallenge':
      return { ...state, challenges: [action.challenge, ...state.challenges] }
    case 'toggleGroup':
      return {
        ...state,
        groups: state.groups.map((g) =>
          g.id === action.id ? { ...g, joined: !g.joined, members: g.members + (g.joined ? -1 : 1) } : g,
        ),
      }
    case 'addRequest':
      return { ...state, requests: [action.request, ...state.requests] }
    case 'advanceRequest':
      return {
        ...state,
        requests: state.requests.map((r) =>
          r.id === action.id && r.status !== action.status
            ? { ...r, status: action.status, history: [...r.history, { status: action.status, at: now }] }
            : r,
        ),
      }
    case 'dismissAlert':
      return { ...state, dismissedAlerts: [...state.dismissedAlerts, action.id] }
    case 'reset':
      return createSeedState()
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed.version === STATE_VERSION) return parsed
    }
  } catch {
    // Storage blocked or corrupt — fall back to fresh demo data.
  }
  return createSeedState()
}

function save(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Quota exceeded is almost always request photos; keep everything else.
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, requests: state.requests.map((r) => ({ ...r, photo: undefined })) }),
      )
    } catch {
      // Storage unavailable (private mode) — the app still works for this session.
    }
  }
}

interface Ctx {
  state: AppState
  dispatch: React.Dispatch<Action>
  today: Date
  summaries: Summaries
  t: TFn
  lang: Lang
  L: (loc: Localized) => string
}

const AppContext = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  const lang = state.settings.lang

  useEffect(() => save(state), [state])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang
  }, [lang])

  useEffect(() => {
    const root = document.documentElement
    if (state.settings.theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', state.settings.theme)
  }, [state.settings.theme])

  const value = useMemo<Ctx>(() => {
    const today = new Date()
    return {
      state,
      dispatch,
      today,
      summaries: selectSummaries(state, today),
      t: makeT(lang),
      lang,
      L: (loc) => pick(loc, lang),
    }
  }, [state, lang])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>')
  return ctx
}
