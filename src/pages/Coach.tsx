import { BookOpen, Droplet, Recycle, RotateCcw, SendHorizontal, Sparkles, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Badge, Button, Card, IconButton, IconChip, PageHeader, Segmented, Sheet, Spinner, cx, type Tone } from '../components/ui'
import { ARTICLES, articleById, type Article, type ArticleTopic } from '../data/articles'
import { useCoachContext } from '../hooks'
import type { DictKey } from '../i18n'
import { askCoach, type AskOptions, type ChatMessage, type FollowUp } from '../lib/coach'
import { useApp } from '../store'

type Tab = 'chat' | 'guides'

const SUGGESTIONS: DictKey[] = [
  'coach.s.electricity',
  'coach.s.water',
  'coach.s.aircon',
  'coach.s.leak',
  'coach.s.compost',
  'coach.s.plastic',
  'coach.s.bill',
  'coach.s.points',
]

const TOPIC: Record<ArticleTopic, { tone: Tone; icon: React.ReactNode }> = {
  electricity: { tone: 'power', icon: <Zap size={20} /> },
  water: { tone: 'water', icon: <Droplet size={20} /> },
  waste: { tone: 'leaf', icon: <Recycle size={20} /> },
}

const chip =
  'min-h-10 rounded-md border border-rule bg-paper-2 px-4 text-left text-sm font-semibold hover:border-sign hover:bg-leaf-soft ' +
  'transition-colors duration-(--dur-micro) ease-out'

export default function Coach() {
  const { t, state } = useApp()
  const ctx = useCoachContext()
  const [tab, setTab] = useState<Tab>('chat')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [typing, setTyping] = useState<number | null>(null)
  const [reading, setReading] = useState<Article | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const busy = thinking || typing !== null
  const n = ARTICLES.length

  const scrollToEnd = (smooth = true) => endRef.current?.scrollIntoView({ block: 'end', behavior: smooth ? 'smooth' : 'auto' })

  useEffect(() => {
    if (tab === 'chat' && (messages.length > 0 || thinking)) scrollToEnd()
  }, [messages.length, thinking, tab])

  const send = async (text: string, opts: AskOptions = {}) => {
    const q = text.trim()
    if (!q || busy) return
    setTab('chat')
    const history = [...messages, { role: 'user' as const, text: q }]
    setMessages(history)
    setInput('')
    setThinking(true)
    const reply = await askCoach(q, messages, ctx, opts)
    setMessages([...history, { role: 'coach', ...reply }])
    setTyping(history.length)
    setThinking(false)
  }

  const ask = (f: FollowUp) => send(f.label, { focus: f.focus, more: f.more })
  const last = messages[messages.length - 1]

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <PageHeader
        title={t('coach.title')}
        subtitle={t('coach.subtitle', { n })}
        action={
          tab === 'chat' &&
          messages.length > 0 && (
            <Button variant="secondary" size="sm" icon={<RotateCcw size={16} />} disabled={busy} onClick={() => setMessages([])}>
              {t('coach.newChat')}
            </Button>
          )
        }
      />
      <Segmented<Tab>
        label={t('coach.title')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'chat', label: t('coach.tab.chat'), icon: <Sparkles size={16} /> },
          { value: 'guides', label: t('coach.tab.guides'), icon: <BookOpen size={16} /> },
        ]}
      />

      {tab === 'chat' && (
        <>
          <div className="space-y-5 pb-36 lg:pb-28">
            <Bubble role="coach">
              <RichText text={t('coach.greeting', { name: state.profile.name, n })} />
            </Bubble>
            {messages.map((m, i) => (
              <div key={i} className="space-y-3">
                <Bubble role={m.role}>
                  {m.role === 'coach' && typing === i ? (
                    <Typewriter text={m.text} onTick={() => scrollToEnd(false)} onDone={() => setTyping(null)} />
                  ) : (
                    <RichText text={m.text} />
                  )}
                </Bubble>
                {m.role === 'coach' && typing !== i && !!m.sources?.length && (
                  <Sources ids={m.sources} onOpen={(a) => setReading(a)} />
                )}
              </div>
            ))}
            {thinking && <Thinking />}

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-3">
                {SUGGESTIONS.map((k) => (
                  <button key={k} onClick={() => send(t(k))} className={chip}>
                    {t(k)}
                  </button>
                ))}
              </div>
            )}
            {last?.role === 'coach' && !busy && !!last.followUps?.length && (
              <div className="reveal flex flex-wrap gap-2 pt-1">
                {last.followUps.map((f) => (
                  <button key={f.label} onClick={() => ask(f)} className={chip}>
                    {f.label}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Screen readers hear each reply once, in full, rather than letter by letter. */}
          <p className="sr-only" aria-live="polite">
            {last?.role === 'coach' ? last.text : ''}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="fixed inset-x-0 bottom-[4.6rem] z-20 border-t border-rule-2 bg-paper px-5 py-4 lg:bottom-0 lg:left-64 lg:px-14"
          >
            <div className="mx-auto flex max-w-3xl items-center gap-2">
              <label className="sr-only" htmlFor="coach-input">
                {t('coach.placeholder')}
              </label>
              <input
                id="coach-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('coach.placeholder')}
                autoComplete="off"
                className="min-h-12 min-w-0 flex-1 rounded-md border border-rule bg-paper-2 px-5 text-base placeholder:text-muted focus-visible:border-focus"
              />
              <IconButton
                type="submit"
                label={t('coach.send')}
                disabled={!input.trim() || busy}
                className="size-12 bg-brand text-on-brand hover:bg-brand-strong disabled:opacity-50"
              >
                <SendHorizontal size={20} />
              </IconButton>
            </div>
          </form>
        </>
      )}

      {tab === 'guides' && <Guides onOpen={setReading} />}

      <GuideSheet
        article={reading}
        onClose={() => setReading(null)}
        onAsk={(a) => {
          setReading(null)
          send(a, { focus: reading?.id })
        }}
      />
    </div>
  )
}

function Bubble({ role, children }: { role: ChatMessage['role']; children: React.ReactNode }) {
  return (
    <div className={cx('flex', role === 'user' ? 'justify-end' : 'justify-start')}>
      <div
        className={cx(
          'reveal max-w-[88%] rounded-lg px-5 py-3.5 leading-relaxed',
          role === 'user' ? 'rounded-br-sm bg-brand text-on-brand' : 'rounded-bl-sm bg-paper-2 text-ink shadow-card',
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** Paragraphs split on blank lines; lines starting with "• " become a list with a hanging indent. */
function RichText({ text }: { text: string }) {
  return (
    <div className="space-y-3">
      {text.split('\n\n').map((para, i) => {
        const lines = para.split('\n')
        return (
          <div key={i} className="space-y-1.5">
            {lines.map((line, j) =>
              line.startsWith('• ') ? (
                <p key={j} className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-sign" />
                  <span>{line.slice(2)}</span>
                </p>
              ) : (
                <p key={j} className={cx(lines.length > 1 && j === 0 && lines[1]?.startsWith('• ') && 'font-semibold')}>
                  {line}
                </p>
              ),
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Reveals a reply a few characters per frame, like a model streaming its answer. */
function Typewriter({ text, onTick, onDone }: { text: string; onTick: () => void; onDone: () => void }) {
  const [shown, setShown] = useState(0)
  const cb = useRef({ onTick, onDone })
  cb.current = { onTick, onDone }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(text.length)
      cb.current.onDone()
      return
    }
    let i = 0
    let frame = 0
    let raf = 0
    const step = () => {
      i = Math.min(text.length, i + 3)
      setShown(i)
      if (++frame % 8 === 0) cb.current.onTick()
      if (i < text.length) raf = requestAnimationFrame(step)
      else {
        cb.current.onTick()
        cb.current.onDone()
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [text])

  return (
    <div aria-hidden>
      <RichText text={text.slice(0, shown)} />
    </div>
  )
}

function Thinking() {
  const { t } = useApp()
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    const id = setTimeout(() => setPhase(1), 450)
    return () => clearTimeout(id)
  }, [])
  return (
    <Bubble role="coach">
      <span className="flex items-center gap-2.5 text-sm text-muted">
        <Spinner />
        {phase === 0 ? t('coach.thinking.usage') : t('coach.thinking.guides', { n: ARTICLES.length })}
      </span>
    </Bubble>
  )
}

function Sources({ ids, onOpen }: { ids: string[]; onOpen: (a: Article) => void }) {
  const { t, L } = useApp()
  const list = ids.map(articleById).filter((a): a is Article => !!a)
  return (
    <div className="reveal flex flex-wrap items-center gap-x-3 gap-y-1 pl-1 text-sm">
      <span className="text-muted">{t('coach.sources')}</span>
      {list.map((a) => (
        <button
          key={a.id}
          onClick={() => onOpen(a)}
          className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-sign-strong hover:underline"
        >
          <BookOpen size={15} aria-hidden />
          {L(a.title)}
        </button>
      ))}
    </div>
  )
}

function Guides({ onOpen }: { onOpen: (a: Article) => void }) {
  const { t, L } = useApp()
  const [topic, setTopic] = useState<ArticleTopic | 'all'>('all')
  const list = ARTICLES.filter((a) => topic === 'all' || a.topic === topic)
  const topics: (ArticleTopic | 'all')[] = ['all', 'electricity', 'water', 'waste']

  return (
    <div className="pb-8">
      <p className="mb-5 text-muted">{t('coach.guidesIntro')}</p>
      <div className="mb-6 flex flex-wrap gap-2">
        {topics.map((k) => (
          <button
            key={k}
            aria-pressed={topic === k}
            onClick={() => setTopic(k)}
            className={cx(
              'min-h-10 rounded-md border px-4 text-sm font-semibold no-wrap transition-colors duration-(--dur-micro) ease-out',
              topic === k ? 'border-sign bg-leaf-soft text-sign-strong' : 'border-rule hover:bg-paper-3',
            )}
          >
            {t(`topic.${k}`)}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        {list.map((a) => (
          <li key={a.id}>
            <button onClick={() => onOpen(a)} className="group block h-full w-full text-left">
              <Card as="div" className="flex h-full flex-col transition-shadow duration-(--dur-short) ease-out group-hover:shadow-lift">
                <div className="flex items-center justify-between gap-3">
                  <IconChip tone={TOPIC[a.topic].tone}>{TOPIC[a.topic].icon}</IconChip>
                  <span className="text-sm text-muted">{t('coach.minRead', { n: a.minutes })}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold group-hover:text-sign-strong">{L(a.title)}</h3>
                <p className="mt-2 text-sm text-ink-2">{L(a.summary)}</p>
              </Card>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function GuideSheet({ article: a, onClose, onAsk }: { article: Article | null; onClose: () => void; onAsk: (q: string) => void }) {
  const { t, L } = useApp()
  return (
    <Sheet open={!!a} onClose={onClose} title={a ? L(a.title) : ''}>
      {a && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={TOPIC[a.topic].tone}>{t(`topic.${a.topic}`)}</Badge>
            <span className="text-sm text-muted">{t('coach.minRead', { n: a.minutes })}</span>
          </div>
          <p className="mt-4 text-ink-2">{L(a.summary)}</p>
          <ol className="mt-6 space-y-4">
            {a.points.map((p, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-sign text-on-sign text-sm font-semibold text-brand num">{i + 1}</span>
                <span className="pt-0.5">{L(p)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted">{t('coach.basedOn', { source: a.source })}</p>
          <div className="mt-6 flex justify-end">
            <Button icon={<Sparkles size={18} />} onClick={() => onAsk(L(a.title))}>
              {t('coach.askAbout')}
            </Button>
          </div>
        </>
      )}
    </Sheet>
  )
}
