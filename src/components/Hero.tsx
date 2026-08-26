import { useEffect, useRef, useState } from 'react'
import { AnimatedHeading, FadeIn } from './Motion'
import { cue, primeAudio } from '../engine/audio'

const NAV = [
  { label: 'Doctrine', href: '#doctrine' },
  { label: 'Modules', href: '#modules' },
  { label: 'Live Corridor', href: '#corridor' },
  { label: 'Funding', href: '#funding' }
]

const HERO_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4'

export default function Hero() {
  const vid = useRef<HTMLVideoElement | null>(null)
  const [videoDown, setVideoDown] = useState(false)

  useEffect(() => {
    const v = vid.current
    if (!v) return
    // Some browsers refuse the autoplay promise until a gesture even when
    // muted. Swallow it rather than logging a rejection into the console.
    const p = v.play()
    if (p && typeof p.catch === 'function') p.catch(() => undefined)
  }, [])

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <video
        ref={vid}
        className="absolute inset-0 h-full w-full object-cover"
        src={HERO_VIDEO}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setVideoDown(true)}
      />
      {videoDown && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#0b1a24,#000_70%)]" />
      )}

      <div className="relative z-10 flex h-full flex-col">
        <div className="px-6 pt-6 md:px-12 lg:px-16">
          <nav className="liquid-glass flex items-center justify-between rounded-xl px-4 py-2">
            <a
              href="#top"
              className="text-2xl font-semibold tracking-tight"
              onMouseEnter={() => cue('hover')}
            >
              SANJAYA
            </a>
            <div className="hidden items-center gap-8 md:flex">
              {NAV.map(n => (
                <a
                  key={n.href}
                  href={n.href}
                  className="text-sm transition hover:text-gray-300"
                  onMouseEnter={() => cue('hover')}
                  onClick={() => cue('select')}
                >
                  {n.label}
                </a>
              ))}
            </div>
            <a
              href="#corridor"
              className="rounded-lg bg-white px-6 py-2 text-sm font-medium text-black transition hover:bg-gray-100"
              onMouseEnter={() => cue('hover')}
              onClick={() => { primeAudio(); cue('arm') }}
            >
              Open Console
            </a>
          </nav>
        </div>

        <div className="flex flex-1 flex-col justify-end px-6 pb-12 md:px-12 lg:grid lg:grid-cols-2 lg:items-end lg:px-16 lg:pb-16">
          <div>
            <AnimatedHeading
              text={'Sees. Decides. Acts.\nBefore seconds become tragedies.'}
              className="mb-4 text-4xl font-normal md:text-5xl lg:text-6xl xl:text-7xl"
              style={{ letterSpacing: '-0.04em' }}
            />
            <FadeIn delay={800} duration={1000}>
              <p className="mb-5 max-w-xl text-base text-gray-300 md:text-lg">
                One hundred forty two solar edge nodes across Jaipur. Green corridors settled in
                milliseconds, on the real road graph, with zero video leaving the device.
              </p>
            </FadeIn>
            <FadeIn delay={1200} duration={1000}>
              <div className="flex flex-wrap gap-4">
                <a
                  href="#corridor"
                  className="rounded-lg bg-white px-8 py-3 font-medium text-black transition hover:bg-gray-100"
                  onMouseEnter={() => cue('hover')}
                  onClick={() => { primeAudio(); cue('siren') }}
                >
                  Find me a corridor
                </a>
                <a
                  href="#modules"
                  className="liquid-glass rounded-lg border border-white/20 px-8 py-3 font-medium text-white transition hover:bg-white hover:text-black"
                  onMouseEnter={() => cue('hover')}
                  onClick={() => { primeAudio(); cue('select') }}
                >
                  Explore the five modules
                </a>
              </div>
            </FadeIn>
          </div>

          <div className="mt-10 flex items-end justify-start lg:mt-0 lg:justify-end">
            <FadeIn delay={1400} duration={1000}>
              <div className="liquid-glass rounded-xl border border-white/20 px-6 py-3">
                <span className="text-lg font-light md:text-xl lg:text-2xl">
                  Sense. Verify. Decide. Heal. Audit.
                </span>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  )
}
