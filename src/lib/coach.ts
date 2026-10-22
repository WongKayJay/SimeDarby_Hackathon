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
import { pick } from '../i18n'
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

/** Short, sentence-level building blocks per language. */
const say = {
  en: {
    noData: 'I need a few more days of meter readings before I can project this month.',
    elecPace: (p: string, change: string) => `You're on pace for about ${p} kWh this month${change}.`,
    changeDown: (x: string) => ` — ${x} lower than last month`,
    changeUp: (x: string) => ` — ${x} higher than last month`,
    onTarget: (gap: string, unit: string) => `That's ${gap} ${unit} under your target. Keep it up and you'll earn points when the month is verified.`,
    overTarget: (gap: string, unit: string) => `That's ${gap} ${unit} over your target. Small changes over the next few days can still close the gap.`,
    bill: (rm: string) => `Estimated electricity bill: ${rm}.`,
    tip: 'One thing to try:',
    waterAlert: (date: string, l: string, x: string) =>
      `On ${date} your home used ${l} litres, about ${x}× a normal day. That pattern often means a leaking tap or a running toilet. You can report it from the Water page in one tap.`,
    waterOk: (p: string, tgt: string) => `No unusual days this month. You're projected to use ${p} m³ against a target of ${tgt} m³.`,
    recycling: (kg: string, pc: string, goal: string) => `You've recycled ${kg} kg so far this month — ${pc} of your ${goal} kg goal.`,
    recyclingBest: (pts: number) => `E-waste earns the most: ${pts} points per kg.`,
    points: (bal: string, cheap: string) => `You have ${bal} points. Rewards start at ${cheap} points.`,
    pointsHow: 'Ways to earn: recycle at a smart bin (10–30 points per kg), keep electricity or water under target for a verified month (80+ points each), and join community challenges.',
    billSave: (rm: string) => `If you trim 10% off this month's electricity, you'd save about ${rm}.`,
    greeting: (name: string) => `Hi ${name}! Ask me about your electricity, water, recycling or points.`,
    overview: 'Here’s a quick look at this month:',
  },
  ms: {
    noData: 'Saya perlukan beberapa hari lagi bacaan meter sebelum boleh mengunjur bulan ini.',
    elecPace: (p: string, change: string) => `Anda dijangka menggunakan kira-kira ${p} kWj bulan ini${change}.`,
    changeDown: (x: string) => ` — ${x} lebih rendah daripada bulan lalu`,
    changeUp: (x: string) => ` — ${x} lebih tinggi daripada bulan lalu`,
    onTarget: (gap: string, unit: string) => `Itu ${gap} ${unit} di bawah sasaran anda. Teruskan, dan anda akan mendapat mata apabila bulan ini disahkan.`,
    overTarget: (gap: string, unit: string) => `Itu ${gap} ${unit} melebihi sasaran anda. Perubahan kecil dalam beberapa hari akan datang masih boleh merapatkan jurang.`,
    bill: (rm: string) => `Anggaran bil elektrik: ${rm}.`,
    tip: 'Satu perkara untuk dicuba:',
    waterAlert: (date: string, l: string, x: string) =>
      `Pada ${date} rumah anda menggunakan ${l} liter, kira-kira ${x}× hari biasa. Corak ini selalunya bermaksud paip bocor atau tandas yang terus mengalir. Anda boleh melaporkannya dari halaman Air.`,
    waterOk: (p: string, tgt: string) => `Tiada hari luar biasa bulan ini. Unjuran penggunaan anda ${p} m³ berbanding sasaran ${tgt} m³.`,
    recycling: (kg: string, pc: string, goal: string) => `Anda telah mengitar semula ${kg} kg setakat ini bulan ini — ${pc} daripada matlamat ${goal} kg.`,
    recyclingBest: (pts: number) => `E-sisa memberi mata paling banyak: ${pts} mata setiap kg.`,
    points: (bal: string, cheap: string) => `Anda mempunyai ${bal} mata. Ganjaran bermula dari ${cheap} mata.`,
    pointsHow: 'Cara mendapat mata: kitar semula di tong pintar (10–30 mata setiap kg), kekalkan elektrik atau air di bawah sasaran untuk bulan yang disahkan (80+ mata setiap satu), dan sertai cabaran komuniti.',
    billSave: (rm: string) => `Jika anda kurangkan 10% elektrik bulan ini, anda boleh berjimat kira-kira ${rm}.`,
    greeting: (name: string) => `Hai ${name}! Tanya saya tentang elektrik, air, kitar semula atau mata anda.`,
    overview: 'Ini gambaran ringkas bulan ini:',
  },
  zh: {
    noData: '还需要几天的电表读数，才能预计本月用量。',
    elecPace: (p: string, change: string) => `按目前速度，本月用电约 ${p} 度${change}。`,
    changeDown: (x: string) => `，比上月低 ${x}`,
    changeUp: (x: string) => `，比上月高 ${x}`,
    onTarget: (gap: string, unit: string) => `比目标低 ${gap} ${unit}。继续保持，本月核实后即可获得积分。`,
    overTarget: (gap: string, unit: string) => `比目标高 ${gap} ${unit}。接下来几天稍作调整，仍有机会达标。`,
    bill: (rm: string) => `预计电费：${rm}。`,
    tip: '可以试试：',
    waterAlert: (date: string, l: string, x: string) =>
      `${date} 您家用水 ${l} 升，约为平日的 ${x} 倍。这通常是水龙头漏水或马桶长流水造成的。您可以在“用水”页面一键报告。`,
    waterOk: (p: string, tgt: string) => `本月没有异常用水。预计用水 ${p} 立方米，目标为 ${tgt} 立方米。`,
    recycling: (kg: string, pc: string, goal: string) => `本月至今您已回收 ${kg} 公斤，完成 ${goal} 公斤目标的 ${pc}。`,
    recyclingBest: (pts: number) => `电子废物积分最高：每公斤 ${pts} 积分。`,
    points: (bal: string, cheap: string) => `您有 ${bal} 积分，最低 ${cheap} 积分即可兑换奖励。`,
    pointsHow: '赚取积分的方法：在智能回收箱投放（每公斤 10–30 积分）；当月用电或用水经核实低于目标（每项 80 积分起）；参加社区挑战。',
    billSave: (rm: string) => `如果本月用电减少 10%，大约可节省 ${rm}。`,
    greeting: (name: string) => `您好，${name}！可以问我用电、用水、回收或积分方面的问题。`,
    overview: '本月概况：',
  },
}

function electricityAnswer(c: CoachContext, withTip = true) {
  const S = say[c.lang]
  const e = c.s.electricity
  if (e.projected === undefined) return S.noData
  const change =
    e.changeVsLast === undefined ? '' : e.changeVsLast <= 0 ? S.changeDown(pct(e.changeVsLast, c.lang)) : S.changeUp(pct(e.changeVsLast, c.lang))
  const gap = formatNumber(Math.abs(e.target - e.projected), c.lang)
  const unit = c.lang === 'ms' ? 'kWj' : c.lang === 'zh' ? '度' : 'kWh'
  const parts = [
    S.elecPace(formatNumber(e.projected, c.lang), change),
    e.onTrack ? S.onTarget(gap, unit) : S.overTarget(gap, unit),
    S.bill(formatRM(electricityBill(e.projected), c.lang)),
  ]
  if (withTip) parts.push(`${S.tip} ${pick(ELECTRICITY_TIPS[e.onTrack ? 2 : 0], c.lang)}`)
  return parts.join(' ')
}

function waterAnswer(c: CoachContext, withTip = true) {
  const S = say[c.lang]
  const a = c.s.alerts[0]
  if (a) return S.waterAlert(formatDate(a.date, c.lang), formatNumber(a.litres, c.lang), formatNumber(a.litres / a.typical, c.lang, 1))
  const w = c.s.water
  if (w.projected === undefined) return S.noData
  const parts = [S.waterOk(formatNumber(w.projected, c.lang, 1), formatNumber(w.target, c.lang, 1))]
  if (withTip) parts.push(`${S.tip} ${pick(WATER_TIPS[1], c.lang)}`)
  return parts.join(' ')
}

function recyclingAnswer(c: CoachContext, withTip = true) {
  const S = say[c.lang]
  const r = c.s.recycling
  const parts = [
    S.recycling(formatNumber(r.verifiedKg, c.lang, 1), pct(Math.min(r.progress, 9.99), c.lang), formatNumber(r.target, c.lang)),
    S.recyclingBest(POINTS_PER_KG.ewaste),
  ]
  if (withTip) parts.push(`${S.tip} ${pick(RECYCLING_TIPS[0], c.lang)}`)
  return parts.join(' ')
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
      return [S.points(formatNumber(c.s.balance, c.lang), formatNumber(c.rewardsFrom, c.lang)), S.pointsHow].join(' ')
    case 'bill': {
      const e = c.s.electricity
      const base = e.projected ?? e.baseline
      const save = electricityBill(base) - electricityBill(base * 0.9)
      return [S.bill(formatRM(electricityBill(base), c.lang)), S.billSave(formatRM(save, c.lang)), `${S.tip} ${pick(ELECTRICITY_TIPS[0], c.lang)}`].join(' ')
    }
    case 'greeting':
      return S.greeting(c.name)
    default:
      return [S.overview, electricityAnswer(c, false), waterAnswer(c, false), recyclingAnswer(c, false)].join('\n\n')
  }
}

/** The single most useful thing to tell the resident right now — shown on the home screen. */
export function topInsight(c: CoachContext): string {
  if (c.s.alerts.length) return waterAnswer(c, false)
  if (c.s.electricity.onTrack === false) return electricityAnswer(c)
  if (c.s.recycling.progress < 0.5) return recyclingAnswer(c)
  return electricityAnswer(c)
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
