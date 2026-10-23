import { CircleCheck, MapPin, Scale } from 'lucide-react'
import { useEffect, useState } from 'react'
import { POINTS_PER_KG } from '../config'
import { pointsForDeposit } from '../lib/calc'
import { formatNumber, uid } from '../lib/dates'
import { useApp } from '../store'
import type { Material, Station } from '../types'
import { MaterialIcon } from './MaterialIcon'
import { Button, cx, Sheet, Spinner } from './ui'

const MATERIALS: Material[] = ['paper', 'plastic', 'metal', 'glass', 'ewaste', 'oil']

/** Typical single-deposit weight range per material, used to simulate the bin's scale. */
const WEIGHT_RANGE: Record<Material, [number, number]> = {
  paper: [0.8, 3.2],
  plastic: [0.4, 1.8],
  metal: [0.3, 1.5],
  glass: [1, 3.5],
  ewaste: [0.5, 2.5],
  oil: [0.5, 2],
}

type Step = 'station' | 'material' | 'weighing' | 'review' | 'done'

/**
 * Deposit flow. In production the first step reads the bin's QR code and the weight comes
 * from the smart bin's scale over the network; here both are simulated for the demo.
 */
export function ScanSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, state, dispatch } = useApp()
  const [step, setStep] = useState<Step>('station')
  const [station, setStation] = useState<Station>()
  const [material, setMaterial] = useState<Material>()
  const [weight, setWeight] = useState(0)

  useEffect(() => {
    if (open) {
      setStep('station')
      setStation(undefined)
      setMaterial(undefined)
    }
  }, [open])

  useEffect(() => {
    if (step !== 'weighing' || !material) return
    const [lo, hi] = WEIGHT_RANGE[material]
    const id = setTimeout(() => {
      setWeight(Math.round((lo + Math.random() * (hi - lo)) * 100) / 100)
      setStep('review')
    }, 1400)
    return () => clearTimeout(id)
  }, [step, material])

  const confirm = () => {
    if (!station || !material) return
    const id = `dep-${uid()}`
    dispatch({
      type: 'addDeposit',
      deposit: {
        id,
        date: new Date().toISOString(),
        material,
        weightKg: weight,
        points: pointsForDeposit(material, weight),
        status: 'pending',
        stationId: station.id,
      },
    })
    // Simulated server-side verification against the bin's scale log.
    setTimeout(() => dispatch({ type: 'verifyDeposit', id }), 4000)
    setStep('done')
  }

  const kg = formatNumber(weight, lang, 2)

  return (
    <Sheet open={open} onClose={onClose} title={t('scan.title')}>
      {step === 'station' && (
        <div>
          <p className="font-semibold">{t('scan.step1')}</p>
          <p className="mt-1 text-sm text-muted">{t('scan.cameraNote')}</p>
          <ul className="mt-4 space-y-2">
            {state.stations.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => {
                    setStation(s)
                    setStep('material')
                  }}
                  className="flex min-h-14 w-full items-center gap-3 rounded-md border border-rule bg-paper-2 px-4 py-3 text-left hover:border-sign hover:bg-leaf-soft"
                >
                  <MapPin size={20} className="shrink-0 text-sign" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{s.name}</span>
                    <span className="block text-sm text-muted">{s.code}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 'material' && (
        <div>
          <p className="text-sm text-muted">{station?.name}</p>
          <p className="mt-1 font-semibold">{t('scan.step2')}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MATERIALS.map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMaterial(m)
                  setStep('weighing')
                }}
                className={cx(
                  'flex min-h-24 flex-col items-start justify-between rounded-md border border-rule bg-paper-2 p-3 text-left',
                  'hover:border-leaf hover:bg-leaf-soft',
                )}
              >
                <MaterialIcon material={m} />
                <span>
                  <span className="block font-semibold">{t(`material.${m}`)}</span>
                  <span className="block text-xs text-muted num">
                    {POINTS_PER_KG[m]} {t('common.pts')}/{t('common.kg')}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 'weighing' && (
        <div className="flex flex-col items-center py-10 text-center" role="status">
          <Scale size={40} className="text-sign" aria-hidden />
          <p className="mt-4 flex items-center gap-2 font-semibold">
            <Spinner /> {t('scan.weighing')}
          </p>
        </div>
      )}

      {step === 'review' && material && (
        <div>
          <div className="rounded-md bg-leaf-soft p-5">
            <MaterialIcon material={material} />
            <p className="mt-3 font-display text-2xl font-semibold num">
              {t('scan.weighed', { kg, material: t(`material.${material}`).toLowerCase() })}
            </p>
            <p className="mt-1 font-semibold text-leaf num">{t('scan.earn', { n: pointsForDeposit(material, weight) })}</p>
          </div>
          <p className="mt-3 text-sm text-muted">{t('scan.verifyNote')}</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <Button variant="secondary" onClick={() => setStep('material')}>
              {t('common.back')}
            </Button>
            <Button onClick={confirm}>{t('scan.confirm')}</Button>
          </div>
        </div>
      )}

      {step === 'done' && material && (
        <div className="flex flex-col items-center py-6 text-center" role="status">
          <CircleCheck size={44} className="text-leaf" aria-hidden />
          <p className="mt-3 font-display text-xl font-semibold">{t('scan.saved')}</p>
          <p className="mt-1 text-muted num">
            {kg} {t('common.kg')} · {t(`material.${material}`)}
          </p>
          <Button className="mt-6" onClick={onClose}>
            {t('common.done')}
          </Button>
        </div>
      )}
    </Sheet>
  )
}
