/**
 * Sustainability coach.
 *
 * By default it runs on-device. Each question is matched against the resident's own summaries
 * and against the guide library (src/data/articles.ts): the reply quotes the most relevant guide,
 * ties it back to the household's numbers and cites the guide it used. It remembers which points
 * it has already shown, so "tell me more" carries on where it left off.
 *
 * To use an LLM instead, set VITE_COACH_ENDPOINT to a backend route that accepts
 * { message, history, context, knowledge, lang } and returns { reply }. `knowledge` holds the
 * guides retrieved for the question, so the model can ground its answer in them. Keep the model
 * API key on that server — never ship it in this app.
 */
import { COACH_ENDPOINT, POINTS_PER_KG } from '../config'
import { ARTICLES, articleById, searchArticles, type Article, type ArticleTopic } from '../data/articles'
import { makeT, pick } from '../i18n'
import type { Lang } from '../types'
import { electricityBill, type Summaries } from './calc'
import { formatDate, formatNumber, formatRM } from './dates'

export interface CoachContext {
  lang: Lang
  name: string
  household: number
  s: Summaries
  rewardsFrom: number // cheapest reward cost
}

/** A suggested next question. `focus` opens a specific guide; `more` continues the last one. */
export interface FollowUp {
  label: string
  focus?: string
  more?: boolean
}

export interface ChatMessage {
  role: 'user' | 'coach'
  text: string
  /** Guides quoted in this reply, by id. */
  sources?: string[]
  /** Where "tell me more" picks up: the guide and the next point to show. */
  cursor?: { id: string; next: number }
  followUps?: FollowUp[]
}

export type CoachReply = Omit<ChatMessage, 'role'>

export interface AskOptions {
  focus?: string
  more?: boolean
}

type Intent = 'more' | 'electricity' | 'water' | 'recycling' | 'points' | 'bill' | 'greeting' | 'overview' | 'unknown'

const INTENTS: [Intent, RegExp][] = [
  ['more', /^(tell me |show me )?more\b|^(and )?what else|^go on|^lagi\b|^apa lagi|^teruskan|^beritahu lagi|^更多|^继续|^还有|^多说/i],
  ['bill', /bill|cost|save money|cheaper|\bbil\b|\bkos\b|jimat wang|账单|电费|省钱/i],
  ['water', /water|leak|\btaps?\b|shower|toilet|\bair\b(?![- ]?con)|bocor|paip|mandi|tandas|水|漏/i],
  ['electricity', /electric|power|kwh|aircon|air-con|\bac\b|energy|fridge|light|elektrik|tenaga|kuasa|penghawa|peti sejuk|lampu|电|空调|能源|冰箱|灯/i],
  ['recycling', /recycl|deposit|\bbin\b|plastic|paper|waste|compost|food|e-waste|kitar|tong|sisa|plastik|kompos|makanan|回收|塑料|垃圾|堆肥|厨余|食物/i],
  ['points', /point|reward|voucher|redeem|\bearn|\bmata\b|ganjaran|baucar|tebus|积分|奖励|礼券|兑换/i],
  ['greeting', /^(hi|hello|hey|hai|helo|salam|你好|嗨)\b/i],
  ['overview', /how am i|how.*doing|summary|overview|progress|my usage|prestasi|ringkasan|kemajuan|概况|总结|进度|怎么样/i],
]

export function detectIntent(text: string): Intent {
  return INTENTS.find(([, re]) => re.test(text))?.[0] ?? 'unknown'
}

/** "How do I…", "tips", "reduce…" — the resident wants advice rather than their numbers. */
const HOW_TO =
  /\bhow (do|can|to|should|much)\b|\btips?\b|\bways? to\b|\breduce|\bcut\b|\bsave\b|\blower\b|\badvice\b|\bbest\b|\bshould i\b|\bcara\b|bagaimana (nak|untuk|boleh)|macam mana|petua|kurangkan|terbaik|怎么|怎样|如何(减少|节省|省)|建议|减少|节省|最好/i
/** "My electricity", "saya", "我的" — the resident is asking about their own figures. */
const ABOUT_ME = /\b(my|mine|i|me)\b|\bsaya\b|\bku\b|我的|我家/i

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
    waterAlert: (date: string, l: string, x: string) => `${l} L used on ${date}, ${x}× a normal day. Possibly a leak.`,
    waterReport: 'You can report it from the Water page.',
    waterOk: (p: string, tgt: string) => `No unusual days. On pace for ${p} m³ (target ${tgt}).`,
    perPerson: (l: string) => `That’s about ${l} L per person a day. SPAN suggests 160 L.`,
    recycling: (kg: string, pc: string, goal: string) => `${kg} kg recycled, ${pc} of your ${goal} kg goal.`,
    recyclingBest: (pts: number) => `E-waste earns most: ${pts} pts/kg.`,
    points: (bal: string, cheap: string) => `You have ${bal} pts. Rewards start at ${cheap}.`,
    pointsHow: 'Earn by recycling, hitting monthly targets and joining challenges.',
    billSave: (rm: string) => `Using 10% less saves about ${rm} a month.`,
    greeting: (name: string) => `Hi ${name}. Ask me about your electricity, water, recycling or points, or for tips on cutting waste.`,
    fromGuide: (title: string) => `From the guide “${title}”:`,
    toImprove: (title: string) => `To bring it down, from “${title}”:`,
    moreFrom: (title: string) => `More from “${title}”:`,
    allDone: (title: string) => `That’s everything in “${title}”. Want another topic?`,
    forYou: 'For your home:',
    unknown: (n: number) =>
      `I don’t have a guide on that yet. I can help with electricity, water, recycling, food waste and plastic, using your own usage and ${n} saving guides.`,
  },
  ms: {
    noData: 'Bacaan meter bulan ini belum mencukupi.',
    elecPace: (p: string, change: string) => `Dijangka ${p} kWj${change}.`,
    changeDown: (x: string) => `, ${x} lebih rendah dari bulan lalu`,
    changeUp: (x: string) => `, ${x} lebih tinggi dari bulan lalu`,
    onTarget: (gap: string, unit: string) => `${gap} ${unit} di bawah sasaran.`,
    overTarget: (gap: string, unit: string) => `${gap} ${unit} melebihi sasaran.`,
    bill: (rm: string) => `Anggaran bil ${rm}.`,
    waterAlert: (date: string, l: string, x: string) => `${l} L digunakan pada ${date}, ${x}× hari biasa. Mungkin bocor.`,
    waterReport: 'Anda boleh melaporkannya dari halaman Air.',
    waterOk: (p: string, tgt: string) => `Tiada hari luar biasa. Dijangka ${p} m³ (sasaran ${tgt}).`,
    perPerson: (l: string) => `Itu kira-kira ${l} L seorang sehari. SPAN mengesyorkan 160 L.`,
    recycling: (kg: string, pc: string, goal: string) => `${kg} kg dikitar semula, ${pc} daripada matlamat ${goal} kg.`,
    recyclingBest: (pts: number) => `E-sisa paling banyak mata: ${pts} mata/kg.`,
    points: (bal: string, cheap: string) => `Anda ada ${bal} mata. Ganjaran dari ${cheap}.`,
    pointsHow: 'Dapatkan mata dengan kitar semula, capai sasaran bulanan dan sertai cabaran.',
    billSave: (rm: string) => `Kurang 10% menjimatkan kira-kira ${rm} sebulan.`,
    greeting: (name: string) => `Hai ${name}. Tanya tentang elektrik, air, kitar semula atau mata anda, atau petua mengurangkan pembaziran.`,
    fromGuide: (title: string) => `Daripada panduan “${title}”:`,
    toImprove: (title: string) => `Untuk mengurangkannya, daripada “${title}”:`,
    moreFrom: (title: string) => `Lagi daripada “${title}”:`,
    allDone: (title: string) => `Itu sahaja dalam “${title}”. Mahu topik lain?`,
    forYou: 'Untuk rumah anda:',
    unknown: (n: number) =>
      `Saya belum ada panduan tentang itu. Saya boleh bantu tentang elektrik, air, kitar semula, sisa makanan dan plastik, berdasarkan penggunaan anda dan ${n} panduan jimat.`,
  },
  zh: {
    noData: '本月电表读数暂不足。',
    elecPace: (p: string, change: string) => `预计用电 ${p} 度${change}。`,
    changeDown: (x: string) => `，比上月低 ${x}`,
    changeUp: (x: string) => `，比上月高 ${x}`,
    onTarget: (gap: string, unit: string) => `低于目标 ${gap} ${unit}。`,
    overTarget: (gap: string, unit: string) => `超出目标 ${gap} ${unit}。`,
    bill: (rm: string) => `预计电费 ${rm}。`,
    waterAlert: (date: string, l: string, x: string) => `${date} 用水 ${l} 升，为平日的 ${x} 倍，可能漏水。`,
    waterReport: '可在“用水”页面报告。',
    waterOk: (p: string, tgt: string) => `没有异常用水。预计 ${p} 立方米（目标 ${tgt}）。`,
    perPerson: (l: string) => `约合每人每天 ${l} 升。SPAN 建议 160 升。`,
    recycling: (kg: string, pc: string, goal: string) => `已回收 ${kg} 公斤，完成 ${goal} 公斤目标的 ${pc}。`,
    recyclingBest: (pts: number) => `电子废物积分最高：每公斤 ${pts}。`,
    points: (bal: string, cheap: string) => `您有 ${bal} 积分，最低 ${cheap} 即可兑换。`,
    pointsHow: '回收、达成每月目标、参加挑战都能赚积分。',
    billSave: (rm: string) => `少用 10% 每月约可省 ${rm}。`,
    greeting: (name: string) => `您好，${name}。可以问我用电、用水、回收或积分，也可以问减少浪费的方法。`,
    fromGuide: (title: string) => `摘自指南《${title}》：`,
    toImprove: (title: string) => `想再降低，可参考《${title}》：`,
    moreFrom: (title: string) => `《${title}》的更多内容：`,
    allDone: (title: string) => `《${title}》的内容就这些。想了解别的主题吗？`,
    forYou: '您家的情况：',
    unknown: (n: number) => `这方面我暂时没有指南。我可以根据您的用量和 ${n} 篇节约指南，解答用电、用水、回收、厨余和塑料的问题。`,
  },
}

const unitFor = (lang: Lang) => (lang === 'ms' ? 'kWj' : lang === 'zh' ? '度' : 'kWh')
/** Chinese sentences run on without a space after the full stop. */
const gap = (lang: Lang) => (lang === 'zh' ? '' : ' ')

const TOPIC_OF: Partial<Record<Intent, ArticleTopic>> = {
  electricity: 'electricity',
  bill: 'electricity',
  water: 'water',
  recycling: 'waste',
}

// ── Personal facts ───────────────────────────────────────────────────────────

function electricityLines(c: CoachContext, withBill = true): string[] {
  const S = say[c.lang]
  const e = c.s.electricity
  if (e.projected === undefined) return [S.noData]
  const change =
    e.changeVsLast === undefined ? '' : e.changeVsLast <= 0 ? S.changeDown(pct(e.changeVsLast, c.lang)) : S.changeUp(pct(e.changeVsLast, c.lang))
  const diff = formatNumber(Math.abs(e.target - e.projected), c.lang)
  const status = e.onTrack ? S.onTarget(diff, unitFor(c.lang)) : S.overTarget(diff, unitFor(c.lang))
  return [
    S.elecPace(formatNumber(e.projected, c.lang), change),
    withBill ? `${status}${gap(c.lang)}${S.bill(formatRM(electricityBill(e.projected), c.lang))}` : status,
  ]
}

function waterLines(c: CoachContext, withReport = true): string[] {
  const S = say[c.lang]
  const a = c.s.alerts[0]
  if (a) {
    const line = S.waterAlert(formatDate(a.date, c.lang), formatNumber(a.litres, c.lang), formatNumber(a.litres / a.typical, c.lang, 1))
    return withReport ? [line, S.waterReport] : [line]
  }
  const w = c.s.water
  if (w.projected === undefined) return [S.noData]
  const perPerson = (w.projected * 1000) / 30.4 / Math.max(1, c.household)
  return [S.waterOk(formatNumber(w.projected, c.lang, 1), formatNumber(w.target, c.lang, 1)), S.perPerson(formatNumber(perPerson, c.lang))]
}

function recyclingLines(c: CoachContext, withBest = true): string[] {
  const S = say[c.lang]
  const r = c.s.recycling
  const line = S.recycling(formatNumber(r.verifiedKg, c.lang, 1), pct(Math.min(r.progress, 9.99), c.lang), formatNumber(r.target, c.lang))
  return withBest ? [line, S.recyclingBest(POINTS_PER_KG.ewaste)] : [line]
}

/** One short personal line to close an advice answer. */
function personalLine(topic: ArticleTopic, c: CoachContext): string {
  if (topic === 'electricity') return electricityLines(c, false).join(gap(c.lang))
  if (topic === 'water') return waterLines(c, false)[0]
  return recyclingLines(c, false)[0]
}

// ── Guides ───────────────────────────────────────────────────────────────────

/** How far into each guide this conversation has already gone. */
function progressIn(history: ChatMessage[]) {
  const shown = new Map<string, number>()
  for (const m of history) if (m.cursor) shown.set(m.cursor.id, Math.max(shown.get(m.cursor.id) ?? 0, m.cursor.next))
  return shown
}

function citedIn(history: ChatMessage[]) {
  return new Set(history.flatMap((m) => m.sources ?? []))
}

function guidePoints(a: Article, start: number, count: number, lang: Lang) {
  const from = start >= a.points.length ? 0 : start
  const slice = a.points.slice(from, from + count)
  return { lines: slice.map((p) => `• ${pick(p, lang)}`), next: from + slice.length }
}

function followUps(c: CoachContext, history: ChatMessage[], opts: { cursor?: ChatMessage['cursor']; topic?: ArticleTopic; askData?: boolean }) {
  const t = makeT(c.lang)
  const out: FollowUp[] = []
  const a = opts.cursor && articleById(opts.cursor.id)
  if (a && opts.cursor!.next < a.points.length) out.push({ label: t('coach.f.more'), more: true })
  if (opts.topic) {
    const cited = citedIn(history)
    if (a) cited.add(a.id)
    for (const r of ARTICLES.filter((x) => x.topic === opts.topic && !cited.has(x.id)).slice(0, 2)) out.push({ label: pick(r.title, c.lang), focus: r.id })
    if (opts.askData) out.push({ label: t(`coach.f.${opts.topic}`) })
  }
  return out
}

/** Lead with the guide, then tie it back to the household's own numbers. */
function adviceReply(a: Article, c: CoachContext, history: ChatMessage[]): CoachReply {
  const S = say[c.lang]
  const { lines, next } = guidePoints(a, progressIn(history).get(a.id) ?? 0, 3, c.lang)
  const cursor = { id: a.id, next }
  return {
    text: [[S.fromGuide(pick(a.title, c.lang)), ...lines].join('\n'), `${S.forYou}${gap(c.lang)}${personalLine(a.topic, c)}`].join('\n\n'),
    sources: [a.id],
    cursor,
    followUps: followUps(c, history, { cursor, topic: a.topic, askData: true }),
  }
}

/** Lead with the household's numbers, then add two points from the most relevant guide. */
function dataReply(facts: string[], a: Article, c: CoachContext, history: ChatMessage[]): CoachReply {
  const S = say[c.lang]
  const { lines, next } = guidePoints(a, progressIn(history).get(a.id) ?? 0, 2, c.lang)
  const cursor = { id: a.id, next }
  return {
    text: [facts.join('\n'), [S.toImprove(pick(a.title, c.lang)), ...lines].join('\n')].join('\n\n'),
    sources: [a.id],
    cursor,
    followUps: followUps(c, history, { cursor, topic: a.topic }),
  }
}

function defaultGuide(intent: Intent, c: CoachContext): Article {
  if (intent === 'water') return articleById(c.s.alerts.length ? 'leaks' : 'bathroom')!
  if (intent === 'recycling') return articleById('recycle-right')!
  return articleById('aircon')!
}

export function localReply(text: string, c: CoachContext, history: ChatMessage[] = [], opts: AskOptions = {}): CoachReply {
  const S = say[c.lang]
  const t = makeT(c.lang)
  const q = text.trim()

  if (opts.focus) {
    const a = articleById(opts.focus)
    if (a) return adviceReply(a, c, history)
  }

  const intent = opts.more ? 'more' : detectIntent(q)

  if (intent === 'more') {
    const last = [...history].reverse().find((m) => m.cursor)?.cursor
    const a = last && articleById(last.id)
    if (a && last.next < a.points.length) {
      const { lines, next } = guidePoints(a, last.next, 3, c.lang)
      const cursor = { id: a.id, next }
      return {
        text: [S.moreFrom(pick(a.title, c.lang)), ...lines].join('\n'),
        sources: [a.id],
        cursor,
        followUps: followUps(c, history, { cursor, topic: a.topic, askData: true }),
      }
    }
    if (a) return { text: S.allDone(pick(a.title, c.lang)), followUps: followUps(c, history, { cursor: last, topic: a.topic }) }
  }

  const hits = searchArticles(q)
  const topic = TOPIC_OF[intent]
  const top = hits[0]

  // An advice question, or one that only the library can answer: lead with the guide.
  if (top && (HOW_TO.test(q) || intent === 'unknown' || !ABOUT_ME.test(q))) return adviceReply(top, c, history)

  // Otherwise answer from their numbers, and quote the best guide on the same topic. If that guide
  // has nearly run out of new points in this chat, move on to one the resident hasn't seen yet.
  const preferred = top && top.topic === topic ? top : defaultGuide(intent, c)
  const shown = progressIn(history)
  const fresh = (a: Article) => (shown.get(a.id) ?? 0) < a.points.length - 1
  const guide = fresh(preferred) ? preferred : (ARTICLES.find((a) => a.topic === preferred.topic && fresh(a)) ?? preferred)
  switch (intent) {
    case 'electricity':
      return dataReply(electricityLines(c), guide, c, history)
    case 'water':
      return dataReply(waterLines(c), guide, c, history)
    case 'recycling':
      return dataReply(recyclingLines(c), guide, c, history)
    case 'bill': {
      const e = c.s.electricity
      const base = e.projected ?? e.baseline
      const save = electricityBill(base) - electricityBill(base * 0.9)
      return dataReply([S.bill(formatRM(electricityBill(base), c.lang)), S.billSave(formatRM(save, c.lang))], guide, c, history)
    }
    case 'points':
      return {
        text: [S.points(formatNumber(c.s.balance, c.lang), formatNumber(c.rewardsFrom, c.lang)), S.pointsHow, S.recyclingBest(POINTS_PER_KG.ewaste)].join('\n'),
        followUps: [{ label: pick(articleById('ewaste-oil')!.title, c.lang), focus: 'ewaste-oil' }, { label: t('coach.f.waste') }],
      }
    case 'greeting':
      return { text: S.greeting(c.name), followUps: starterFollowUps(c) }
    case 'overview':
    case 'more':
      return {
        text: [electricityLines(c).join('\n'), waterLines(c, false).join('\n'), recyclingLines(c, false).join('\n')].join('\n\n'),
        followUps: [{ label: t('coach.s.bill') }, ...starterFollowUps(c).slice(0, 2)],
      }
    default:
      return { text: S.unknown(ARTICLES.length), followUps: starterFollowUps(c) }
  }
}

/** Guides worth offering when the conversation has no topic yet. */
function starterFollowUps(c: CoachContext): FollowUp[] {
  const first = c.s.alerts.length ? 'leaks' : 'aircon'
  return [first, 'food-waste', 'plastic'].map((id) => ({ label: pick(articleById(id)!.title, c.lang), focus: id }))
}

/** One short sentence for the home screen: the single most useful thing right now, and where to act on it. */
export function homeInsight(c: CoachContext, opts: { skipAlerts?: boolean } = {}): { text: string; to: string } {
  const t = makeT(c.lang)
  const { alerts, electricity: e, recycling: r } = c.s
  const kwh = (v: number) => `${formatNumber(Math.abs(v), c.lang)} ${t('common.kwh')}`
  // Home shows a leak as its own warning row, so it can ask for the next most useful thing instead.
  if (alerts.length && !opts.skipAlerts) return { text: t('insight.leak', { date: formatDate(alerts[0].date, c.lang) }), to: '/track/water' }
  if (e.onTrack === false && e.projected !== undefined)
    return { text: t('insight.elecOver', { v: kwh(e.projected - e.target) }), to: '/track/electricity' }
  if (r.progress < 0.5)
    return { text: t('insight.recycling', { v: `${formatNumber(r.target - r.verifiedKg, c.lang, 1)} ${t('common.kg')}` }), to: '/track/recycling' }
  return { text: t('insight.elecOk', { v: kwh(e.target - (e.projected ?? e.target)) }), to: '/track/electricity' }
}

export async function askCoach(message: string, history: ChatMessage[], c: CoachContext, opts: AskOptions = {}): Promise<CoachReply> {
  if (COACH_ENDPOINT) {
    const focus = opts.focus && articleById(opts.focus)
    const guides = focus ? [focus] : searchArticles(message)
    try {
      const res = await fetch(COACH_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history: history.map(({ role, text }) => ({ role, text })),
          lang: c.lang,
          context: {
            household: c.household,
            electricity: c.s.electricity,
            water: c.s.water,
            recycling: c.s.recycling,
            alerts: c.s.alerts,
            points: c.s.balance,
          },
          knowledge: guides.map((a) => ({
            title: pick(a.title, c.lang),
            source: a.source,
            summary: pick(a.summary, c.lang),
            points: a.points.map((p) => pick(p, c.lang)),
          })),
        }),
      })
      if (res.ok) {
        const data = (await res.json()) as { reply?: string }
        if (data.reply) return { text: data.reply, sources: guides.map((a) => a.id) }
      }
    } catch {
      // Network or server issue — fall through to the on-device coach.
    }
  }
  // A short pause so the reply reads as considered rather than instant.
  await new Promise((r) => setTimeout(r, 900))
  return localReply(message, c, history, opts)
}
