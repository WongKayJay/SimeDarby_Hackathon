import { Monitor, Moon, RotateCcw, Sun } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, cx, PageHeader, SectionTitle, Sheet } from '../components/ui'
import { areaInfo } from '../data/seed'
import { LANG_LABELS } from '../i18n'
import { useApp } from '../store'
import type { Lang, ThemePref } from '../types'

function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string; icon?: React.ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2 sm:grid-cols-3">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx(
            'flex min-h-12 items-center gap-2.5 rounded-md border px-4 text-left font-semibold no-wrap transition-colors duration-(--dur-micro) ease-out',
            o.value === value ? 'border-sign bg-leaf-soft text-sign-strong' : 'border-rule hover:bg-paper-3',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function Settings() {
  const { t, state, dispatch } = useApp()
  const [confirmReset, setConfirmReset] = useState(false)
  const p = state.profile
  const home = areaInfo(p.area)

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader title={t('settings.title')} />

      <Card>
        <SectionTitle>{t('settings.language')}</SectionTitle>
        <Choice<Lang>
          label={t('settings.language')}
          value={state.settings.lang}
          onChange={(lang) => dispatch({ type: 'setLang', lang })}
          options={(Object.keys(LANG_LABELS) as Lang[]).map((l) => ({ value: l, label: LANG_LABELS[l] }))}
        />
      </Card>

      <Card>
        <SectionTitle>{t('settings.theme')}</SectionTitle>
        <Choice<ThemePref>
          label={t('settings.theme')}
          value={state.settings.theme}
          onChange={(theme) => dispatch({ type: 'setTheme', theme })}
          options={[
            { value: 'system', label: t('theme.system'), icon: <Monitor size={18} /> },
            { value: 'light', label: t('theme.light'), icon: <Sun size={18} /> },
            { value: 'dark', label: t('theme.dark'), icon: <Moon size={18} /> },
          ]}
        />
      </Card>

      <Card>
        <SectionTitle>{t('settings.household')}</SectionTitle>
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-md bg-sign font-display text-xl font-extrabold text-on-sign">
            {p.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="font-semibold">{p.name}</p>
            <p className="text-sm text-muted">{p.address}</p>
            <p className="text-sm text-muted">
              {home ? `${t(`area.${home.kind}`)} · ` : ''}
              {t('settings.people', { n: p.householdSize })}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>{t('settings.about')}</SectionTitle>
        <p className="text-ink-2">{t('settings.aboutBody')}</p>
        <Button className="mt-4" variant="danger" icon={<RotateCcw size={18} />} onClick={() => setConfirmReset(true)}>
          {t('settings.reset')}
        </Button>
      </Card>

      <Sheet open={confirmReset} onClose={() => setConfirmReset(false)} title={t('settings.reset')}>
        <p className="text-ink-2">{t('settings.resetBody')}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={() => {
              dispatch({ type: 'reset' })
              setConfirmReset(false)
            }}
          >
            {t('settings.reset')}
          </Button>
        </div>
      </Sheet>
    </div>
  )
}
