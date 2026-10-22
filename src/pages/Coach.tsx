import { SendHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { IconButton, PageHeader, Spinner, cx } from '../components/ui'
import { useCoachContext } from '../hooks'
import type { DictKey } from '../i18n'
import { askCoach, type ChatMessage } from '../lib/coach'
import { useApp } from '../store'

const SUGGESTIONS: DictKey[] = ['coach.s.electricity', 'coach.s.water', 'coach.s.points', 'coach.s.bill']

export default function Coach() {
  const { t, state } = useApp()
  const ctx = useCoachContext()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages, thinking])

  const send = async (text: string) => {
    const q = text.trim()
    if (!q || thinking) return
    const history = [...messages, { role: 'user' as const, text: q }]
    setMessages(history)
    setInput('')
    setThinking(true)
    const reply = await askCoach(q, messages, ctx)
    setMessages([...history, { role: 'coach', text: reply }])
    setThinking(false)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col">
      <PageHeader title={t('coach.title')} subtitle={t('coach.subtitle')} />

      <div className="space-y-3 pb-40 lg:pb-28" aria-live="polite">
        <Bubble role="coach">{t('coach.greeting', { name: state.profile.name })}</Bubble>
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role}>
            {m.text}
          </Bubble>
        ))}
        {thinking && (
          <Bubble role="coach">
            <Spinner className="text-muted" />
          </Bubble>
        )}
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {SUGGESTIONS.map((k) => (
              <button
                key={k}
                onClick={() => send(t(k))}
                className="min-h-10 rounded-full border border-rule bg-paper-2 px-4 text-sm font-medium no-wrap hover:border-brand hover:bg-brand-soft"
              >
                {t(k)}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className="fixed inset-x-0 bottom-[4.6rem] z-20 border-t border-rule-2 bg-paper px-4 py-3 lg:bottom-0 lg:left-64 lg:px-10"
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
            className="min-h-12 min-w-0 flex-1 rounded-full border border-rule bg-paper-2 px-5 text-base placeholder:text-muted focus-visible:border-focus"
          />
          <IconButton
            type="submit"
            label={t('coach.send')}
            disabled={!input.trim() || thinking}
            className="size-12 bg-brand text-on-brand hover:bg-brand-strong disabled:opacity-50"
          >
            <SendHorizontal size={20} />
          </IconButton>
        </div>
        <p className="mx-auto mt-1.5 max-w-3xl text-center text-xs text-muted">{t('coach.disclaimer')}</p>
      </form>
    </div>
  )
}

function Bubble({ role, children }: { role: ChatMessage['role']; children: React.ReactNode }) {
  return (
    <div className={cx('flex', role === 'user' ? 'justify-end' : 'justify-start')}>
      <div
        className={cx(
          'reveal max-w-[85%] whitespace-pre-line rounded-lg px-4 py-3',
          role === 'user' ? 'rounded-br-sm bg-brand text-on-brand' : 'rounded-bl-sm bg-paper-2 text-ink shadow-card',
        )}
      >
        {children}
      </div>
    </div>
  )
}
