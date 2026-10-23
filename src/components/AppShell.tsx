import { ChartColumn, Gift, House, MessagesSquare, Settings, Users, Wrench } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import type { DictKey } from '../i18n'
import { formatNumber } from '../lib/dates'
import { useApp } from '../store'
import { cx } from './ui'

interface NavItem {
  to: string
  key: DictKey
  icon: ReactNode
}

const MAIN: NavItem[] = [
  { to: '/', key: 'nav.home', icon: <House size={22} /> },
  { to: '/track', key: 'nav.track', icon: <ChartColumn size={22} /> },
  { to: '/rewards', key: 'nav.rewards', icon: <Gift size={22} /> },
  { to: '/community', key: 'nav.community', icon: <Users size={22} /> },
  { to: '/services', key: 'nav.services', icon: <Wrench size={22} /> },
]

const EXTRA: NavItem[] = [
  { to: '/coach', key: 'nav.coach', icon: <MessagesSquare size={22} /> },
  { to: '/settings', key: 'nav.settings', icon: <Settings size={22} /> },
]

function Wordmark({ onSign = false }: { onSign?: boolean }) {
  const { t } = useApp()
  return (
    <span className="flex items-center gap-2.5">
      <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={32} height={32} className="size-8 rounded-sm" />
      <span className="leading-tight">
        <span className="legend block font-display text-lg">{t('app.name')}</span>
        <span className={cx('block text-xs', onSign ? 'text-on-sign/80' : 'text-muted')}>{t('app.township')}</span>
      </span>
    </span>
  )
}

export function AppShell() {
  const { t, summaries, lang, state } = useApp()
  const { pathname } = useLocation()

  // Every page opens at the top, and tapping the tab you're already on scrolls back up too.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 })
  }, [pathname])
  const toTop = () => window.scrollTo({ top: 0, left: 0 })
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

  return (
    <div className="min-h-dvh">
      {/* Desktop side rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sign px-4 py-6 text-on-sign lg:flex">
        <div className="px-2">
          <Wordmark onSign />
        </div>
        <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
          {[...MAIN, ...EXTRA].map((item) => (
            <NavLink onClick={toTop}
              key={item.to}
              to={item.to}
              className={cx(
                'flex min-h-11 items-center gap-3 rounded-md px-3 font-semibold no-wrap',
                'transition-colors duration-(--dur-micro) ease-out',
                isActive(item.to) ? 'bg-on-sign text-sign' : 'text-on-sign/90 hover:bg-road/30',
              )}
            >
              {item.icon}
              {t(item.key)}
            </NavLink>
          ))}
        </nav>
        <NavLink onClick={toTop} to="/rewards" className="sign-rule mt-auto rounded-md bg-road/35 p-5 transition-colors duration-(--dur-micro) ease-out hover:bg-road/55">
          <span className="block text-sm text-on-sign/80">{t('home.points')}</span>
          <span className="legend font-display text-2xl num">{formatNumber(summaries.balance, lang)}</span>
          <span className="ml-1 text-sm text-on-sign/80">{t('common.pts')}</span>
        </NavLink>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-rule bg-paper-2 px-4 py-2 lg:hidden">
        <Wordmark />
        <div className="flex items-center">
          <NavLink onClick={toTop}
            to="/coach"
            aria-label={t('nav.coach')}
            title={t('nav.coach')}
            className="grid size-11 place-items-center rounded-md text-ink-2 hover:bg-paper-3"
          >
            <MessagesSquare size={22} />
          </NavLink>
          <NavLink onClick={toTop}
            to="/settings"
            aria-label={t('nav.settings')}
            className="ml-1 grid size-10 place-items-center rounded-md bg-sign font-display font-extrabold text-on-sign"
          >
            {state.profile.name.charAt(0)}
          </NavLink>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pb-32 pt-8 sm:px-8 lg:pb-16 lg:pl-[calc(16rem+3.5rem)] lg:pr-14 lg:pt-14">
        <Outlet />
      </main>

      {/* Mobile bottom tabs */}
      <nav
        aria-label="Main"
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-rule bg-paper-2 px-1 pt-1.5 lg:hidden"
      >
        {MAIN.map((item) => {
          const active = isActive(item.to)
          return (
            <NavLink onClick={toTop}
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={cx('flex min-w-0 flex-col items-center gap-0.5 pb-1 text-[0.7rem] font-semibold', active ? 'text-sign-strong' : 'text-muted')}
            >
              <span
                className={cx(
                  'grid h-8 w-14 place-items-center rounded-md transition-colors duration-(--dur-short) ease-out',
                  active && 'bg-sign text-on-sign',
                )}
              >
                {item.icon}
              </span>
              <span className="max-w-full truncate">{t(item.key)}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
