import {
  ELECTRICITY_RATE_RM_PER_KWH,
  ELECTRICITY_RETAIL_CHARGE_RM,
  ELECTRICITY_RETAIL_THRESHOLD_KWH,
  POINTS_PER_KG,
  RECYCLING_MONTHLY_TARGET_KG,
  UTILITY_POINTS,
  WATER_ALERT,
} from '../config'
import type { AppState, DailyReading, Material, MonthReading } from '../types'
import { daysInMonth, monthKey } from './dates'

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const avg = (xs: number[]) => (xs.length ? sum(xs) / xs.length : 0)

function median(xs: number[]) {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

export const pointsForDeposit = (material: Material, kg: number) => Math.round(POINTS_PER_KG[material] * kg)

export function electricityBill(kWh: number) {
  const retail = kWh > ELECTRICITY_RETAIL_THRESHOLD_KWH ? ELECTRICITY_RETAIL_CHARGE_RM : 0
  return kWh * ELECTRICITY_RATE_RM_PER_KWH + retail
}

/** Points for a verified month: nothing above target, otherwise base + bonus per % below. */
export function utilityPoints(kind: 'electricity' | 'water', value: number, target: number) {
  if (value > target || target <= 0) return 0
  const cfg = UTILITY_POINTS[kind]
  const pctBelow = ((target - value) / target) * 100
  return Math.min(cfg.cap, Math.round(cfg.base + pctBelow * cfg.perPct))
}

export interface UtilitySummary {
  /** Completed (verified) months, oldest first. */
  history: MonthReading[]
  currentMonth: string
  soFar: number
  daysRecorded: number
  daysTotal: number
  /** Projected total for the current month; undefined before the first daily reading. */
  projected?: number
  baseline: number
  target: number
  lastMonth?: MonthReading
  /** Projected change vs last month, as a fraction (−0.05 = 5% lower). */
  changeVsLast?: number
  onTrack?: boolean
}

/**
 * Personalised target = average of the last three verified months, reduced by the
 * resident's chosen percentage. The current month is projected from daily meter reads.
 * `toUnit` converts daily readings into the monthly unit (litres → m³ for water).
 */
export function summariseUtility(
  months: MonthReading[],
  daily: DailyReading[],
  targetPct: number,
  today: Date,
  toUnit: (v: number) => number = (v) => v,
): UtilitySummary {
  const currentMonth = monthKey(today)
  const history = months.filter((m) => m.month < currentMonth).sort((a, b) => a.month.localeCompare(b.month))
  const baseline = avg(history.slice(-3).map((m) => m.value))
  const target = baseline * (1 - targetPct / 100)
  const thisMonth = daily.filter((d) => d.date.startsWith(currentMonth))
  const soFar = toUnit(sum(thisMonth.map((d) => d.value)))
  const daysTotal = daysInMonth(currentMonth)
  const daysRecorded = thisMonth.length
  const projected = daysRecorded ? (soFar / daysRecorded) * daysTotal : undefined
  const lastMonth = history.at(-1)
  return {
    history,
    currentMonth,
    soFar,
    daysRecorded,
    daysTotal,
    projected,
    baseline,
    target,
    lastMonth,
    changeVsLast: projected !== undefined && lastMonth ? (projected - lastMonth.value) / lastMonth.value : undefined,
    onTrack: projected !== undefined ? projected <= target : undefined,
  }
}

export interface WaterAlert {
  id: string
  date: string
  litres: number
  typical: number
}

/** Flags days well above this month's typical day. Needs at least a week of readings to judge. */
export function waterAlerts(daily: DailyReading[], today: Date): WaterAlert[] {
  const thisMonth = daily.filter((d) => d.date.startsWith(monthKey(today)))
  if (thisMonth.length < 7) return []
  const typical = median(thisMonth.map((d) => d.value))
  return thisMonth
    .filter((d) => d.value > typical * WATER_ALERT.ratioOverMedian && d.value - typical > WATER_ALERT.minLitresOver)
    .map((d) => ({ id: `water-${d.date}`, date: d.date, litres: d.value, typical: Math.round(typical) }))
}

export function recyclingSummary(state: AppState, today: Date) {
  const key = monthKey(today)
  const thisMonth = state.deposits.filter((d) => d.date.startsWith(key))
  const verified = thisMonth.filter((d) => d.status === 'verified')
  const byMaterial = new Map<Material, number>()
  for (const d of verified) byMaterial.set(d.material, (byMaterial.get(d.material) ?? 0) + d.weightKg)
  const verifiedKg = sum(verified.map((d) => d.weightKg))
  return {
    verifiedKg,
    pendingKg: sum(thisMonth.filter((d) => d.status === 'pending').map((d) => d.weightKg)),
    deposits: thisMonth.length,
    byMaterial: [...byMaterial.entries()].sort((a, b) => b[1] - a[1]),
    target: RECYCLING_MONTHLY_TARGET_KG,
    progress: verifiedKg / RECYCLING_MONTHLY_TARGET_KG,
    allTimeKg: sum(state.deposits.filter((d) => d.status === 'verified').map((d) => d.weightKg)),
  }
}

export const pointsBalance = (state: AppState) => sum(state.ledger.map((l) => l.amount))

export function pointsEarnedThisMonth(state: AppState, today: Date) {
  const key = monthKey(today)
  return sum(state.ledger.filter((l) => l.date.startsWith(key) && l.amount > 0).map((l) => l.amount))
}

export const litresToM3 = (l: number) => l / 1000

export function selectSummaries(state: AppState, today: Date) {
  return {
    electricity: summariseUtility(state.electricity.months, state.electricity.daily, state.settings.electricityTargetPct, today),
    water: summariseUtility(state.water.months, state.water.daily, state.settings.waterTargetPct, today, litresToM3),
    recycling: recyclingSummary(state, today),
    alerts: waterAlerts(state.water.daily, today).filter((a) => !state.dismissedAlerts.includes(a.id)),
    balance: pointsBalance(state),
    earnedThisMonth: pointsEarnedThisMonth(state, today),
  }
}

export type Summaries = ReturnType<typeof selectSummaries>
