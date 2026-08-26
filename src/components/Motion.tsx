import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export function FadeIn({
  children,
  delay = 0,
  duration = 1000,
  className = ''
}: { children: ReactNode; delay?: number; duration?: number; className?: string }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setShown(true), delay)
    return () => window.clearTimeout(t)
  }, [delay])
  return (
    <div
      className={`transition-opacity ${className}`}
      style={{ opacity: shown ? 1 : 0, transitionDuration: `${duration}ms` }}
    >
      {children}
    </div>
  )
}

export function AnimatedHeading({
  text,
  delay = 200,
  charDelay = 30,
  className = '',
  style
}: { text: string; delay?: number; charDelay?: number; className?: string; style?: CSSProperties }) {
  const [go, setGo] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setGo(true), delay)
    return () => window.clearTimeout(t)
  }, [delay])
  const lines = text.split('\n')
  return (
    <h1 className={className} style={style}>
      {lines.map((line, li) => (
        <span key={li} className="block">
          {Array.from(line).map((ch, ci) => (
            <span
              key={ci}
              className="inline-block"
              style={{
                opacity: go ? 1 : 0,
                transform: go ? 'translateX(0)' : 'translateX(-18px)',
                transition: 'opacity 500ms, transform 500ms',
                transitionDelay: `${li * line.length * charDelay + ci * charDelay}ms`
              }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}

/* Reveals a block the first time it crosses into view. Used everywhere below
 * the fold so the page has motion without a scroll library. */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  className = ''
}: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) { setSeen(true); io.disconnect() }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -8% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: seen ? 1 : 0,
        transform: seen ? 'translateY(0)' : `translateY(${y}px)`,
        transition: `opacity 760ms cubic-bezier(.16,1,.3,1) ${delay}ms, transform 760ms cubic-bezier(.16,1,.3,1) ${delay}ms`
      }}
    >
      {children}
    </div>
  )
}

/* Counts a number up when it first appears. Tabular figures keep the layout
 * from shivering while it runs. */
export function Counter({
  to,
  duration = 1400,
  decimals = 0,
  prefix = '',
  suffix = ''
}: { to: number; duration?: number; decimals?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [v, setV] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const run = () => {
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        setV(to * eased)
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    if (typeof IntersectionObserver === 'undefined') { setV(to); return }
    const io = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) { run(); io.disconnect() }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to, duration])
  return <span ref={ref} className="tnum">{prefix}{v.toFixed(decimals)}{suffix}</span>
}
