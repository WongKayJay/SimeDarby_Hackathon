import type { Material } from './types'

/** Points earned per verified kg (or litre, for cooking oil) by material. */
export const POINTS_PER_KG: Record<Material, number> = {
  paper: 10,
  plastic: 15,
  metal: 20,
  glass: 10,
  ewaste: 30,
  oil: 25,
}

/** Monthly recycling goal for the household, in kg. */
export const RECYCLING_MONTHLY_TARGET_KG = 15

/**
 * Electricity estimate, based on TNB's domestic tariff from July 2025 for usage up to 1,500 kWh:
 * energy 27.03 + capacity 4.55 + network 12.85 sen/kWh, plus a RM10 retail charge above 600 kWh.
 * Excludes AFA, EEI rebate, KWTBB and SST — treat the result as an estimate, not a bill.
 */
export const ELECTRICITY_RATE_RM_PER_KWH = 0.4443
export const ELECTRICITY_RETAIL_CHARGE_RM = 10
export const ELECTRICITY_RETAIL_THRESHOLD_KWH = 600

/** Points for a verified month that lands at or below target: base + per-% bonus, capped. */
export const UTILITY_POINTS = {
  electricity: { base: 100, perPct: 10, cap: 300 },
  water: { base: 80, perPct: 10, cap: 250 },
}

/** Options residents can pick for their personalised reduction target. */
export const TARGET_OPTIONS = [5, 10, 15] as const

/** A day counts as unusual when it exceeds both of these against the month's typical day. */
export const WATER_ALERT = { ratioOverMedian: 1.6, minLitresOver: 300 }

/**
 * AI coach endpoint. Leave unset to use the on-device rule-based coach.
 * Point it at a backend that calls an LLM (keep the API key on the server, never in this app).
 */
export const COACH_ENDPOINT = import.meta.env.VITE_COACH_ENDPOINT as string | undefined
