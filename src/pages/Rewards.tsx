import { CircleCheck, Coffee, Gift, Store, Ticket, Users } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, cx, EmptyState, IconChip, PageHeader, Segmented, Sheet } from '../components/ui'
import type { DictKey } from '../i18n'
import { formatDate, formatMonth, formatNumber } from '../lib/dates'
import { useApp } from '../store'
import type { LedgerEntry, Reward, RewardCategory } from '../types'

type Tab = 'catalogue' | 'mine' | 'history'
const CATS: (RewardCategory | 'all')[] = ['all', 'food', 'shop', 'community', 'other']
const CAT_ICON: Record<RewardCategory, React.ReactNode> = {
  food: <Coffee size={20} />,
  shop: <Store size={20} />,
  community: <Users size={20} />,
  other: <Gift size={20} />,
}

function voucherCode(reward: Reward) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const tail = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `${reward.id.replace('rw-', '').slice(0, 4).toUpperCase()}-${tail}`
}

export default function Rewards() {
  const { t, lang, L, state, summaries, dispatch } = useApp()
  const [tab, setTab] = useState<Tab>('catalogue')
  const [cat, setCat] = useState<RewardCategory | 'all'>('all')
  const [selected, setSelected] = useState<Reward>()
  const [issued, setIssued] = useState<string>()
  const balance = summaries.balance
  const rewardById = (id: string) => state.rewards.find((r) => r.id === id)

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

      <section className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-lg bg-hero p-5 text-on-hero shadow-lift sm:p-6">
        <div>
          <p className="text-sm opacity-85">{t('rewards.balance')}</p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-[2.75rem] font-semibold leading-none num">{formatNumber(balance, lang)}</span>
            <span className="opacity-85">{t('common.pts')}</span>
          </p>
        </div>
        <p className="text-sm opacity-85 num">{t('home.earnedThisMonth', { n: formatNumber(summaries.earnedThisMonth, lang) })}</p>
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
          <div className="scroll-x -mx-4 mb-4 flex gap-2 px-4 sm:mx-0 sm:px-0" role="group" aria-label={t('rewards.catalogue')}>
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
                {c === 'all' ? t('rewards.all') : t(`cat.${c}`)}
              </button>
            ))}
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {state.rewards
              .filter((r) => cat === 'all' || r.category === cat)
              .map((r) => {
                const short = r.cost - balance
                return (
                  <Card key={r.id} as="li" className="flex flex-col">
                    <div className="flex items-start gap-3">
                      <IconChip tone="brand">{CAT_ICON[r.category]}</IconChip>
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold">{L(r.title)}</h3>
                        <p className="text-sm text-muted">{r.partner}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-ink-2">{L(r.description)}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                      <span className="font-display text-lg font-semibold num">
                        {formatNumber(r.cost, lang)} <span className="text-sm font-normal text-muted">{t('common.pts')}</span>
                      </span>
                      {short > 0 ? (
                        <span className="text-sm text-muted num">{t('rewards.needMore', { n: formatNumber(short, lang) })}</span>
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
          <ul className="grid gap-3 sm:grid-cols-2">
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
                  <p className="mt-4 rounded-md border border-dashed border-rule bg-paper-3 py-3 text-center font-display text-xl font-semibold tracking-[0.12em] num">
                    {red.code}
                  </p>
                </Card>
              )
            })}
          </ul>
        ))}

      {tab === 'history' && (
        <Card>
          <ul className="divide-y divide-rule-2">
            {state.ledger.slice(0, 40).map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3">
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
      )}

      <Sheet
        open={!!selected}
        onClose={closeSheet}
        title={issued ? t('rewards.ready') : selected ? t('rewards.confirmTitle', { title: L(selected.title) }) : ''}
      >
        {selected && !issued && (
          <div>
            <p className="text-ink-2">{t('rewards.confirmBody', { cost: formatNumber(selected.cost, lang) })}</p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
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
            <p className="mt-4 rounded-md border border-dashed border-rule bg-paper-3 py-4 font-display text-2xl font-semibold tracking-[0.12em] num">
              {issued}
            </p>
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
