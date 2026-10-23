export type Lang = 'en' | 'ms' | 'zh'
export type ThemePref = 'system' | 'light' | 'dark'

/** A piece of user-facing content written in every supported language. */
export type Localized = Record<Lang, string>

export type Material = 'paper' | 'plastic' | 'metal' | 'glass' | 'ewaste' | 'oil'

export interface Deposit {
  id: string
  date: string // ISO timestamp
  material: Material
  weightKg: number
  points: number
  status: 'pending' | 'verified'
  stationId: string
}

export interface Station {
  id: string
  name: string
  code: string
}

export interface MonthReading {
  month: string // YYYY-MM
  value: number // kWh or m³
}

export interface DailyReading {
  date: string // YYYY-MM-DD
  value: number // kWh or litres
}

export type LedgerKind = 'recycling' | 'electricity' | 'water' | 'challenge' | 'redeem' | 'welcome'

export interface LedgerEntry {
  id: string
  date: string
  amount: number
  kind: LedgerKind
  note: string // short context, e.g. material or month label
}

export type RewardCategory = 'food' | 'shop' | 'community' | 'other'

export interface Reward {
  id: string
  category: RewardCategory
  cost: number
  partner: string
  title: Localized
  description: Localized
}

export interface Redemption {
  id: string
  rewardId: string
  date: string
  code: string
}

export type ChallengeMetric = 'recycling' | 'electricity' | 'water'

export interface AreaProgress {
  area: string
  /** Collective progress, 0–1+. Only aggregates — never individual household figures. */
  progress: number
  households: number
}

export interface Challenge {
  id: string
  title: Localized
  metric: ChallengeMetric
  goalLabel: Localized
  month: string // YYYY-MM
  areas: AreaProgress[]
  joined: boolean
  createdByMe?: boolean
}

export interface Group {
  id: string
  name: Localized
  description: Localized
  members: number
  joined: boolean
  nextMeet: { date: string; place: string }
}

export type RequestCategory = 'maintenance' | 'leak' | 'bin' | 'other'
export type RequestStatus = 'submitted' | 'assigned' | 'in_progress' | 'resolved'

export interface ServiceRequest {
  id: string
  ref: string
  category: RequestCategory
  location: string
  description: string
  photo?: string // data URL
  createdAt: string
  status: RequestStatus
  history: { status: RequestStatus; at: string }[]
}

export interface Announcement {
  id: string
  date: string
  tag: 'service' | 'event' | 'water' | 'power'
  title: Localized
  body: Localized
}

export type PropertyKind = 'landed' | 'highrise'

/** A Sime Darby Property residential development taking part in challenges. */
export interface PropertyArea {
  name: string
  township: string
  kind: PropertyKind
}

export interface Profile {
  name: string
  address: string
  area: string
  householdSize: number
}

export interface Settings {
  lang: Lang
  theme: ThemePref
  /** % reduction below the 3-month average the resident is aiming for. */
  electricityTargetPct: number
  waterTargetPct: number
}

export interface AppState {
  version: number
  profile: Profile
  settings: Settings
  stations: Station[]
  deposits: Deposit[]
  electricity: { months: MonthReading[]; daily: DailyReading[] }
  water: { months: MonthReading[]; daily: DailyReading[] }
  ledger: LedgerEntry[]
  rewards: Reward[]
  redemptions: Redemption[]
  challenges: Challenge[]
  groups: Group[]
  requests: ServiceRequest[]
  announcements: Announcement[]
  dismissedAlerts: string[]
}
