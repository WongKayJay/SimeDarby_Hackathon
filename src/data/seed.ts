/**
 * Demo data for the prototype. Everything is generated relative to today so the app always
 * looks current. Partners, places and people here are samples, not real businesses.
 */
import { pointsForDeposit, sum, utilityPoints } from '../lib/calc'
import { addMonths, dayKey, monthKey } from '../lib/dates'
import type {
  AppState,
  Challenge,
  DailyReading,
  Deposit,
  Group,
  LedgerEntry,
  Material,
  MonthReading,
  PropertyArea,
  Reward,
  ServiceRequest,
  Station,
} from '../types'

export const STATE_VERSION = 2

// Small deterministic PRNG so demo numbers are stable between reloads.
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d

const stations: Station[] = [
  { id: 'st-a', name: 'Smart bin · Elmina Green Seven guardhouse', code: 'SB-EG7' },
  { id: 'st-hub', name: 'Recycling hub · City of Elmina community centre', code: 'RH-ELM' },
  { id: 'st-club', name: 'Drop-off point · Kanopi Residences lobby', code: 'DP-KNP' },
]

const rewards: Reward[] = [
  {
    id: 'rw-kopi',
    category: 'food',
    cost: 150,
    partner: 'Morning Brew Café',
    title: { en: 'Free kopi-o', ms: 'Kopi-o percuma', zh: '免费咖啡乌一杯' },
    description: {
      en: 'One hot or iced kopi-o. Show the voucher code at the counter.',
      ms: 'Satu kopi-o panas atau ais. Tunjukkan kod baucar di kaunter.',
      zh: '一杯热或冰咖啡乌。在柜台出示兑换码即可。',
    },
  },
  {
    id: 'rw-meal',
    category: 'food',
    cost: 500,
    partner: 'Kedai Makan Elmina',
    title: { en: 'RM5 meal voucher', ms: 'Baucar makan RM5', zh: 'RM5 餐饮券' },
    description: {
      en: 'RM5 off any meal. Valid for 30 days.',
      ms: 'Potongan RM5 untuk sebarang hidangan. Sah selama 30 hari.',
      zh: '任何餐点减 RM5，30 天内有效。',
    },
  },
  {
    id: 'rw-grocery',
    category: 'food',
    cost: 1000,
    partner: 'Pasar Mini Hijau',
    title: { en: 'RM10 grocery voucher', ms: 'Baucar barangan runcit RM10', zh: 'RM10 杂货券' },
    description: {
      en: 'RM10 off groceries with a minimum spend of RM30.',
      ms: 'Potongan RM10 dengan perbelanjaan minimum RM30.',
      zh: '消费满 RM30 减 RM10。',
    },
  },
  {
    id: 'rw-hardware',
    category: 'shop',
    cost: 300,
    partner: 'Hardware & Home',
    title: { en: '15% off energy savers', ms: 'Diskaun 15% barangan jimat tenaga', zh: '节能产品 85 折' },
    description: {
      en: 'LED bulbs, tap aerators and smart plugs. One use per household.',
      ms: 'Mentol LED, pengudara paip dan plag pintar. Sekali guna bagi setiap isi rumah.',
      zh: '适用于 LED 灯泡、节水龙头起泡器与智能插座。每户限用一次。',
    },
  },
  {
    id: 'rw-bottle',
    category: 'shop',
    cost: 400,
    partner: 'EcoMart',
    title: { en: 'RM8 off a reusable bottle', ms: 'Potongan RM8 botol guna semula', zh: '环保水瓶减 RM8' },
    description: {
      en: 'Any stainless steel or glass bottle in store.',
      ms: 'Sebarang botol keluli tahan karat atau kaca di kedai.',
      zh: '店内任何不锈钢或玻璃水瓶适用。',
    },
  },
  {
    id: 'rw-compost',
    category: 'community',
    cost: 200,
    partner: 'Township Green Team',
    title: { en: 'Composting workshop seat', ms: 'Tempat bengkel kompos', zh: '堆肥工作坊名额' },
    description: {
      en: 'Saturday morning at the community garden. Starter kit included.',
      ms: 'Pagi Sabtu di taman komuniti. Termasuk kit permulaan.',
      zh: '周六上午于社区花园举行，附赠入门工具包。',
    },
  },
  {
    id: 'rw-plot',
    category: 'community',
    cost: 600,
    partner: 'Community Garden',
    title: { en: 'Garden plot for a month', ms: 'Plot kebun selama sebulan', zh: '社区菜园地块一个月' },
    description: {
      en: 'A raised bed of your own, with shared tools and water.',
      ms: 'Batas tanaman sendiri, dengan peralatan dan air dikongsi.',
      zh: '专属一块高架种植床，共享工具与用水。',
    },
  },
  {
    id: 'rw-tree',
    category: 'other',
    cost: 800,
    partner: 'Township Parks',
    title: { en: 'Plant a tree in your name', ms: 'Tanam pokok atas nama anda', zh: '以您的名义种一棵树' },
    description: {
      en: 'Planted at the next park planting day, with a name tag.',
      ms: 'Ditanam pada hari penanaman taman seterusnya, dengan tanda nama.',
      zh: '于下一次公园植树日种下，并挂上名牌。',
    },
  },
  {
    id: 'rw-hall',
    category: 'other',
    cost: 700,
    partner: 'Township Management',
    title: { en: '2-hour hall booking', ms: 'Tempahan dewan 2 jam', zh: '礼堂租用 2 小时' },
    description: {
      en: 'Free booking of the multipurpose hall on a weekday.',
      ms: 'Tempahan percuma dewan serba guna pada hari bekerja.',
      zh: '平日免费租用多功能礼堂。',
    },
  },
]

const groups: Group[] = [
  {
    id: 'gr-compost',
    name: { en: 'Composting Club', ms: 'Kelab Kompos', zh: '堆肥俱乐部' },
    description: {
      en: 'Turn kitchen scraps into soil for the community garden.',
      ms: 'Tukar sisa dapur menjadi tanah untuk taman komuniti.',
      zh: '把厨余变成社区花园的肥沃土壤。',
    },
    members: 46,
    joined: true,
    nextMeet: { date: '', place: 'Community garden' },
  },
  {
    id: 'gr-garden',
    name: { en: 'Urban Gardeners', ms: 'Pekebun Bandar', zh: '城市园丁' },
    description: {
      en: 'Grow herbs and vegetables on balconies and shared plots.',
      ms: 'Tanam herba dan sayur di balkoni dan plot bersama.',
      zh: '在阳台和共享地块种植香草与蔬菜。',
    },
    members: 88,
    joined: false,
    nextMeet: { date: '', place: 'Elmina Central Park' },
  },
  {
    id: 'gr-repair',
    name: { en: 'Repair Café', ms: 'Kafe Baiki', zh: '维修咖啡馆' },
    description: {
      en: 'Bring a broken fan, kettle or bag. Volunteers help you fix it.',
      ms: 'Bawa kipas, cerek atau beg yang rosak. Sukarelawan bantu membaikinya.',
      zh: '带上坏掉的风扇、水壶或包包，志愿者帮您修好。',
    },
    members: 31,
    joined: false,
    nextMeet: { date: '', place: 'Multipurpose hall' },
  },
  {
    id: 'gr-cycle',
    name: { en: 'Cycle to School', ms: 'Berbasikal ke Sekolah', zh: '骑车上学' },
    description: {
      en: 'Parents and kids riding together on weekday mornings.',
      ms: 'Ibu bapa dan anak-anak berbasikal bersama pada pagi hari bekerja.',
      zh: '家长与孩子在平日早晨结伴骑车上学。',
    },
    members: 24,
    joined: false,
    nextMeet: { date: '', place: 'Elmina Green Seven guardhouse' },
  },
  {
    id: 'gr-kitchen',
    name: { en: 'Zero-Waste Kitchen', ms: 'Dapur Sifar Sisa', zh: '零浪费厨房' },
    description: {
      en: 'Swap recipes for leftovers and share bulk-buy runs.',
      ms: 'Kongsi resipi lebihan makanan dan pembelian pukal.',
      zh: '分享剩菜食谱，一起团购散装食材。',
    },
    members: 59,
    joined: false,
    nextMeet: { date: '', place: 'Online' },
  },
]

/** Sime Darby Property residential developments (landed and high-rise) taking part in the demo. */
export const AREAS: PropertyArea[] = [
  { name: 'Elmina Green Seven', township: 'City of Elmina', kind: 'landed' },
  { name: 'Elmina Green Six', township: 'City of Elmina', kind: 'landed' },
  { name: 'The Nine, Elmina Green', township: 'City of Elmina', kind: 'landed' },
  { name: 'Elmina Ridge 2', township: 'City of Elmina', kind: 'landed' },
  { name: 'Ilham Residence 3', township: 'City of Elmina', kind: 'landed' },
  { name: 'Kanopi Residences', township: 'Elmina City Centre', kind: 'highrise' },
  { name: 'Triara Residences', township: 'Ara Damansara', kind: 'highrise' },
  { name: 'Serasi Residences', township: 'Putra Heights', kind: 'highrise' },
  { name: 'Park One Melawati', township: 'Melawati', kind: 'highrise' },
  { name: 'Serenia Anira', township: 'Serenia City', kind: 'landed' },
  { name: 'Nadira 3', township: 'Bandar Bukit Raja', kind: 'landed' },
]

export const areaInfo = (name: string) => AREAS.find((a) => a.name === name)

function buildChallenges(today: Date): Challenge[] {
  const month = monthKey(today)
  // Sample household counts per development. Only area totals are ever shown.
  const households: Record<string, number> = {
    'Elmina Green Seven': 312,
    'Elmina Green Six': 286,
    'The Nine, Elmina Green': 248,
    'Elmina Ridge 2': 194,
    'Ilham Residence 3': 226,
    'Kanopi Residences': 540,
    'Triara Residences': 410,
    'Serasi Residences': 620,
    'Park One Melawati': 380,
    'Serenia Anira': 268,
    'Nadira 3': 304,
  }
  const areas = (names: string[], progress: number[]) =>
    names.map((area, j) => ({ area, progress: progress[j], households: households[area] }))
  // City of Elmina neighbourhoods, landed and high-rise side by side.
  const elmina = ['Elmina Green Seven', 'Elmina Green Six', 'The Nine, Elmina Green', 'Kanopi Residences', 'Elmina Ridge 2', 'Ilham Residence 3']
  // A wider league between Sime Darby communities in different townships.
  const league = ['Elmina Green Seven', 'Kanopi Residences', 'Triara Residences', 'Serasi Residences', 'Serenia Anira', 'Nadira 3', 'Park One Melawati']
  return [
    {
      id: 'ch-power',
      title: { en: 'Switch off 5%', ms: 'Jimat elektrik 5%', zh: '节电 5%' },
      metric: 'electricity',
      goalLabel: {
        en: 'Each City of Elmina neighbourhood uses 5% less electricity than its 3-month average',
        ms: 'Setiap kejiranan City of Elmina guna 5% kurang elektrik berbanding purata 3 bulan',
        zh: 'City of Elmina 各社区用电量比三个月平均值减少 5%',
      },
      month,
      areas: areas(elmina, [0.82, 0.64, 0.71, 0.9, 0.55, 0.6]),
      joined: true,
    },
    {
      id: 'ch-recycle',
      title: { en: '500 kg together', ms: '500 kg bersama', zh: '齐心回收 500 公斤' },
      metric: 'recycling',
      goalLabel: {
        en: 'Sime Darby communities each recycle 500 kg of verified material this month',
        ms: 'Setiap komuniti Sime Darby kitar semula 500 kg bahan disahkan bulan ini',
        zh: '各 Sime Darby 社区本月回收 500 公斤经核实的物料',
      },
      month,
      areas: areas(league, [0.58, 0.73, 0.49, 0.66, 0.61, 0.52, 0.7]),
      joined: true,
    },
    {
      id: 'ch-water',
      title: { en: 'Every drop counts', ms: 'Setiap titis bermakna', zh: '滴水珍惜' },
      metric: 'water',
      goalLabel: {
        en: 'Each City of Elmina neighbourhood uses 8% less water than its 3-month average',
        ms: 'Setiap kejiranan City of Elmina guna 8% kurang air berbanding purata 3 bulan',
        zh: 'City of Elmina 各社区用水量比三个月平均值减少 8%',
      },
      month,
      areas: areas(elmina, [0.69, 0.52, 0.77, 0.44, 0.6, 0.63]),
      joined: false,
    },
  ]
}

function buildMonths(today: Date, values: number[]): MonthReading[] {
  // values are oldest → newest completed months; the current month is tracked via daily reads.
  return values.map((value, i) => ({ month: monthKey(addMonths(today, i - values.length)), value }))
}

function buildDaily(today: Date, mean: number, spread: number, seed: number, spikes: Record<number, number> = {}) {
  const r = rng(seed)
  const out: DailyReading[] = []
  // Completed days this month only — today's reading isn't in yet.
  for (let day = 1; day < today.getDate(); day++) {
    const d = new Date(today.getFullYear(), today.getMonth(), day)
    const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.12 : 1
    const daysAgo = today.getDate() - day
    const value = spikes[daysAgo] ?? mean * weekend * (1 + (r() - 0.5) * spread)
    out.push({ date: dayKey(d), value: round(value, 1) })
  }
  return out
}

function buildDeposits(today: Date): Deposit[] {
  const r = rng(7)
  const materials: Material[] = ['paper', 'plastic', 'plastic', 'metal', 'glass', 'paper', 'oil', 'ewaste']
  const out: Deposit[] = []
  // ~2 deposits a week over the last 90 days.
  for (let daysAgo = 2; daysAgo < 90; daysAgo += 3 + Math.floor(r() * 3)) {
    const d = new Date(today)
    d.setDate(d.getDate() - daysAgo)
    d.setHours(8 + Math.floor(r() * 11), Math.floor(r() * 60))
    const material = materials[Math.floor(r() * materials.length)]
    const weightKg = round(material === 'ewaste' ? 0.8 + r() * 2 : material === 'oil' ? 0.5 + r() : 0.6 + r() * 2.4, 2)
    out.push({
      id: `dep-${daysAgo}`,
      date: d.toISOString(),
      material,
      weightKg,
      points: pointsForDeposit(material, weightKg),
      status: 'verified',
      stationId: stations[Math.floor(r() * stations.length)].id,
    })
  }
  return out.sort((a, b) => b.date.localeCompare(a.date))
}

/** Award points for each verified month that came in at or under its personalised target. */
function utilityLedger(kind: 'electricity' | 'water', months: MonthReading[], pct: number): LedgerEntry[] {
  const out: LedgerEntry[] = []
  for (let i = 3; i < months.length; i++) {
    const target = (sum(months.slice(i - 3, i).map((m) => m.value)) / 3) * (1 - pct / 100)
    const pts = utilityPoints(kind, months[i].value, target)
    if (!pts) continue
    // Credited on the 3rd of the following month, once the utility reading is verified.
    const [y, m] = months[i].month.split('-').map(Number)
    out.push({ id: `${kind}-${months[i].month}`, date: new Date(y, m, 3, 9).toISOString(), amount: pts, kind, note: months[i].month })
  }
  return out
}

function buildRequests(today: Date): ServiceRequest[] {
  const at = (daysAgo: number, h: number) => {
    const d = new Date(today)
    d.setDate(d.getDate() - daysAgo)
    d.setHours(h, 15)
    return d.toISOString()
  }
  return [
    {
      id: 'rq-1',
      ref: 'SR-24117',
      category: 'bin',
      location: 'Elmina Green Seven guardhouse recycling corner',
      description: 'Plastics bin has been full since the weekend and bags are piling up beside it.',
      createdAt: at(2, 9),
      status: 'in_progress',
      history: [
        { status: 'submitted', at: at(2, 9) },
        { status: 'assigned', at: at(2, 11) },
        { status: 'in_progress', at: at(1, 8) },
      ],
    },
    {
      id: 'rq-2',
      ref: 'SR-23980',
      category: 'leak',
      location: 'Playground tap, Elmina Green Seven',
      description: 'Tap keeps dripping even when fully closed.',
      createdAt: at(16, 18),
      status: 'resolved',
      history: [
        { status: 'submitted', at: at(16, 18) },
        { status: 'assigned', at: at(15, 10) },
        { status: 'in_progress', at: at(14, 9) },
        { status: 'resolved', at: at(14, 15) },
      ],
    },
  ]
}

export function createSeedState(today = new Date()): AppState {
  const electricityMonths = buildMonths(today, [452, 468, 441, 430, 415, 422, 447, 431, 409, 395, 380, 372])
  const waterMonths = buildMonths(today, [28.4, 27.9, 27.1, 28.2, 26.9, 27.4, 25.1, 26.5, 24.6, 26.1, 23.9, 24.8])
  const deposits = buildDeposits(today)
  const nextWeek = (days: number, h: number) => {
    const d = new Date(today)
    d.setDate(d.getDate() + days)
    d.setHours(h, 0, 0, 0)
    return d.toISOString()
  }
  const ago = (days: number) => {
    const d = new Date(today)
    d.setDate(d.getDate() - days)
    return d.toISOString()
  }

  const ledger: LedgerEntry[] = [
    ...deposits.map((d) => ({ id: `led-${d.id}`, date: d.date, amount: d.points, kind: 'recycling' as const, note: d.material })),
    ...utilityLedger('electricity', electricityMonths, 5),
    ...utilityLedger('water', waterMonths, 5),
    { id: 'led-welcome', date: ago(95), amount: 100, kind: 'welcome' as const, note: '' },
    { id: 'led-redeem-1', date: ago(20), amount: -150, kind: 'redeem' as const, note: 'rw-kopi' },
  ].sort((a, b) => b.date.localeCompare(a.date))

  return {
    version: STATE_VERSION,
    profile: {
      name: 'Farhan',
      address: 'No. 18, Elmina Green Seven, City of Elmina, Shah Alam',
      area: AREAS[0].name,
      householdSize: 4,
    },
    settings: { lang: 'en', theme: 'system', electricityTargetPct: 5, waterTargetPct: 5 },
    stations,
    deposits,
    electricity: { months: electricityMonths, daily: buildDaily(today, 11.4, 0.35, 11) },
    // One unusual day three days ago, so the leak alert has something real to flag.
    water: { months: waterMonths, daily: buildDaily(today, 780, 0.25, 23, { 3: 1460 }) },
    ledger,
    rewards,
    redemptions: [{ id: 'red-1', rewardId: 'rw-kopi', date: ago(20), code: 'KOPI-7Q4M' }],
    challenges: buildChallenges(today),
    groups: groups.map((g, i) => ({ ...g, nextMeet: { ...g.nextMeet, date: nextWeek(2 + i * 2, i % 2 ? 19 : 9) } })),
    requests: buildRequests(today),
    announcements: [
      {
        id: 'an-1',
        date: ago(1),
        tag: 'water',
        title: {
          en: 'Scheduled water interruption on Thursday',
          ms: 'Gangguan bekalan air berjadual pada hari Khamis',
          zh: '周四计划停水通知',
        },
        body: {
          en: 'Supply to Elmina Green Six and The Nine, Elmina Green will pause from 10am to 4pm for pipe works. Please store water the night before.',
          ms: 'Bekalan ke Elmina Green Six dan The Nine, Elmina Green akan terhenti dari 10 pagi hingga 4 petang untuk kerja paip. Sila simpan air pada malam sebelumnya.',
          zh: '因管道工程，Elmina Green Six 与 The Nine, Elmina Green 将于上午 10 点至下午 4 点停水，请提前一晚储水。',
        },
      },
      {
        id: 'an-2',
        date: ago(3),
        tag: 'event',
        title: {
          en: 'E-waste collection day this Saturday',
          ms: 'Hari kutipan e-sisa Sabtu ini',
          zh: '本周六电子废物回收日',
        },
        body: {
          en: 'Bring old phones, chargers and small appliances to the City of Elmina community centre, 9am to 1pm. Deposits earn 30 points per kg.',
          ms: 'Bawa telefon lama, pengecas dan perkakas kecil ke pusat komuniti City of Elmina, 9 pagi hingga 1 tengah hari. Setiap kg mendapat 30 mata.',
          zh: '请于上午 9 点至下午 1 点把旧手机、充电器和小家电带到 City of Elmina 社区中心。每公斤可得 30 积分。',
        },
      },
      {
        id: 'an-3',
        date: ago(6),
        tag: 'service',
        title: {
          en: 'New smart bin at Kanopi Residences',
          ms: 'Tong pintar baharu di Kanopi Residences',
          zh: 'Kanopi Residences 新增智能回收箱',
        },
        body: {
          en: 'The Kanopi Residences lobby now has a smart bin that weighs and verifies your deposit on the spot.',
          ms: 'Lobi Kanopi Residences kini mempunyai tong pintar yang menimbang dan mengesahkan deposit anda serta-merta.',
          zh: 'Kanopi Residences 大堂现已设置智能回收箱，可即时称重并核实您的投放。',
        },
      },
      {
        id: 'an-4',
        date: ago(12),
        tag: 'power',
        title: {
          en: 'Street lighting switched to LED',
          ms: 'Lampu jalan ditukar kepada LED',
          zh: '街灯已更换为 LED',
        },
        body: {
          en: 'All street lights in Elmina Green Seven are now LED. Report any faulty light through Services.',
          ms: 'Semua lampu jalan di Elmina Green Seven kini LED. Laporkan lampu rosak melalui Perkhidmatan.',
          zh: 'Elmina Green Seven 所有街灯已换成 LED。如发现故障，请通过“服务”报告。',
        },
      },
    ],
    dismissedAlerts: [],
  }
}
