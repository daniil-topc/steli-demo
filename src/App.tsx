import { CheckIcon, CopyIcon, MinusIcon, PhoneIcon, PlusIcon } from '@phosphor-icons/react'
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { area, estimate, lightGrid, LIMITS, message, num, round2, uah, type Room } from './calc'
import { currentFirm } from './firms'

const firm = currentFirm()
const veltrixUrl = 'https://www.instagram.com/veltrix_devy/'

const initial: Room = {
  length: 5,
  width: 4,
  finish: firm.finishes[0].id,
  lights: 6,
  chandeliers: 1,
  cornice: 0,
  pipes: 1,
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export default function App() {
  const [room, setRoom] = useState(initial)
  const set = (patch: Partial<Room>) => setRoom((r) => ({ ...r, ...patch }))
  const { lines, total } = useMemo(() => estimate(room, firm), [room])

  return (
    <>
      <p className="caption-5 bg-surface px-4 py-2 text-center text-muted">
        Демо від Veltrix: так може виглядати розрахунок на вашій сторінці.{' '}
        <a href={veltrixUrl} target="_blank" rel="noreferrer" className="focus-ring rounded text-ink underline underline-offset-4">
          Хочете такий?
        </a>
      </p>

      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-8">
        <div className="min-w-0">
          <p className="title-1 truncate font-semibold">{firm.name}</p>
          <p className="caption-5 text-muted">Натяжні стелі · {firm.city}</p>
        </div>
        {firm.phone && (
          <a
            href={`tel:${firm.phone.replace(/[^+\d]/g, '')}`}
            className="focus-ring button-sm inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 tabular-nums"
          >
            <PhoneIcon size={18} weight="bold" aria-hidden />
            {firm.phone}
          </a>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-32 md:px-8 md:pt-10 lg:pb-20">
        <h1 className="heading-4 max-w-[640px] md:heading-2">Скільки коштує стеля у вашій кімнаті</h1>
        <p className="body-3 mt-3 max-w-[560px] text-muted">
          Вкажіть розміри й світло. Ціна рахується одразу, дзвонити не треба.
        </p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_400px] lg:gap-10">
          <div className="grid gap-6">
            <Card title="Кімната">
              <Plan room={room} />
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Size label="Довжина" value={room.length} onChange={(length) => set({ length })} />
                <Size label="Ширина" value={room.width} onChange={(width) => set({ width })} />
              </div>
            </Card>

            <Card title="Полотно">
              <div role="radiogroup" aria-label="Полотно" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {firm.finishes.map((f) => (
                  <label
                    key={f.id}
                    className="relative cursor-pointer rounded-2xl border border-line p-3 transition-colors duration-200 has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
                  >
                    <input
                      type="radio"
                      name="finish"
                      className="sr-only"
                      checked={room.finish === f.id}
                      onChange={() => set({ finish: f.id })}
                    />
                    <span className="title-3 block font-semibold">{f.name}</span>
                    <span className="caption-5 mt-0.5 block text-muted">{f.hint}</span>
                    <span className="body-5 mt-2 block tabular-nums">{f.price} грн/м²</span>
                  </label>
                ))}
              </div>
            </Card>

            <Card title="Світло й деталі">
              <ul className="divide-y divide-line">
                <Counter label="Точкові світильники" hint={`${firm.rates.light} грн за штуку`} unit="шт" value={room.lights} limits={LIMITS.lights} onChange={(lights) => set({ lights })} />
                <Counter label="Люстра" hint={`${firm.rates.chandelier} грн за штуку`} unit="шт" value={room.chandeliers} limits={LIMITS.chandeliers} onChange={(chandeliers) => set({ chandeliers })} />
                <Counter label="Карниз для штор" hint={`${firm.rates.cornice} грн за метр`} unit="м" value={room.cornice} limits={LIMITS.cornice} onChange={(cornice) => set({ cornice })} />
                <Counter label="Труби опалення" hint={`${firm.rates.pipe} грн за обхід`} unit="шт" value={room.pipes} limits={LIMITS.pipes} onChange={(pipes) => set({ pipes })} />
              </ul>
            </Card>
          </div>

          <aside id="result" className="scroll-mt-4 rounded-3xl bg-surface p-5 md:p-6 lg:sticky lg:top-6">
            <h2 className="body-5 text-muted">Орієнтовна ціна під ключ</h2>
            <p className="heading-2 mt-1 tabular-nums" aria-live="polite">
              {uah(total)}
            </p>
            <p className="body-6 mt-2 text-muted">Точну ціну майстер назве після безкоштовного заміру.</p>

            <dl className="mt-5 divide-y divide-line border-y border-line">
              {lines.map((l) => (
                <div key={l.label} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="min-w-0">
                    <span className="body-5 block">{l.label}</span>
                    <span className="caption-5 block text-muted tabular-nums">{l.detail}</span>
                  </dt>
                  <dd className="body-5 whitespace-nowrap tabular-nums">{uah(l.sum)}</dd>
                </div>
              ))}
            </dl>

            <Order room={room} />
            <p className="caption-5 mt-4 text-muted">{firm.priceNote}</p>
          </aside>
        </div>
      </main>

      <BottomBar total={total} />
    </>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    // На телефоні без рамки: рамка в рамці забирала ширину в плану кімнати.
    <section className="border-t border-line pt-6 first:border-t-0 first:pt-0 sm:rounded-3xl sm:border sm:p-5 sm:first:border-t sm:first:p-5 md:p-6 md:first:p-6">
      <h2 className="title-1 mb-4 font-semibold">{title}</h2>
      {children}
    </section>
  )
}

/** План кімнати зверху в масштабі: світильники, люстра, карниз і труби стоять там, де їх ставлять зазвичай. */
function Plan({ room }: { room: Room }) {
  const W = 320
  const H = 200
  const k = Math.min(W / room.length, H / room.width)
  const w = room.length * k
  const h = room.width * k
  const x0 = (W - w) / 2
  const y0 = (H - h) / 2
  const r = clamp(k * 0.09, 2.5, 6)
  const cornice = Math.min(room.cornice, room.length) * k
  const lights = lightGrid(room.lights, room.length, room.width)

  return (
    <figure className="rounded-2xl bg-surface p-4">
      <svg
        viewBox={`-28 -26 ${W + 36} ${H + 34}`}
        className="mx-auto block h-auto w-full max-w-[460px]"
        role="img"
        aria-label={`План кімнати ${num(room.length)} на ${num(room.width)} метра, площа ${num(area(room))} квадратних метрів`}
      >
        <rect x={x0} y={y0} width={w} height={h} rx={3} className="fill-canvas stroke-ink" strokeWidth={2} />
        {cornice > 0 && (
          <line x1={x0 + w / 2 - cornice / 2} x2={x0 + w / 2 + cornice / 2} y1={y0 + 6} y2={y0 + 6} className="stroke-accent" strokeWidth={3} strokeLinecap="round" />
        )}
        {lights.map((p, i) => (
          <g key={i}>
            <circle cx={x0 + p.x * w} cy={y0 + p.y * h} r={r * 2.4} className="fill-glow" />
            <circle cx={x0 + p.x * w} cy={y0 + p.y * h} r={r} className="fill-lamp stroke-ink" strokeWidth={1} />
          </g>
        ))}
        {Array.from({ length: room.chandeliers }, (_, i) => {
          const cx = x0 + (w * (i + 1)) / (room.chandeliers + 1)
          return (
            <g key={i} className="fill-canvas stroke-ink" strokeWidth={1.5}>
              <circle cx={cx} cy={y0 + h / 2} r={r * 2.2} />
              <circle cx={cx} cy={y0 + h / 2} r={r * 0.8} className="fill-lamp" />
            </g>
          )
        })}
        {Array.from({ length: room.pipes }, (_, i) => (
          <circle key={i} cx={x0 + 8 + i * 9} cy={y0 + h - 8} r={3} className="fill-muted" />
        ))}
        <text x={x0 + w / 2} y={y0 - 8} textAnchor="middle" className="fill-muted text-[15px] font-medium tabular-nums sm:text-[12px]">
          {num(room.length)} м
        </text>
        <text x={x0 - 8} y={y0 + h / 2} textAnchor="middle" transform={`rotate(-90 ${x0 - 8} ${y0 + h / 2})`} className="fill-muted text-[15px] font-medium tabular-nums sm:text-[12px]">
          {num(room.width)} м
        </text>
      </svg>
      <figcaption className="body-5 mt-1 text-center tabular-nums">Площа {num(area(room))} м²</figcaption>
    </figure>
  )
}

function Size({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const id = useId()
  const { min, max, step } = LIMITS.size
  const [text, setText] = useState<string | null>(null) // null: поле не редагують

  const parse = (s: string) => (s.trim() ? Number(s.replace(',', '.')) : NaN)

  // Ціна рахується вже під час введення, а межі підставляємо, коли людина закінчила.
  const type = (s: string) => {
    setText(s)
    const n = parse(s)
    if (n >= min && n <= max) onChange(round2(n))
  }
  const commit = () => {
    const n = parse(text ?? '')
    if (Number.isFinite(n)) onChange(round2(clamp(n, min, max)))
    setText(null)
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="title-3">
          {label}
        </label>
        <span className="flex items-center gap-1.5">
          <input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            value={text ?? num(value)}
            onFocus={(e) => {
              setText(num(value))
              e.target.select()
            }}
            onChange={(e) => type(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="focus-ring h-11 w-20 rounded-xl border border-line bg-canvas px-3 text-right text-base font-semibold tabular-nums"
          />
          <span className="body-6 text-muted">м</span>
        </span>
      </div>
      <input
        type="range"
        aria-label={`${label}, повзунок`}
        aria-valuetext={`${num(value)} м`}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(round2(Number(e.target.value)))}
        className="range mt-1"
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
    </div>
  )
}

function Counter({
  label,
  hint,
  unit,
  value,
  limits,
  onChange,
}: {
  label: string
  hint: string
  unit: string
  value: number
  limits: { min: number; max: number; step: number }
  onChange: (n: number) => void
}) {
  const move = (dir: 1 | -1) => onChange(round2(clamp(value + dir * limits.step, limits.min, limits.max)))
  const btn =
    'focus-ring grid size-11 place-items-center rounded-full border border-line transition-[background-color,transform] duration-150 hover:bg-surface active:scale-95 disabled:pointer-events-none disabled:opacity-35'
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <span className="min-w-0">
        <span className="title-3 block">{label}</span>
        <span className="caption-5 block text-muted">{hint}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1">
        <button type="button" className={btn} onClick={() => move(-1)} disabled={value <= limits.min} aria-label={`${label}: менше`}>
          <MinusIcon size={16} weight="bold" aria-hidden />
        </button>
        <output className="title-3 w-14 text-center font-semibold tabular-nums">
          {num(value)} {unit}
        </output>
        <button type="button" className={btn} onClick={() => move(1)} disabled={value >= limits.max} aria-label={`${label}: більше`}>
          <PlusIcon size={16} weight="bold" aria-hidden />
        </button>
      </span>
    </li>
  )
}

/** Заявка. У демо нічого не відправляється: показуємо повідомлення, яке отримав би майстер. */
function Order({ room }: { room: Room }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no')
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (sent) doneRef.current?.focus()
  }, [sent])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!name.trim()) next.name = 'Напишіть, як до вас звертатись'
    // 0XX XXX XX XX або +380 XX XXX XX XX
    if (!/^(?:\+?38)?0\d{9}$/.test(phone.replace(/[\s()-]/g, ''))) next.phone = 'Номер має бути як 067 123 45 67'
    setErrors(next)
    if (next.name) nameRef.current?.focus()
    else if (next.phone) phoneRef.current?.focus()
    else setSent(true)
  }

  if (sent) {
    const text = message(room, firm, name.trim(), phone.trim())
    return (
      <div ref={doneRef} tabIndex={-1} className="mt-5 outline-none">
        <p className="title-3 flex items-center gap-2 font-semibold">
          <CheckIcon size={20} weight="bold" className="text-success" aria-hidden />
          Ось що приходить майстру
        </p>
        <pre className="body-6 mt-3 rounded-2xl rounded-bl-md bg-canvas p-4 font-sans whitespace-pre-wrap">{text}</pre>
        <p className="caption-5 mt-2 text-muted">Це демо: заявку нікуди не надіслано.</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              navigator.clipboard.writeText(text).then(
                () => setCopied('yes'),
                () => setCopied('failed'),
              )
            }
            className="focus-ring button-sm inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line"
          >
            {copied === 'yes' ? <CheckIcon size={16} weight="bold" aria-hidden /> : <CopyIcon size={16} weight="bold" aria-hidden />}
            {copied === 'yes' ? 'Скопійовано' : copied === 'failed' ? 'Не вдалося' : 'Копіювати'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSent(false)
              setCopied('no')
            }}
            className="focus-ring button-sm min-h-11 rounded-full border border-line"
          >
            Ще раз
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="mt-5 grid gap-3">
      <Field label="Ім’я" error={errors.name}>
        {(p) => <input {...p} ref={nameRef} autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })) }} />}
      </Field>
      <Field label="Телефон" error={errors.phone}>
        {(p) => (
          <input {...p} ref={phoneRef} type="tel" autoComplete="tel" placeholder="067 123 45 67" value={phone} onChange={(e) => { setPhone(e.target.value); setErrors((x) => ({ ...x, phone: undefined })) }} />
        )}
      </Field>
      <button
        type="submit"
        className="focus-ring button-md mt-1 min-h-12 rounded-full bg-accent px-6 text-on-accent transition-transform duration-150 active:scale-[0.98]"
      >
        Записатись на замір
      </button>
    </form>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: (props: { id: string; className: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="body-5 mb-1 block">
        {label}
      </label>
      {children({
        id,
        className: `focus-ring h-12 w-full rounded-xl border bg-canvas px-4 text-base placeholder:text-muted ${error ? 'border-danger' : 'border-line'}`,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-e` : undefined,
      })}
      {error && (
        <p id={`${id}-e`} className="caption-1 mt-1 text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

/** На телефоні ціна завжди видна знизу, поки людина не докрутила до підсумку. */
function BottomBar({ total }: { total: number }) {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const el = document.getElementById('result')
    if (!el) return
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { rootMargin: '0px 0px -96px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      inert={hidden}
      className={`fixed inset-x-0 bottom-0 z-10 border-t border-line bg-canvas/90 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 ease-out-soft lg:hidden ${hidden ? 'translate-y-full' : ''}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <p>
          <span className="caption-5 block text-muted">Орієнтовно</span>
          <span className="title-1 block font-semibold tabular-nums">{uah(total)}</span>
        </p>
        <a href="#result" className="focus-ring button-md inline-flex min-h-12 items-center rounded-full bg-accent px-6 text-on-accent">
          До заявки
        </a>
      </div>
    </div>
  )
}
