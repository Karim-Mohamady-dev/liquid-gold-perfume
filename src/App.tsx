import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  CheckCircle,
  Crown,
  Drop,
  Minus,
  Plus,
  ShoppingBag,
  Sparkle,
  Trash,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type Size = '50' | '100'
type CartItem = { id: string; size: Size; qty: number }
type Occasion = 'day' | 'evening' | 'special'
type Intensity = 'light' | 'moderate' | 'bold'
type NoteFam = 'citrus' | 'floral' | 'woody' | 'spicy'

type Perfume = {
  id: string
  price50: number
  price100: number
  occasion: Occasion
  intensity: Intensity
  family: NoteFam
  liquid: string
  liquidDeep: string
}

const PERFUMES: Perfume[] = [
  { id: 'aurumNoir', price50: 185, price100: 260, occasion: 'evening', intensity: 'bold', family: 'spicy', liquid: '#d4af37', liquidDeep: '#8a6a2f' },
  { id: 'goldenOud', price50: 210, price100: 295, occasion: 'evening', intensity: 'bold', family: 'woody', liquid: '#c98f1b', liquidDeep: '#7a5210' },
  { id: 'citrusSol', price50: 120, price100: 175, occasion: 'day', intensity: 'light', family: 'citrus', liquid: '#f2d06b', liquidDeep: '#c9a227' },
  { id: 'fleurDoree', price50: 150, price100: 215, occasion: 'day', intensity: 'moderate', family: 'floral', liquid: '#e8c15a', liquidDeep: '#a67c1a' },
  { id: 'ambreRoyal', price50: 175, price100: 245, occasion: 'evening', intensity: 'moderate', family: 'spicy', liquid: '#b8860b', liquidDeep: '#6e4f08' },
  { id: 'velvetRose', price50: 165, price100: 230, occasion: 'special', intensity: 'moderate', family: 'floral', liquid: '#d9a441', liquidDeep: '#8f6a1d' },
]

const CART_KEY = 'liquid-gold-perfume-cart'
const QUIZ_KEY = 'liquid-gold-perfume-quiz'

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.id === 'string' && (i.size === '50' || i.size === '100') && i.qty > 0)
      : []
  } catch {
    return []
  }
}

function formatPrice(n: number): string {
  return `$${n.toFixed(2)}`
}

function priceOf(p: Perfume, size: Size): number {
  return size === '50' ? p.price50 : p.price100
}

/** Perfume bottle drawn as inline SVG. `fill` is 0..1 of gold liquid inside. */
function Bottle({ fill, liquid, liquidDeep, big, mini }: { fill: number; liquid: string; liquidDeep: string; big?: boolean; mini?: boolean }) {
  const h = big ? 340 : mini ? 62 : 220
  const w = big ? 220 : mini ? 40 : 150
  const innerH = 190
  const liquidH = Math.max(0, Math.min(1, fill)) * innerH
  const liquidY = 118 + (innerH - liquidH)
  return (
    <svg viewBox="0 0 220 340" width={w} height={h} role="img" aria-label="Perfume bottle" className="drop-shadow-[0_20px_40px_rgba(212,175,55,0.25)]">
      <defs>
        <linearGradient id="goldLiquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={liquid} />
          <stop offset="100%" stopColor={liquidDeep} />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.22" />
        </linearGradient>
        <clipPath id="bottleClip">
          <path d="M70 118 h80 v22 a58 58 0 0 1 58 58 v96 a22 22 0 0 1 -22 22 H34 a22 22 0 0 1 -22 -22 v-96 a58 58 0 0 1 58 -58 z" />
        </clipPath>
      </defs>
      {/* splash arcs */}
      <path d="M18 92 Q60 40 96 66" fill="none" stroke={liquid} strokeWidth="5" strokeLinecap="round" opacity="0.85" />
      <path d="M124 52 Q168 30 196 74" fill="none" stroke={liquid} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <circle cx="20" cy="104" r="5" fill={liquid} />
      <circle cx="200" cy="88" r="4" fill={liquid} />
      <circle cx="186" cy="46" r="3" fill={liquid} />
      {/* cap */}
      <rect x="86" y="18" width="48" height="46" rx="6" fill="#1c1a16" stroke="#d4af37" strokeWidth="2" />
      <rect x="92" y="26" width="6" height="30" rx="3" fill="#d4af37" opacity="0.8" />
      <rect x="104" y="26" width="6" height="30" rx="3" fill="#d4af37" opacity="0.5" />
      {/* neck */}
      <rect x="96" y="64" width="28" height="20" fill="#1c1a16" stroke="#d4af37" strokeWidth="1.5" />
      {/* bottle body */}
      <path d="M70 118 h80 v22 a58 58 0 0 1 58 58 v96 a22 22 0 0 1 -22 22 H34 a22 22 0 0 1 -22 -22 v-96 a58 58 0 0 1 58 -58 z" fill="#141210" stroke="#d4af37" strokeWidth="2.5" />
      <g clipPath="url(#bottleClip)">
        <rect x="12" y={liquidY} width="196" height={liquidH} fill="url(#goldLiquid)" />
        <ellipse cx="110" cy={liquidY} rx="96" ry="10" fill={liquid} opacity="0.9" />
        <rect x="30" y="130" width="14" height="160" rx="7" fill="#ffffff" opacity="0.18" />
      </g>
      <path d="M70 118 h80 v22 a58 58 0 0 1 58 58 v96 a22 22 0 0 1 -22 22 H34 a22 22 0 0 1 -22 -22 v-96 a58 58 0 0 1 58 -58 z" fill="url(#glass)" />
      {/* label */}
      <rect x="62" y="196" width="96" height="72" rx="4" fill="#0a0908" stroke="#d4af37" strokeWidth="1.5" />
      <text x="110" y="228" textAnchor="middle" fill="#d4af37" fontSize="22" fontFamily="Playfair Display, Georgia, serif" fontWeight="700" letterSpacing="3">AURUM</text>
      <text x="110" y="250" textAnchor="middle" fill="#f5efe4" fontSize="9" letterSpacing="4">MAISON DE PARFUM</text>
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [orderDone, setOrderDone] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [toast, setToast] = useState('')
  const [detailId, setDetailId] = useState<string | null>(null)
  const [detailSize, setDetailSize] = useState<Size>('50')
  const [progress, setProgress] = useState(0)
  const fillRef = useRef<HTMLElement | null>(null)

  // quiz state
  const [quizStep, setQuizStep] = useState(0)
  const [answers, setAnswers] = useState<{ occasion?: Occasion; intensity?: Intensity; family?: NoteFam }>({})
  const [quizResult, setQuizResult] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('liquid-gold-perfume-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // ignore
    }
  }, [cart])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(id)
  }, [toast])

  // Scroll-driven gold fill, driven by real scroll position with rAF
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = fillRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1))
      setProgress(total > 0 ? Math.min(1, done / total) : 1)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart])
  const subtotal = useMemo(
    () =>
      cart.reduce((s, i) => {
        const p = PERFUMES.find((x) => x.id === i.id)
        return p ? s + priceOf(p, i.size) * i.qty : s
      }, 0),
    [cart],
  )

  const detail = PERFUMES.find((p) => p.id === detailId) ?? null

  function addToCart(id: string, size: Size) {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === id && i.size === size)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 }
        return next
      }
      return [...prev, { id, size, qty: 1 }]
    })
    setToast(t('cart.added'))
  }

  function setQty(id: string, size: Size, qty: number) {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.id === id && i.size === size))
        : prev.map((i) => (i.id === id && i.size === size ? { ...i, qty } : i)),
    )
  }

  function placeOrder() {
    const errs: { name?: string; email?: string } = {}
    if (!name.trim()) errs.name = t('cart.nameError')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = t('cart.emailError')
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    const num = `AUR-${Math.floor(100000 + Math.random() * 900000)}`
    setOrderDone(num)
    setCart([])
    setCheckoutOpen(false)
  }

  const stageIdx = progress < 0.25 ? 0 : progress < 0.5 ? 1 : progress < 0.8 ? 2 : 3
  const stageKeys = ['pour', 'bloom', 'splash', 'crown'] as const
  const stageKey = stageKeys[stageIdx]
  const stageTitle = t(`fill.${stageKey}`)
  const stageDesc = t(`fill.${stageKey}Desc`)

  // Quiz scoring: +2 for each matching attribute, highest score wins
  function quizScore(p: Perfume): number {
    let s = 0
    if (answers.occasion && p.occasion === answers.occasion) s += 2
    if (answers.intensity && p.intensity === answers.intensity) s += 2
    if (answers.family && p.family === answers.family) s += 2
    return s
  }

  function finishQuiz() {
    const best = [...PERFUMES].sort((a, b) => quizScore(b) - quizScore(a))[0]
    setQuizResult(best.id)
    try {
      localStorage.setItem(QUIZ_KEY, JSON.stringify(answers))
    } catch {
      // ignore
    }
  }

  const quizQuestions = [
    { key: 'q1', field: 'occasion' as const, options: ['day', 'evening', 'special'] as Occasion[] },
    { key: 'q2', field: 'intensity' as const, options: ['light', 'moderate', 'bold'] as Intensity[] },
    { key: 'q3', field: 'family' as const, options: ['citrus', 'floral', 'woody', 'spicy'] as NoteFam[] },
  ]
  const resultPerfume = PERFUMES.find((p) => p.id === quizResult) ?? null
  const whyLine = resultPerfume
    ? `${t(`quiz.options.${answers.occasion}`)} · ${t(`quiz.options.${answers.intensity}`)} · ${t(`quiz.options.${answers.family}`)}`
    : ''

  return (
    <div className="min-h-screen bg-[#0a0908] text-[#f5efe4]">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-[#d4af37]/25 bg-[#0a0908]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <Crown size={24} weight="fill" className="text-[#d4af37]" />
            <span className="font-display text-2xl font-bold tracking-[0.25em] gold-text">AURUM</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#gold" className="hover:text-[#d4af37]">{t('nav.gold')}</a>
            <a href="#collection" className="hover:text-[#d4af37]">{t('nav.collection')}</a>
            <a href="#quiz" className="hover:text-[#d4af37]">{t('nav.quiz')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border gold-border px-3 py-1.5 text-sm font-bold hover:bg-[#d4af37]/10"
            >
              {t('common.language')}
            </button>
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative flex items-center gap-2 rounded-full gold-btn px-4 py-2 text-sm font-extrabold"
              aria-label={t('nav.bag')}
            >
              <ShoppingBag size={18} weight="bold" />
              <span className="hidden sm:inline">{t('nav.bag')}</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#f5efe4] text-xs font-extrabold text-[#1a1405]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(600px 300px at 70% 20%, rgba(212,175,55,0.25), transparent 70%)' }} />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border gold-border px-3 py-1 text-xs font-bold tracking-widest text-[#d4af37] uppercase">
              <Sparkle size={14} weight="fill" /> {t('hero.badge')}
            </p>
            <h1 className="font-display mt-5 text-5xl leading-[1.05] font-bold md:text-6xl">
              <span className="block text-[#f5efe4]">{t('hero.titleA')}</span>
              <span className="shimmer block">{t('hero.titleB')}</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#d8cfba]">{t('hero.sub')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#collection" className="gold-btn rounded-full px-6 py-3 font-extrabold">{t('hero.ctaCollection')}</a>
              <a href="#quiz" className="rounded-full border gold-border px-6 py-3 font-extrabold hover:bg-[#d4af37]/10">{t('hero.ctaQuiz')}</a>
            </div>
            <div className="mt-10 flex gap-8 text-center">
              <div><p className="font-display text-3xl font-bold text-[#d4af37]">6</p><p className="text-xs font-bold tracking-widest text-[#b8ad94] uppercase">{t('hero.statPerfumes')}</p></div>
              <div><p className="font-display text-3xl font-bold text-[#d4af37]">18</p><p className="text-xs font-bold tracking-widest text-[#b8ad94] uppercase">{t('hero.statNotes')}</p></div>
              <div><p className="font-display text-3xl font-bold text-[#d4af37]">1987</p><p className="text-xs font-bold tracking-widest text-[#b8ad94] uppercase">{t('hero.statSince')}</p></div>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <div className="floaty"><Bottle fill={0.72} liquid="#d4af37" liquidDeep="#8a6a2f" big /></div>
            <div className="mt-4 w-full max-w-sm rounded-2xl border gold-border bg-[#141210] p-4">
              <p className="text-xs font-bold tracking-widest text-[#d4af37] uppercase">{t('hero.featured')}</p>
              <p className="font-display mt-1 text-xl font-bold">{t('hero.featuredName')}</p>
              <p className="mt-1 text-sm text-[#d8cfba]">{t('hero.featuredDesc')}</p>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm text-[#b8ad94]">{t('common.from')} <span className="text-lg font-extrabold text-[#d4af37]">{formatPrice(185)}</span></p>
                <button onClick={() => { setDetailId('aurumNoir'); setDetailSize('50') }} className="rounded-full gold-btn px-4 py-2 text-sm font-extrabold">{t('collection.viewDetails')}</button>
              </div>
            </div>
          </div>
        </div>
        <p className="relative pb-8 text-center text-sm font-bold text-[#d4af37]">
          <a href="#gold" className="inline-flex items-center gap-2">{t('hero.scroll')} <ArrowDown size={16} /></a>
        </p>
      </section>

      {/* Scroll-driven liquid gold fill */}
      <section id="gold" ref={fillRef} className="relative h-[320vh]">
        <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-4">
          <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(700px 400px at 50% ${100 - progress * 60}%, rgba(212,175,55,${0.08 + progress * 0.22}), transparent 70%)` }} />
          <h2 className="font-display relative text-center text-4xl font-bold md:text-5xl">
            <span className="gold-text">{t('fill.title')}</span>
          </h2>
          <p className="relative mt-3 max-w-xl text-center text-[#d8cfba]">{t('fill.sub')}</p>

          <div className="relative mt-8 flex items-end gap-8 md:gap-14">
            {/* gold vessel that fills with scroll */}
            <div className="relative h-72 w-40 overflow-hidden rounded-t-full rounded-b-3xl border-2 border-[#d4af37]/60 bg-[#141210] md:h-80 md:w-48">
              <div
                className="absolute inset-x-0 bottom-0 transition-none"
                style={{
                  height: `${Math.round(progress * 100)}%`,
                  background: 'linear-gradient(180deg, #f9e08a 0%, #d4af37 45%, #8a6a2f 100%)',
                }}
              />
              <div
                className="absolute inset-x-0 h-6 rounded-[50%] bg-[#f9e08a]/80 blur-[2px]"
                style={{ bottom: `calc(${Math.round(progress * 100)}% - 12px)` }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Drop size={40} weight="fill" className="text-[#0a0908]/60" style={{ transform: `translateY(${(1 - progress) * 40}px) rotate(${progress * 120}deg)` }} />
              </div>
            </div>
            <div style={{ transform: `scale(${0.85 + progress * 0.3}) rotate(${(progress - 0.5) * 8}deg)`, transition: 'transform 0.1s linear' }}>
              <Bottle fill={0.15 + progress * 0.8} liquid="#d4af37" liquidDeep="#8a6a2f" />
            </div>
          </div>

          {/* progress bar + stage */}
          <div className="relative mt-8 w-full max-w-md">
            <div className="flex items-center justify-between text-sm font-bold">
              <span>{t('fill.stage')}: <span className="text-[#d4af37]">{stageTitle}</span></span>
              <span className="font-display text-2xl text-[#d4af37]">{Math.round(progress * 100)}%</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#2a251c]">
              <div className="h-full rounded-full" style={{ width: `${progress * 100}%`, background: 'linear-gradient(90deg, #8a6a2f, #d4af37, #f9e08a)' }} />
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-bold text-[#b8ad94]">
              {stageKeys.map((k) => (
                <span key={k} className={k === stageKey ? 'text-[#d4af37]' : ''}>{t(`fill.${k}`)}</span>
              ))}
            </div>
            <p className="mt-3 text-center text-sm text-[#d8cfba]">{stageDesc}</p>
            <p className="mt-1 text-center text-xs text-[#b8ad94]">{t('fill.hint')}</p>
          </div>
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-center text-4xl font-bold md:text-5xl"><span className="gold-text">{t('collection.title')}</span></h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[#d8cfba]">{t('collection.sub')}</p>
        <p className="mt-3 text-center text-xs font-bold tracking-widest text-[#b8ad94] uppercase">
          <span className="rounded-full border gold-border px-2 py-0.5">{t('common.demo')}</span> {t('collection.demoNote')}
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PERFUMES.map((p) => (
            <article key={p.id} className="group rounded-3xl border gold-border bg-[#141210] p-5 transition hover:border-[#d4af37] hover:shadow-[0_0_40px_rgba(212,175,55,0.15)]">
              <div className="flex justify-center rounded-2xl bg-[#0a0908] py-4">
                <Bottle fill={0.62} liquid={p.liquid} liquidDeep={p.liquidDeep} />
              </div>
              <p className="mt-4 text-xs font-bold tracking-widest text-[#d4af37] uppercase">{t(`collection.items.${p.id}.family`)}</p>
              <h3 className="font-display mt-1 text-2xl font-bold">{t(`collection.items.${p.id}.name`)}</h3>
              <p className="mt-2 min-h-14 text-sm leading-relaxed text-[#d8cfba]">{t(`collection.items.${p.id}.desc`)}</p>
              <p className="mt-2 text-sm text-[#b8ad94]">{t('collection.notes')}: {t(`collection.items.${p.id}.top`)} · {t(`collection.items.${p.id}.heart`)}</p>
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-[#b8ad94]">{t('common.from')} <span className="text-xl font-extrabold text-[#d4af37]">{formatPrice(p.price50)}</span></p>
                <div className="flex gap-2">
                  <button onClick={() => { setDetailId(p.id); setDetailSize('50') }} className="rounded-full border gold-border px-3 py-2 text-sm font-bold hover:bg-[#d4af37]/10">{t('collection.viewDetails')}</button>
                  <button onClick={() => addToCart(p.id, '50')} className="rounded-full gold-btn px-3 py-2 text-sm font-extrabold">{t('collection.add')}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Scent quiz */}
      <section id="quiz" className="border-y border-[#d4af37]/25 bg-[#100e0b]">
        <div className="mx-auto max-w-3xl px-4 py-16">
          <h2 className="font-display text-center text-4xl font-bold md:text-5xl"><span className="gold-text">{t('quiz.title')}</span></h2>
          <p className="mt-3 text-center text-[#d8cfba]">{t('quiz.sub')}</p>
          {quizStep === 0 && !quizResult && (
            <div className="mt-8 text-center">
              <p className="text-sm text-[#b8ad94]">{t('quiz.startHint')}</p>
              <button onClick={() => setQuizStep(1)} className="gold-btn mt-5 rounded-full px-8 py-3 font-extrabold">{t('quiz.start')}</button>
            </div>
          )}
          {quizStep >= 1 && quizStep <= 3 && !quizResult && (
            <div className="mt-8 rounded-3xl border gold-border bg-[#141210] p-6">
              <p className="text-sm font-bold text-[#d4af37]">{t('quiz.question')} {quizStep} / 3</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#2a251c]">
                <div className="h-full bg-[#d4af37]" style={{ width: `${(quizStep / 3) * 100}%` }} />
              </div>
              <h3 className="font-display mt-5 text-2xl font-bold">{t(`quiz.${quizQuestions[quizStep - 1].key}`)}</h3>
              <div className="mt-5 grid gap-3">
                {quizQuestions[quizStep - 1].options.map((opt) => {
                  const field = quizQuestions[quizStep - 1].field
                  const selected = answers[field] === opt
                  return (
                    <button
                      key={opt}
                      onClick={() => setAnswers((a) => ({ ...a, [field]: opt }))}
                      className={`rounded-2xl border px-4 py-3 text-start font-bold transition ${selected ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f9e08a]' : 'gold-border hover:bg-[#d4af37]/5'}`}
                    >
                      {t(`quiz.options.${opt}`)}
                    </button>
                  )
                })}
              </div>
              <div className="mt-6 flex justify-between">
                <button
                  onClick={() => setQuizStep((s) => s - 1)}
                  className="rounded-full border gold-border px-5 py-2 font-bold hover:bg-[#d4af37]/10"
                >
                  {t('quiz.back')}
                </button>
                <button
                  onClick={() => (quizStep === 3 ? finishQuiz() : setQuizStep((s) => s + 1))}
                  disabled={!answers[quizQuestions[quizStep - 1].field]}
                  className="rounded-full gold-btn px-6 py-2 font-extrabold disabled:opacity-40"
                >
                  {quizStep === 3 ? t('quiz.result') : t('quiz.next')}
                </button>
              </div>
            </div>
          )}
          {quizResult && resultPerfume && (
            <div className="mt-8 rounded-3xl border border-[#d4af37] bg-[#141210] p-6 text-center">
              <Crown size={36} weight="fill" className="mx-auto text-[#d4af37]" />
              <p className="mt-3 text-sm font-bold tracking-widest text-[#d4af37] uppercase">{t('quiz.result')}</p>
              <p className="font-display mt-1 text-4xl font-bold gold-text">{t(`collection.items.${resultPerfume.id}.name`)}</p>
              <p className="mx-auto mt-3 max-w-md text-[#d8cfba]">{t(`collection.items.${resultPerfume.id}.desc`)}</p>
              <p className="mt-4 text-sm"><span className="font-bold text-[#d4af37]">{t('quiz.why')}: </span>{whyLine}</p>
              <p className="mt-2 text-lg font-extrabold">{t('common.from')} <span className="text-[#d4af37]">{formatPrice(resultPerfume.price50)}</span></p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button onClick={() => addToCart(resultPerfume.id, '50')} className="rounded-full gold-btn px-6 py-3 font-extrabold">{t('quiz.addResult')}</button>
                <button
                  onClick={() => { setQuizResult(null); setAnswers({}); setQuizStep(0) }}
                  className="rounded-full border gold-border px-6 py-3 font-bold hover:bg-[#d4af37]/10"
                >
                  {t('quiz.restart')}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="font-display text-2xl font-bold tracking-[0.25em] gold-text">AURUM</p>
            <p className="mt-1 text-sm text-[#d8cfba]">{t('footer.tagline')}</p>
          </div>
          <div className="text-sm text-[#b8ad94]">
            <p className="font-bold text-[#f5efe4]">{t('footer.hoursTitle')}</p>
            <p>{t('footer.hours')}</p>
          </div>
        </div>
        <p className="mt-8 border-t border-[#d4af37]/20 pt-4 text-xs text-[#b8ad94]">{t('footer.demo')}</p>
        <p className="mt-1 text-xs text-[#b8ad94]">© 2026 {t('footer.rights')}</p>
      </footer>

      {/* Detail modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" onClick={() => setDetailId(null)}>
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border gold-border bg-[#141210] p-6 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-widest text-[#d4af37] uppercase">{t(`collection.items.${detail.id}.family`)}</p>
                <h3 className="font-display text-3xl font-bold">{t(`collection.items.${detail.id}.name`)}</h3>
              </div>
              <button onClick={() => setDetailId(null)} aria-label={t('common.close')} className="rounded-full border gold-border p-2 hover:bg-[#d4af37]/10"><X size={18} /></button>
            </div>
            <div className="mt-4 flex flex-col gap-6 sm:flex-row">
              <div className="flex justify-center rounded-2xl bg-[#0a0908] px-6 py-4">
                <Bottle fill={0.72} liquid={detail.liquid} liquidDeep={detail.liquidDeep} big />
              </div>
              <div className="flex-1">
                <p className="font-bold text-[#d4af37]">{t('detail.description')}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#d8cfba]">{t(`collection.items.${detail.id}.desc`)}</p>
                <p className="mt-4 font-bold text-[#d4af37]">{t('detail.notesTitle')}</p>
                <dl className="mt-2 space-y-2 text-sm">
                  <div className="flex gap-2"><dt className="w-24 shrink-0 font-bold">{t('detail.top')}</dt><dd className="text-[#d8cfba]">{t(`collection.items.${detail.id}.top`)}</dd></div>
                  <div className="flex gap-2"><dt className="w-24 shrink-0 font-bold">{t('detail.heart')}</dt><dd className="text-[#d8cfba]">{t(`collection.items.${detail.id}.heart`)}</dd></div>
                  <div className="flex gap-2"><dt className="w-24 shrink-0 font-bold">{t('detail.base')}</dt><dd className="text-[#d8cfba]">{t(`collection.items.${detail.id}.base`)}</dd></div>
                </dl>
                <p className="mt-5 font-bold text-[#d4af37]">{t('detail.size')}</p>
                <div className="mt-2 flex gap-2">
                  {(['50', '100'] as Size[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setDetailSize(s)}
                      className={`rounded-full border px-4 py-2 text-sm font-bold ${detailSize === s ? 'border-[#d4af37] bg-[#d4af37]/15 text-[#f9e08a]' : 'gold-border hover:bg-[#d4af37]/5'}`}
                    >
                      {t(`detail.size${s}`)} — {formatPrice(priceOf(detail, s))}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <p className="font-display text-3xl font-bold text-[#d4af37]">{formatPrice(priceOf(detail, detailSize))}</p>
                  <button
                    onClick={() => { addToCart(detail.id, detailSize); setDetailId(null) }}
                    className="rounded-full gold-btn px-6 py-3 font-extrabold"
                  >
                    {t('detail.add')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onClick={() => setDrawerOpen(false)}>
          <div className="flex h-full w-full max-w-md flex-col bg-[#141210] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#d4af37]/25 p-5">
              <h3 className="font-display text-2xl font-bold">{t('cart.title')} {cartCount > 0 && <span className="text-[#d4af37]">({cartCount})</span>}</h3>
              <button onClick={() => setDrawerOpen(false)} aria-label={t('cart.close')} className="rounded-full border gold-border p-2 hover:bg-[#d4af37]/10"><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag size={44} className="mx-auto text-[#d4af37]" />
                  <p className="mt-3 font-bold">{t('cart.empty')}</p>
                  <p className="mt-1 text-sm text-[#b8ad94]">{t('cart.emptyHint')}</p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {cart.map((item) => {
                    const p = PERFUMES.find((x) => x.id === item.id)!
                    return (
                      <li key={`${item.id}-${item.size}`} className="flex gap-3 rounded-2xl border gold-border bg-[#0a0908] p-3">
                        <div className="flex w-12 shrink-0 justify-center rounded-xl bg-[#141210] py-1">
                          <Bottle fill={0.6} liquid={p.liquid} liquidDeep={p.liquidDeep} mini />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold">{t(`collection.items.${p.id}.name`)}</p>
                          <p className="text-xs text-[#b8ad94]">{t(`detail.size${item.size}`)} · {formatPrice(priceOf(p, item.size))}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <button onClick={() => setQty(item.id, item.size, item.qty - 1)} aria-label={t('cart.qty')} className="rounded-full border gold-border p-1.5 hover:bg-[#d4af37]/10"><Minus size={14} /></button>
                            <span className="w-6 text-center font-bold">{item.qty}</span>
                            <button onClick={() => setQty(item.id, item.size, item.qty + 1)} aria-label={t('cart.qty')} className="rounded-full border gold-border p-1.5 hover:bg-[#d4af37]/10"><Plus size={14} /></button>
                            <button onClick={() => setQty(item.id, item.size, 0)} aria-label={t('cart.remove')} className="ms-auto rounded-full border gold-border p-1.5 text-red-300 hover:bg-red-500/10"><Trash size={14} /></button>
                          </div>
                        </div>
                        <p className="font-extrabold text-[#d4af37]">{formatPrice(priceOf(p, item.size) * item.qty)}</p>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
            {cart.length > 0 && (
              <div className="border-t border-[#d4af37]/25 p-5">
                <div className="flex justify-between text-sm text-[#d8cfba]"><span>{t('cart.subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
                <div className="mt-1 flex justify-between text-lg font-extrabold"><span>{t('cart.total')}</span><span className="text-[#d4af37]">{formatPrice(subtotal)}</span></div>
                <button onClick={() => setCheckoutOpen(true)} className="gold-btn mt-4 w-full rounded-full py-3 font-extrabold">{t('cart.checkout')}</button>
                <button onClick={() => setCart([])} className="mt-2 w-full rounded-full border gold-border py-2 text-sm font-bold hover:bg-[#d4af37]/10">{t('cart.clear')}</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4" onClick={() => setCheckoutOpen(false)}>
          <div className="w-full max-w-md rounded-3xl border gold-border bg-[#141210] p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-2xl font-bold">{t('cart.checkout')}</h3>
            <p className="mt-1 text-xs text-[#b8ad94]">{t('cart.demoNote')}</p>
            <label className="mt-5 block text-sm font-bold">{t('cart.name')}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border gold-border bg-[#0a0908] px-3 py-2.5 text-[#f5efe4] outline-none focus:border-[#d4af37]"
            />
            {errors.name && <p className="mt-1 text-xs font-bold text-red-300">{errors.name}</p>}
            <label className="mt-4 block text-sm font-bold">{t('cart.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border gold-border bg-[#0a0908] px-3 py-2.5 text-[#f5efe4] outline-none focus:border-[#d4af37]"
            />
            {errors.email && <p className="mt-1 text-xs font-bold text-red-300">{errors.email}</p>}
            <p className="mt-4 flex justify-between font-extrabold"><span>{t('cart.total')}</span><span className="text-[#d4af37]">{formatPrice(subtotal)}</span></p>
            <button onClick={placeOrder} className="gold-btn mt-4 w-full rounded-full py-3 font-extrabold">{t('cart.placeOrder')}</button>
            <button onClick={() => setCheckoutOpen(false)} className="mt-2 w-full rounded-full border gold-border py-2 text-sm font-bold hover:bg-[#d4af37]/10">{t('cart.continue')}</button>
          </div>
        </div>
      )}

      {/* Order confirmation */}
      {orderDone && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4" onClick={() => setOrderDone(null)}>
          <div className="w-full max-w-md rounded-3xl border border-[#d4af37] bg-[#141210] p-8 text-center" onClick={(e) => e.stopPropagation()}>
            <CheckCircle size={52} weight="fill" className="mx-auto text-[#d4af37]" />
            <h3 className="font-display mt-3 text-3xl font-bold">{t('cart.confirmTitle')}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#d8cfba]">{t('cart.confirmBody')}</p>
            <p className="mt-4 text-sm font-bold">{t('cart.orderNumber')}: <span className="text-[#d4af37]">{orderDone}</span></p>
            <button onClick={() => setOrderDone(null)} className="gold-btn mt-6 w-full rounded-full py-3 font-extrabold">{t('cart.continue')}</button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[80] -translate-x-1/2 rounded-full border border-[#d4af37] bg-[#141210] px-5 py-2.5 text-sm font-bold shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  )
}
