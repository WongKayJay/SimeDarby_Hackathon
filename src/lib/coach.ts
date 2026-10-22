/**
 * Sustainability coach.
 *
 * By default it runs on-device: it reads the resident's own summaries and answers with
 * templated, personalised advice in their language. To use an LLM instead, set
 * VITE_COACH_ENDPOINT to a backend route that accepts { message, history, context, lang }
 * and returns { reply }. Keep the model API key on that server — never ship it in this app.
 */
import { COACH_ENDPOINT, POINTS_PER_KG } from '../config'
import { ELECTRICITY_TIPS, RECYCLING_TIPS, WATER_TIPS } from '../data/tips'
import { makeT, pick } from '../i18n'
import type { Lang } from '../types'
import { electricityBill, type Summaries } from './calc'
import { formatDate, formatNumber, formatRM } from './dates'

export interface CoachContext {
  lang: Lang
  name: string
  s: Summaries
  rewardsFrom: number // cheapest reward cost
}

export interface ChatMessage {
  role: 'user' | 'coach'
  text: string
}

type Intent = 'electricity' | 'water' | 'recycling' | 'points' | 'bill' | 'greeting' | 'overview'

const INTENTS: [Intent, RegExp][] = [
  ['bill', /bill|cost|save money|cheaper|bil|kos|jimat wang|账单|电费|省钱/i],
  ['water', /water|leak|tap|shower|air\b|bocor|paip|mandi|水|漏/i],
  ['electricity', /electric|power|kwh|aircon|air-con|\bac\b|energy|elektrik|tenaga|kuasa|penghawa|电|空调|能源/i],
  ['recycling', /recycl|deposit|bin|plastic|paper|waste|kitar|tong|sisa|回收|塑料|垃圾/i],
  ['points', /point|reward|voucher|redeem|earn|mata|ganjaran|baucar|tebus|积分|奖励|礼券|兑换/i],
  ['greeting', /^(hi|hello|hey|hai|helo|salam|你好|嗨)\b/i],
]

export function detectIntent(text: string): Intent {
  return INTENTS.find(([, re]) => re.test(text))?.[0] ?? 'overview'
}

const pct = (n: number, lang: Lang) => `${formatNumber(Math.abs(n) * 100, lang)}%`

/** One short line per fact; answers are joined with line breaks so they scan. */
const say = {
  en: {
    noData: 'Not enough meter readings yet this month.',
    elecPace: (p: string, change: string) => `On pace for ${p} kWh${change}.`,
    changeDown: (x: string) => `, ${x} below last month`,
    changeUp: (x: string) => `, ${x} above last month`,
    onTarget: (gap: string, unit: string) => `${gap} ${unit} under target.`,
    overTarget: (gap: string, unit: string) => `${gap} ${unit} over target.`,
    bill: (rm: string) => `Estimated bill ${rm}.`,
    tip: 'Tip:',
    waterAlert: (date: string, l: string, x: string) => `${l} L used on ${date}, ${x}× a normal day. Possibly a leak.`,
    waterReport: 'Report it from the Water page.',
    waterOk: (p: string, tgt: string) => `No unusual days. On pace for ${p} m³ (target ${tgt}).`,
    recycling: (kg: string, pc: string, goal: string) => `${kg} kg recycled, ${pc} of your ${goal} kg goal.`,
    recyclingBest: (pts: number) => `E-waste earns most: ${pts} pts/kg.`,
    points: (bal: string, cheap: string) => `You have ${bal} pts. Rewards start at ${cheap}.`,
    pointsHow: 'Earn by recycling, hitting monthly targets and joining challenges.',
    billSave: (rm: string) => `Using 10% less saves about ${rm}.`,
    greeting: (name: string) => `Hi ${name}. Ask about electricity, water, recycling or points.`,
  },
  ms: {
    noData: 'Bacaan meter bulan ini belum mencukupi.',
    elecPace: (p: string, change: string) => `Dijangka ${p} kWj${change}.`,
    changeDown: (x: string) => `, ${x} lebih rendah dari bulan lalu`,
    changeUp: (x: string) => `, ${x} lebih tinggi dari bulan lalu`,
    onTarget: (gap: string, unit: string) => `${gap} ${unit} di bawah sasaran.`,
    overTarget: (gap: string, unit: string) => `${gap} ${unit} melebihi sasaran.`,
    bill: (rm: string) => `Anggaran bil ${rm}.`,
    tip: 'Petua:',
    waterAlert: (date: string, l: string, x: string) => `${l} L digunakan pada ${date}, ${x}× hari biasa. Mungkin bocor.`,
    waterReport: 'Laporkan dari halaman Air.',
    waterOk: (p: string, tgt: string) => `Tiada hari luar biasa. Dijangka ${p} m³ (sasaran ${tgt}).`,
    recycling: (kg: string, pc: string, goal: string) => `${kg} kg dikitar semula, ${pc} daripada matlamat ${goal} kg.`,
    recyclingBest: (pts: number) => `E-sisa paling banyak mata: ${pts} mata/kg.`,
    points: (bal: string, cheap: string) => `Anda ada ${bal} mata. Ganjaran dari ${cheap}.`,
    pointsHow: 'Dapatkan mata dengan kitar semula, capai sasaran bulanan dan sertai cabaran.',
    billSave: (rm: string) => `Kurang 10% menjimatkan kira-kira ${rm}.`,
    greeting: (name: string) => `Hai ${name}. Tanya tentang elektrik, air, kitar semula atau mata.`,
  },
  zh: {
    noData: '本月电表读数暂不足。',
    elecPace: (p: string, change: string) => `预计用电 ${p} 度${change}。`,
    changeDown: (x: string) => `，比上月低 ${x}`,
    changeUp: (x: string) => `，比上月高 ${x}`,
    onTarget: (gap: string, unit: string) => `低于目标 ${gap} ${unit}。`,
    overTarget: (gap: string, unit: string) => `超出目标 ${gap} ${unit}。`,
    bill: (rm: string) => `预计电费 ${rm}。`,
    tip: '建议：',
    waterAlert: (date: string, l: string, x: string) => `${date} 用水 ${l} 升，为平日的 ${x} 倍，可能漏水。`,
    waterReport: '可在“用水”页面报告。',
    waterOk: (p: string, tgt: string) => `没有异常用水。预计 ${p} 立方米（目标 ${tgt}）。`,
    recycling: (kg: string, pc: string, goal: string) => `已回收 ${kg} 公斤，完成 ${goal} 公斤目标的 ${pc}。`,
    recyclingBest: (pts: number) => `电子废物积分最高：每公斤 ${pts}。`,
    points: (bal: string, cheap: string) => `您有 ${bal} 积分，最低 ${cheap} 即可兑换。`,
    pointsHow: '回收、达成每月目标、参加挑战都能赚积分。',
    billSave: (rm: string) => `少用 10% 约可省 ${rm}。`,
    greeting: (name: string) => `您好，${name}。可以问用电、用水、回收或积分。`,
  },
}

const unitFor = (lang: Lang) => (lang === 'ms' ? 'kWj' : lang === 'zh' ? '度' : 'kWh')

function electricityAnswer(c: CoachContext, withTip = true) {
  const S = say[c.lang]
  const e = c.s.electricity
  if (e.projected === undefined) return S.noData
  const change =
    e.changeVsLast === undefined ? '' : e.changeVsLast <= 0 ? S.changeDown(pct(e.changeVsLast, c.lang)) : S.changeUp(pct(e.changeVsLast, c.lang))
  const gap = formatNumber(Math.abs(e.target - e.projected), c.lang)
  const lines = [
    S.elecPace(formatNumber(e.projected, c.lang), change),
    `${e.onTrack ? S.onTarget(gap, unitFor(c.lang)) : S.overTarget(gap, unitFor(c.lang))} ${S.bill(formatRM(electricityBill(e.projected), c.lang))}`,
  ]
  if (withTip) lines.push(`${S.tip} ${pick(ELECTRICITY_TIPS[e.onTrack ? 2 : 0], c.lang)}`)
  return lines.join('\n')
}

function waterAnswer(c: CoachContext, withTip = true) {
  const S = say[c.lang]
  const a = c.s.alerts[0]
  if (a) {
    const line = S.waterAlert(formatDate(a.date, c.lang), formatNumber(a.litres, c.lang), formatNumber(a.litres / a.typical, c.lang, 1))
    return withTip ? `${line}\n${S.waterReport}` : line
  }
  const w = c.s.water
  if (w.projected === undefined) return S.noData
  const lines = [S.waterOk(formatNumber(w.projected, c.lang, 1), formatNumber(w.target, c.lang, 1))]
  if (withTip) lines.push(`${S.tip} ${pick(WATER_TIPS[1], c.lang)}`)
  return lines.join('\n')
}

function recyclingAnswer(c: CoachContext, withTip = true) {
  const S = say[c.lang]
  const r = c.s.recycling
  const lines = [
    S.recycling(formatNumber(r.verifiedKg, c.lang, 1), pct(Math.min(r.progress, 9.99), c.lang), formatNumber(r.target, c.lang)),
    S.recyclingBest(POINTS_PER_KG.ewaste),
  ]
  if (withTip) lines.push(`${S.tip} ${pick(RECYCLING_TIPS[0], c.lang)}`)
  return lines.join('\n')
}

export function localReply(text: string, c: CoachContext): string {
  const S = say[c.lang]
  switch (detectIntent(text.trim())) {
    case 'electricity':
      return electricityAnswer(c)
    case 'water':
      return waterAnswer(c)
    case 'recycling':
      return recyclingAnswer(c)
    case 'points':
      return [S.points(formatNumber(c.s.balance, c.lang), formatNumber(c.rewardsFrom, c.lang)), S.pointsHow].join('\n')
    case 'bill': {
      const e = c.s.electricity
      const base = e.projected ?? e.baseline
      const save = electricityBill(base) - electricityBill(base * 0.9)
      return [S.bill(formatRM(electricityBill(base), c.lang)), S.billSave(formatRM(save, c.lang)), `${S.tip} ${pick(ELECTRICITY_TIPS[0], c.lang)}`].join('\n')
    }
    case 'greeting':
      return S.greeting(c.name)
    default:
      return [electricityAnswer(c, false), waterAnswer(c, false), recyclingAnswer(c, false)].join('\n\n')
  }
}

/** One short sentence for the home screen: the single most useful thing right now, and where to act on it. */
export function homeInsight(c: CoachContext): { text: string; to: string } {
  const t = makeT(c.lang)
  const { alerts, electricity: e, recycling: r } = c.s
  const kwh = (v: number) => `${formatNumber(Math.abs(v), c.lang)} ${t('common.kwh')}`
  if (alerts.length) return { text: t('insight.leak', { date: formatDate(alerts[0].date, c.lang) }), to: '/track/water' }
  if (e.onTrack === false && e.projected !== undefined)
    return { text: t('insight.elecOver', { v: kwh(e.projected - e.target) }), to: '/track/electricity' }
  if (r.progress < 0.5)
    return { text: t('insight.recycling', { v: `${formatNumber(r.target - r.verifiedKg, c.lang, 1)} ${t('common.kg')}` }), to: '/track/recycling' }
  return { text: t('insight.elecOk', { v: kwh(e.target - (e.projected ?? e.target)) }), to: '/track/electricity' }
}

export async function askCoach(message: string, history: ChatMessage[], c: CoachContext): Promise<string> {
  if (COACH_ENDPOINT) {
    try {
      const res = await fetch(COACH_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history,
          lang: c.lang,
          context: {
            electricity: c.s.electricity,
            water: c.s.water,
            recycling: c.s.recycling,
            alerts: c.s.alerts,
            points: c.s.balance,
          },
        }),
      })
      if (res.ok) {
        const data = (await res.json()) as { reply?: string }
        if (data.reply) return data.reply
      }
    } catch {
      // Network or server issue — fall through to the on-device coach.
    }
  }
  // A short pause so the reply doesn't appear before the question has settled on screen.
  await new Promise((r) => setTimeout(r, 450))
  return localReply(message, c)
}
