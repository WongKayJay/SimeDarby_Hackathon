import { CircleCheck, Droplet, TriangleAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, SectionTitle } from '../../components/ui'
import { UtilityOverview, UtilityPoints, UtilityTarget, UtilityTrend } from '../../components/Utility'
import { WATER_TIPS } from '../../data/tips'
import { formatDate, formatNumber } from '../../lib/dates'
import { useApp } from '../../store'

export default function Water() {
  const { t, lang, L, summaries, dispatch } = useApp()
  const navigate = useNavigate()
  const u = summaries.water
  const props = { kind: 'water' as const, u, tone: 'water' as const, unit: t('common.m3'), digits: 1 }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
      <UtilityOverview {...props} />

      <Card>
        <SectionTitle>{t('water.alerts')}</SectionTitle>
        {summaries.alerts.length === 0 ? (
          <p className="flex items-center gap-2 text-ink-2">
            <CircleCheck size={18} className="text-leaf" aria-hidden /> {t('water.noAlerts')}
          </p>
        ) : (
          <ul className="space-y-3">
            {summaries.alerts.map((a) => (
              <li key={a.id} className="rounded-md bg-alert-soft p-4" role="alert">
                <p className="flex items-center gap-2 font-semibold text-alert">
                  <TriangleAlert size={18} aria-hidden />
                  {t('water.alertTitle', { date: formatDate(a.date, lang) })}
                </p>
                <p className="mt-1.5 text-sm text-ink-2 num">
                  {t('water.alertBody', {
                    l: formatNumber(a.litres, lang),
                    x: formatNumber(a.litres / a.typical, lang, 1),
                    t: formatNumber(a.typical, lang),
                  })}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() =>
                      navigate('/services/new', {
                        state: {
                          category: 'leak',
                          description: t('req.leakPrefill', { date: formatDate(a.date, lang), l: formatNumber(a.litres, lang) }),
                        },
                      })
                    }
                  >
                    {t('water.reportLeak')}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => dispatch({ type: 'dismissAlert', id: a.id })}>
                    {t('common.dismiss')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="lg:col-span-2">
        <UtilityTrend {...props} />
      </div>
      <UtilityTarget {...props} />
      <UtilityPoints {...props} />

      <Card className="lg:col-span-2">
        <SectionTitle>{t('water.tips')}</SectionTitle>
        <ul className="grid gap-3 md:grid-cols-2">
          {WATER_TIPS.map((tip, i) => (
            <li key={i} className="flex gap-3 text-ink-2">
              <Droplet size={18} className="mt-0.5 shrink-0 text-water" aria-hidden />
              {L(tip)}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
