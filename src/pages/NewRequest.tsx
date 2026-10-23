import { ArrowLeft, CircleCheck, ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button, Card, cx, Field, inputClass, PageHeader } from '../components/ui'
import { uid } from '../lib/dates'
import { useApp } from '../store'
import type { RequestCategory } from '../types'

const CATEGORIES: RequestCategory[] = ['leak', 'bin', 'maintenance', 'other']

/** Downscale photos before storing them so the demo stays within browser storage limits. */
function compressImage(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.72))
    }
    img.onerror = reject
    img.src = url
  })
}

export default function NewRequest() {
  const { t, dispatch, state } = useApp()
  const navigate = useNavigate()
  const prefill = (useLocation().state ?? {}) as { category?: RequestCategory; description?: string }
  const [category, setCategory] = useState<RequestCategory>(prefill.category ?? 'leak')
  const [location, setLocation] = useState(prefill.category === 'leak' && prefill.description ? state.profile.address : '')
  const [description, setDescription] = useState(prefill.description ?? '')
  const [photo, setPhoto] = useState<string>()
  const [touched, setTouched] = useState(false)
  const [sent, setSent] = useState<string>()
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!location.trim() || !description.trim()) return
    setBusy(true)
    const id = `rq-${uid()}`
    const ref = `SR-${Math.floor(24200 + Math.random() * 700)}`
    const now = new Date().toISOString()
    dispatch({
      type: 'addRequest',
      request: {
        id,
        ref,
        category,
        location: location.trim(),
        description: description.trim(),
        photo,
        createdAt: now,
        status: 'submitted',
        history: [{ status: 'submitted', at: now }],
      },
    })
    // Simulates the township team picking the request up.
    setTimeout(() => dispatch({ type: 'advanceRequest', id, status: 'assigned' }), 8000)
    setBusy(false)
    setSent(ref)
  }

  if (sent) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CircleCheck size={48} className="mx-auto text-leaf" aria-hidden />
        <p className="mt-4 font-display text-xl font-semibold" role="status">
          {t('req.sent', { ref: sent })}
        </p>
        <Button className="mt-6" onClick={() => navigate('/services')}>
          {t('common.done')}
        </Button>
      </Card>
    )
  }

  const missing = (v: string) => touched && !v.trim()

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/services" className="mb-3 inline-flex min-h-11 items-center gap-2 font-semibold text-sign-strong">
        <ArrowLeft size={18} /> {t('nav.services')}
      </Link>
      <PageHeader title={t('services.new')} />
      <Card>
        <form onSubmit={submit} className="space-y-7" noValidate>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t('req.category')}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {CATEGORIES.map((c) => (
                <label
                  key={c}
                  className={cx(
                    'flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5',
                    category === c ? 'border-sign bg-leaf-soft' : 'border-rule hover:bg-paper-3',
                  )}
                >
                  <input
                    type="radio"
                    name="category"
                    className="size-4 accent-(--color-sign)"
                    checked={category === c}
                    onChange={() => setCategory(c)}
                  />
                  <span className="font-semibold">{t(`req.cat.${c}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <Field label={t('req.location')} error={missing(location) ? t('req.required') : undefined}>
            <input
              className={inputClass}
              value={location}
              aria-invalid={missing(location) || undefined}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t('req.locationPlaceholder')}
            />
          </Field>

          <Field label={t('req.description')} error={missing(description) ? t('req.required') : undefined}>
            <textarea
              rows={4}
              className={inputClass}
              value={description}
              aria-invalid={missing(description) || undefined}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('req.descriptionPlaceholder')}
            />
          </Field>

          <div>
            <p className="mb-1.5 flex items-baseline justify-between text-sm font-semibold">
              {t('req.photo')} <span className="font-normal text-muted">{t('req.photoOptional')}</span>
            </p>
            {photo ? (
              <div className="flex items-end gap-3">
                <img src={photo} alt="" className="max-h-40 rounded-md object-cover" />
                <Button type="button" size="sm" variant="danger" icon={<Trash2 size={16} />} onClick={() => setPhoto(undefined)}>
                  {t('req.removePhoto')}
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex min-h-20 w-full items-center justify-center gap-2 rounded-md border border-dashed border-rule text-muted hover:border-brand hover:text-sign-strong"
              >
                <ImagePlus size={20} aria-hidden /> {t('req.photo')}
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              tabIndex={-1}
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (f) setPhoto(await compressImage(f))
                e.target.value = ''
              }}
            />
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" loading={busy}>
              {t('req.submit')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
