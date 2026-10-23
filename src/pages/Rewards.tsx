import { Check, CircleCheck, Coffee, Copy, Gift, Store, Ticket, Users } from 'lucide-react'
import { useState } from 'react'
import { BrandLayers, Button, Card, CountUp, cx, EmptyState, IconChip, PageHeader, Progress, Segmented, Sheet, type Tone } from '../components/ui'
import type { DictKey } from '../i18n'
import { formatDate, formatMonth, formatNumber } from '../lib/dates'
import { useApp } from '../store'
import type { LedgerEntry, LedgerKind, Reward, RewardCategory } from '../types'

type Tab = 'catalogue' | 'mine' | 'history'
const CATS: (RewardCategory | 'all' | 'can')[] = ['all', 'can', 'food', 'shop', 'community', 'other']
const LEDGER_FILTERS = ['all', 'recycling', 'electricity', 'water', 'redeem'] as const
const CAT_ICON: Record<RewardCategory, React.ReactNode> = {
  food: <Coffee size={20} />,
  shop: <Store size={20} />,
  community: <Users size={20} />,
  other: <Gift size={20} />,
}

// Categories take the brand's warm layers so the catalogue reads as one family.
const CAT_TONE: Record<RewardCategory, Tone> = { food: 'sun', shop: 'power', community: 'brand', other: 'leaf' }

/** Copies a voucher code. The button's own label confirms it, so no toast is needed. */
function CopyCode({ code }: { code: string }) {
  const { t } = useApp()
  const [copied, setCopied] = useState(false)
  return (
    <Button
      size="sm"
      variant="ghost"
      icon={copied ? <Check size={16} /> : <Copy size={16} />}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code)
          setCopied(true)
          setTimeout(() => setCopied(false), 2500)
        } catch {
          // Clipboard blocked (insecure origin or permissions); the code stays visible to copy by hand.
        }
      }}
    >
      {copied ? t('rewards.copied') : t('rewards.copy')}
    </Button>
  )
}

function voucherCode(reward: Reward) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const tail = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `${reward.id.replace('rw-', '').slice(0, 4).toUpperCase()}-${tail}`
}

export default function Rewards() {
  const { t, lang, L, state, summaries, dispatch } = useApp()
  const [tab, setTab] = useState<Tab>('catalogue')
  const [cat, setCat] = useState<RewardCategory | 'all' | 'can'>('all')
  const [kind, setKind] = useState<(typeof LEDGER_FILTERS)[number]>('all')
  const [selected, setSelected] = useState<Reward>()
  const [issued, setIssued] = useState<string>()
  const balance = summaries.balance
  const rewardById = (id: string) => state.rewards.find((r) => r.id === id)
  const next = [...state.rewards].sort((a, b) => a.cost - b.cost).find((r) => r.cost > balance)
  const kindTotal = (k: LedgerKind | 'all') =>
    state.ledger.filter((l) => (k === 'all' ? l.amount > 0 : l.kind === k)).reduce((a, l) => a + l.amount, 0)

  const ledgerLabel = (l: LedgerEntry) => {
    const note =
      l.kind === 'recycling'
        ? t(`material.${l.note}` as DictKey)
        : l.kind === 'redeem'
          ? L(rewardById(l.note)?.title ?? { en: '', ms: '', zh: '' })
          : l.kind === 'electricity' || l.kind === 'water'
            ? formatMonth(l.note, lang, 'long')
            : ''
    return t(`ledger.${l.kind}`, { note })
  }

  const redeem = () => {
    if (!selected) return
    const code = voucherCode(selected)
    dispatch({ type: 'redeem', rewardId: selected.id, code })
    setIssued(code)
  }

  const closeSheet = () => {
    setSelected(undefined)
    setIssued(undefined)
  }

  return (
    <div>
      <PageHeader title={t('nav.rewards')} />

      <section className="relative mb-10 flex flex-col gap-3 overflow-hidden rounded-lg bg-hero p-6 text-on-hero shadow-lift sm:p-8">
        <BrandLayers />
        <div className="relative">
          <p className="text-sm text-muted">{t('rewards.balance')}</p>
          <p className="mt-2 flex items-baseline gap-2">
            <CountUp
              value={balance}
              format={(v) => formatNumber(Math.round(v), lang)}
              className="font-display text-[2.75rem] font-semibold leading-none text-brand"
            />
            <span className="text-muted">{t('common.pts')}</span>
          </p>
        </div>
        <p className="relative text-sm text-muted num">{t('home.earnedThisMonth', { n: formatNumber(summaries.earnedThisMonth, lang) })}</p>
        {next && (
          <div className="relative mt-3 max-w-sm">
            <p className="text-sm text-ink-2 num">{t('home.nextReward', { n: formatNumber(next.cost - balance, lang), title: L(next.title) })}</p>
            <Progress value={balance / next.cost} tone="brand" label={L(next.title)} className="mt-2" />
          </div>
        )}
        {!next && (
          <button
            onClick={() => {
              setTab('catalogue')
              setCat('can')
            }}
            className="relative mt-3 self-start text-sm font-medium text-brand hover:underline num"
          >
            {t('home.readyCount', { n: state.rewards.length })}
          </button>
        )}
      </section>

      <Segmented<Tab>
        label={t('nav.rewards')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'catalogue', label: t('rewards.catalogue') },
          { value: 'mine', label: t('rewards.mine') },
          { value: 'history', label: t('rewards.history') },
        ]}
      />

      {tab === 'catalogue' && (
        <>
          <div className="scroll-x -mx-5 mb-6 flex gap-2 px-5 sm:mx-0 sm:px-0" role="group" aria-label={t('rewards.catalogue')}>
            {CATS.map((c) => (
              <button
                key={c}
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={cx(
                  'min-h-9 shrink-0 rounded-full border px-4 text-sm font-medium no-wrap transition-colors duration-(--dur-micro) ease-out',
                  cat === c ? 'border-brand bg-brand-soft text-brand' : 'border-rule bg-paper-2 hover:bg-paper-3',
                )}
              >
                {c === 'all' ? t('rewards.all') : c === 'can' ? t('rewards.canRedeem') : t(`cat.${c}`)}
              </button>
            ))}
          </div>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {state.rewards
              .filter((r) => cat === 'all' || (cat === 'can' ? r.cost <= balance : r.category === cat))
              .map((r) => {
                const short = r.cost - balance
                return (
                  <Card key={r.id} as="li" className="flex flex-col">
                    <div className="flex items-start gap-4">
                      <IconChip tone={CAT_TONE[r.category]}>{CAT_ICON[r.category]}</IconChip>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold">{L(r.title)}</h3>
                        <p className="mt-0.5 text-sm text-muted">{r.partner}</p>
                      </div>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                      <span className="font-display text-lg font-semibold num">
                        {formatNumber(r.cost, lang)} <span className="text-sm font-normal text-muted">{t('common.pts')}</span>
                      </span>
                      {short > 0 ? (
                        <span className="w-28 text-right text-sm text-muted num">
                          {t('rewards.needMore', { n: formatNumber(short, lang) })}
                          <Progress value={balance / r.cost} tone="sun" label={L(r.title)} className="mt-1.5" />
                        </span>
                      ) : (
                        <Button size="sm" onClick={() => setSelected(r)}>
                          {t('rewards.redeem')}
                        </Button>
                      )}
                    </div>
                  </Card>
                )
              })}
          </ul>
        </>
      )}

      {tab === 'mine' &&
        (state.redemptions.length === 0 ? (
          <EmptyState>{t('rewards.noVouchers')}</EmptyState>
        ) : (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
            {state.redemptions.map((red) => {
              const r = rewardById(red.rewardId)
              if (!r) return null
              return (
                <Card key={red.id} as="li">
                  <div className="flex items-start gap-3">
                    <IconChip tone="leaf">
                      <Ticket size={20} />
                    </IconChip>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold">{L(r.title)}</h3>
                      <p className="text-sm text-muted">
                        {r.partner} · {t('rewards.redeemedOn', { date: formatDate(red.date, lang) })}
                      </p>
                    </div>
                  </div>
                  <p className="mt-6 rounded-md border border-dashed border-rule bg-paper-3 py-4 text-center font-display text-xl font-semibold tracking-[0.12em] num">
                    {red.code}
                  </p>
                  <div className="mt-3 flex justify-end">
                    <CopyCode code={red.code} />
                  </div>
                </Card>
              )
            })}
          </ul>
        ))}

      {tab === 'history' && (
        <>
          <div className="scroll-x -mx-5 mb-6 flex gap-2 px-5 sm:mx-0 sm:px-0" role="group" aria-label={t('rewards.history')}>
            {LEDGER_FILTERS.map((k) => {
              const total = kindTotal(k)
              return (
                <button
                  key={k}
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                  className={cx(
                    'flex min-h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium no-wrap transition-colors duration-(--dur-micro) ease-out',
                    kind === k ? 'border-brand bg-brand-soft text-brand' : 'border-rule bg-paper-2 hover:bg-paper-3',
                  )}
                >
                  {k === 'all' ? t('rewards.all') : k === 'redeem' ? t('rewards.redeemed') : t(`track.${k}`)}
                  <span className={cx('num', kind === k ? 'text-brand' : 'text-muted')}>
                    {total >= 0 ? '+' : '−'}
                    {formatNumber(Math.abs(total), lang)}
                  </span>
                </button>
              )
            })}
          </div>
          <Card>
            <ul className="divide-y divide-rule-2">
              {state.ledger
                .filter((l) => kind === 'all' || l.kind === kind)
                .slice(0, 40)
                .map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate font-medium">{ledgerLabel(l)}</p>
                  <p className="text-sm text-muted">{formatDate(l.date, lang)}</p>
                </div>
                <span className={cx('font-semibold num', l.amount >= 0 ? 'text-leaf' : 'text-ink-2')}>
                  {l.amount >= 0 ? '+' : '−'}
                  {formatNumber(Math.abs(l.amount), lang)}
                </span>
              </li>
            ))}
            </ul>
          </Card>
        </>
      )}

      <Sheet
        open={!!selected}
        onClose={closeSheet}
        title={issued ? t('rewards.ready') : selected ? t('rewards.confirmTitle', { title: L(selected.title) }) : ''}
      >
        {selected && !issued && (
          <div>
            <p className="text-sm text-muted">{selected.partner}</p>
            <p className="mt-1 text-ink-2">{L(selected.description)}</p>
            <p className="mt-6 text-ink-2">{t('rewards.confirmBody', { cost: formatNumber(selected.cost, lang) })}</p>
            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={closeSheet}>
                {t('common.cancel')}
              </Button>
              <Button onClick={redeem}>{t('rewards.redeem')}</Button>
            </div>
          </div>
        )}
        {selected && issued && (
          <div className="text-center">
            <CircleCheck size={44} className="mx-auto text-leaf" aria-hidden />
            <p className="mt-3 text-ink-2">{t('rewards.showCode', { partner: selected.partner })}</p>
            <p className="uncover mt-4 rounded-md border border-dashed border-rule bg-paper-3 py-4 font-display text-2xl font-semibold tracking-[0.12em] num">
              {issued}
            </p>
            <div className="mt-2 flex justify-center">
              <CopyCode code={issued} />
            </div>
            <Button
              className="mt-6"
              onClick={() => {
                closeSheet()
                setTab('mine')
              }}
            >
              {t('common.done')}
            </Button>
          </div>
        )}
      </Sheet>
    </div>
  )
}
