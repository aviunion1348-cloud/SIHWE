import { useEffect, useState } from 'react'
import Hero from './components/Hero'
import Console from './components/Console'
import Modules from './components/Modules'
import { Doctrine, Funding, Security, Footer } from './components/Sections'
import { cue, isMuted, onMuteChange, primeAudio, setMuted } from './engine/audio'

function ScrollRail() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setP(h > 0 ? window.scrollY / h : 0)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  return (
    <div className="fixed left-0 top-0 z-[900] h-0.5 w-full bg-transparent">
      <div
        className="h-full bg-white/85 transition-[width] duration-150"
        style={{ width: `${p * 100}%` }}
      />
    </div>
  )
}

function SoundToggle() {
  const [m, setM] = useState(isMuted())
  useEffect(() => onMuteChange(setM), [])
  return (
    <button
      onClick={() => { primeAudio(); setMuted(!m); if (m) cue('boot') }}
      onMouseEnter={() => cue('hover')}
      aria-label={m ? 'Enable console audio' : 'Mute console audio'}
      className="liquid-glass fixed bottom-5 right-5 z-[900] grid h-11 w-11 place-items-center rounded-full border border-white/20 text-sm transition hover:bg-white hover:text-black"
    >
      {m ? '🔇' : '🔊'}
    </button>
  )
}

export default function App() {
  useEffect(() => {
    // WebAudio needs a gesture before it will make a sound. Prime on the first
    // interaction of any kind, then stop listening.
    const kick = () => { primeAudio(); cue('boot') }
    const opts = { once: true, passive: true } as const
    window.addEventListener('pointerdown', kick, opts)
    window.addEventListener('keydown', kick, opts)
    return () => {
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
    }
  }, [])

  return (
    <main id="top" className="grain relative">
      <ScrollRail />
      <SoundToggle />
      <Hero />
      <Doctrine />
      <Modules />
      <Console />
      <Funding />
      <Security />
      <Footer />
    </main>
  )
}
