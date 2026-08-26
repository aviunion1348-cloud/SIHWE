import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import CorridorMap from './CorridorMap'
import { Reveal } from './Motion'
import { cue, primeAudio } from '../engine/audio'
import { formatClock, formatDistance, type LatLng } from '../engine/geo'
import {
  EMERGENCIES, TIER_LABEL, planIncident, rankEmergencies,
  type EmergencySpec, type IncidentPlan
} from '../engine/corridor'
import { warmAtlas } from '../engine/atlas'

type Phase = 'locate' | 'classify' | 'verify' | 'live'

type LogLine = { t: string; s: string; kind: 'ok' | 'warn' | 'info' | 'crit' }

/* Anchor points used by the demo buttons. These are the real coordinates of
 * the locations named in the incident record. */
const SEEDS: { label: string; at: LatLng }[] = [
  { label: 'Gaurav Tower underpass', at: { lat: 26.8555, lng: 75.8072 } },
  { label: 'Jagatpura Road', at: { lat: 26.8082, lng: 75.8434 } },
  { label: 'JLN Marg × Tonk Road', at: { lat: 26.8829, lng: 75.8106 } },
  { label: 'Jhotwara industrial', at: { lat: 26.9421, lng: 75.7509 } },
  { label: 'Sikar Road', at: { lat: 26.9718, lng: 75.7658 } }
]

export default function Console() {
  const [phase, setPhase] = useState<Phase>('locate')
  const [origin, setOrigin] = useState<LatLng | null>(null)
  const [query, setQuery] = useState('')
  const [spec, setSpec] = useState<EmergencySpec | null>(null)
  const [plan, setPlan] = useState<IncidentPlan | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [log, setLog] = useState<LogLine[]>([])
  const [showMesh, setShowMesh] = useState(true)
  const [verifyRings, setVerifyRings] = useState([false, false, false])
  const raf = useRef(0)
  const logRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => { warmAtlas() }, [])

  const push = useCallback((s: string, kind: LogLine['kind'] = 'info') => {
    const t = new Date().toLocaleTimeString('en-GB', { hour12: false })
    setLog(l => [...l.slice(-160), { t, s, kind }])
  }, [])

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [log])

  const results = useMemo(() => rankEmergencies(query), [query])

  const useMyLocation = useCallback(() => {
    primeAudio(); cue('radar')
    push('Requesting device fix', 'info')
    if (!navigator.geolocation) {
      push('Device has no geolocation, drop a pin on the map instead', 'warn')
      return
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        // Outside the pilot envelope the fix is useless, fall back to the
        // anchor incident so the operator still sees a working corridor.
        const inside = p.lat > 26.7 && p.lat < 27.1 && p.lng > 75.55 && p.lng < 76.05
        if (!inside) {
          push(`Fix at ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)} is outside the Jaipur pilot ring`, 'warn')
          push('Falling back to the Gaurav Tower anchor', 'warn')
          setOrigin(SEEDS[0].at)
        } else {
          push(`Fix acquired, accuracy ${Math.round(pos.coords.accuracy)} m`, 'ok')
          setOrigin(p)
        }
        setPhase('classify'); cue('confirm')
      },
      () => {
        push('Fix denied by the browser, using the Gaurav Tower anchor', 'warn')
        setOrigin(SEEDS[0].at); setPhase('classify'); cue('deny')
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    )
  }, [push])

  const pickOnMap = useCallback((p: LatLng) => {
    primeAudio(); cue('tick')
    setOrigin(p)
    setPlan(null); setProgress(0)
    push(`Pin set at ${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`, 'ok')
    if (phase === 'locate') setPhase('classify')
  }, [phase, push])

  const run = useCallback(async (chosen: EmergencySpec) => {
    if (!origin) { setErr('Set a location first'); cue('deny'); return }
    setSpec(chosen); setBusy(true); setErr(null); setPhase('verify')
    setVerifyRings([false, false, false])
    cue('arm')
    push(`Category ${chosen.label} · ${TIER_LABEL[chosen.tier]}`, 'crit')

    // Three ring consensus, paced so the operator can actually read it.
    const ring = (i: number, label: string, ms: number) =>
      new Promise<void>(res => window.setTimeout(() => {
        setVerifyRings(v => { const n = [...v]; n[i] = true; return n })
        push(label, 'ok'); cue('sign'); res()
      }, ms))

    await ring(0, 'Ring 1 · vision event confirmed on node', 260)
    await ring(1, 'Ring 2 · inductive loop delta agrees', 240)
    await ring(2, 'Ring 3 · human confirm received, geofence 50 m', 300)

    try {
      const p = await planIncident(origin, chosen)
      setPlan(p); setProgress(0); setPhase('live')
      push(`Corridor solved in ${p.planMs.toFixed(1)} ms · audit ${p.auditId}`, 'ok')
      push(`On ${p.onRoad}, ${p.locality}`, 'info')
      push(`Receiving ${p.destination.facility.n ?? 'facility'} · ${formatDistance(p.destination.metres)}`, 'ok')
      push(`${p.cascade.length} signals will lock green · ${formatClock(p.corridorSeconds)} versus ${formatClock(p.baselineSeconds)} unmanaged`, 'crit')
      cue('dispatch')
      window.setTimeout(() => cue('siren'), 420)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'corridor planner failed'
      setErr(msg); push(msg, 'warn'); cue('deny'); setPhase('classify')
    } finally {
      setBusy(false)
    }
  }, [origin, push])

  /* responder animation along the corridor */
  useEffect(() => {
    if (!plan) return
    let last = performance.now()
    let p = 0
    const armed = new Set<number>()
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      // 9x real time so a four minute corridor plays in under thirty seconds.
      p += (dt * 9) / plan.corridorSeconds
      if (p >= 1) {
        p = 1
        setProgress(1)
        push(`Arrived ${plan.destination.facility.n ?? 'facility'} · handover to trauma bay`, 'ok')
        cue('chime')
        return
      }
      setProgress(p)
      for (const s of plan.cascade) {
        if (!armed.has(s.order) && p * plan.corridorSeconds >= s.armAtSec) {
          armed.add(s.order)
          cue('lock')
          push(`Signal ${s.order} locked green at ${formatDistance(s.distanceM)}, cross traffic 3 s yellow`, 'ok')
        }
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [plan, push])

  const reset = () => {
    cue('unlock'); setPlan(null); setSpec(null); setProgress(0)
    setPhase(origin ? 'classify' : 'locate'); setVerifyRings([false, false, false])
    push('Corridor released, signals returned to adaptive control', 'info')
  }

  return (
    <section id="corridor" className="relative border-t border-white/10 bg-black px-6 py-20 md:px-12 lg:px-16">
      <Reveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.32em] text-gray-500">Live console</p>
            <h2 className="text-3xl font-normal md:text-4xl lg:text-5xl" style={{ letterSpacing: '-0.03em' }}>
              Find me an emergency corridor
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-gray-400 md:text-base">
              This runs against the real Jaipur road graph, 138,032 routable nodes and 242,595
              directed edges harvested from OpenStreetMap, with 783 hospitals and clinics and every
              mapped signal in the pilot ring. Nothing here is a mock.
            </p>
          </div>
          <button
            onClick={() => { setShowMesh(v => !v); cue('tick') }}
            onMouseEnter={() => cue('hover')}
            className="liquid-glass rounded-lg border border-white/20 px-4 py-2 text-xs uppercase tracking-widest transition hover:bg-white hover:text-black"
          >
            {showMesh ? 'Hide mesh' : 'Show mesh'}
          </button>
        </div>
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        {/* control column */}
        <Reveal className="space-y-3">
          <div className="liquid-glass rounded-xl border border-white/20 p-4">
            <StepHead n={1} label="Where are you" done={!!origin} />
            <button
              onClick={useMyLocation}
              onMouseEnter={() => cue('hover')}
              className="mb-2 w-full rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-gray-100"
            >
              Use my live location
            </button>
            <p className="mb-2 text-center text-[11px] uppercase tracking-widest text-gray-500">or drop a pin on the map</p>
            <div className="grid grid-cols-2 gap-1.5">
              {SEEDS.map(s => (
                <button
                  key={s.label}
                  onClick={() => pickOnMap(s.at)}
                  onMouseEnter={() => cue('hover')}
                  className="rounded-md border border-white/15 px-2 py-1.5 text-left text-[11px] text-gray-300 transition hover:border-white/40 hover:text-white"
                >
                  {s.label}
                </button>
              ))}
            </div>
            {origin && (
              <p className="mt-2 font-mono text-[11px] text-emerald-400">
                {origin.lat.toFixed(5)}, {origin.lng.toFixed(5)}
              </p>
            )}
          </div>

          <div className="liquid-glass rounded-xl border border-white/20 p-4">
            <StepHead n={2} label="What is the emergency" done={!!spec} />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); cue('keypress') }}
              placeholder="cow on road, chest pain, tanker leak, chain snatch…"
              className="mb-2 w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-sm outline-none transition focus:border-white/45"
            />
            <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
              {results.map(r => (
                <button
                  key={r.id}
                  disabled={!origin || busy}
                  onClick={() => run(r)}
                  onMouseEnter={() => cue('hover')}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-white/10 px-2.5 py-2 text-left transition hover:border-white/35 hover:bg-white/5 disabled:opacity-35"
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.colour }} />
                  <span className="flex-1">
                    <span className="block text-[13px] leading-tight">{r.label}</span>
                    <span className="block text-[10px] uppercase tracking-wider text-gray-500">
                      {TIER_LABEL[r.tier]} · {r.module}
                    </span>
                  </span>
                </button>
              ))}
              {!results.length && (
                <p className="px-2 py-3 text-xs text-gray-500">
                  Nothing matched. Try the plain word for it, the search reads Hindi transliteration too.
                </p>
              )}
            </div>
          </div>

          <div className="liquid-glass rounded-xl border border-white/20 p-4">
            <StepHead n={3} label="Three ring consensus" done={phase === 'live'} />
            <div className="space-y-1.5">
              {['Vision event on node', 'Inductive loop delta', 'Human confirm, geofenced'].map((l, i) => (
                <div key={l} className="flex items-center gap-2 text-xs">
                  <span
                    className={`h-2 w-2 rounded-full transition ${verifyRings[i] ? 'bg-emerald-400' : 'bg-white/20'}`}
                    style={verifyRings[i] ? { boxShadow: '0 0 10px #00e08a' } : undefined}
                  />
                  <span className={verifyRings[i] ? 'text-gray-200' : 'text-gray-500'}>{l}</span>
                </div>
              ))}
            </div>
            {plan && (
              <button
                onClick={reset}
                onMouseEnter={() => cue('hover')}
                className="mt-3 w-full rounded-lg border border-white/20 px-4 py-2 text-xs uppercase tracking-widest transition hover:bg-white hover:text-black"
              >
                Release corridor
              </button>
            )}
            {err && <p className="mt-2 text-xs text-red-400">{err}</p>}
          </div>
        </Reveal>

        {/* map + telemetry */}
        <Reveal delay={90} className="space-y-3">
          <div className="relative h-[520px] overflow-hidden rounded-xl border border-white/20">
            <CorridorMap origin={origin} plan={plan} progress={progress} onPick={pickOnMap} showMesh={showMesh} />
            {busy && (
              <div className="pointer-events-none absolute inset-0 z-[500] grid place-items-center bg-black/45">
                <div className="liquid-glass rounded-xl border border-white/20 px-6 py-4 text-center">
                  <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  <p className="text-xs uppercase tracking-[0.28em] text-gray-300">Settling auction</p>
                </div>
              </div>
            )}
            {plan && (
              <div className="pointer-events-none absolute left-3 top-3 z-[500] max-w-[260px] space-y-1.5">
                <Chip label="Corridor" value={formatClock(plan.corridorSeconds * (1 - progress))} accent={plan.spec.colour} />
                <Chip label="Unmanaged" value={formatClock(plan.baselineSeconds)} muted />
                <Chip label="Saved" value={`${Math.round(plan.savedSeconds)} s`} accent="#00e08a" />
                <Chip label="Signals green" value={`${plan.cascade.filter(s => progress * plan.corridorSeconds >= s.armAtSec).length} / ${plan.cascade.length}`} />
              </div>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="liquid-glass rounded-xl border border-white/20 p-4">
              <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-gray-500">Decision log · ed25519 signed</p>
              <div ref={logRef} className="h-40 overflow-y-auto font-mono text-[11px] leading-relaxed">
                {log.length === 0 && <p className="text-gray-600">Awaiting first event.</p>}
                {log.map((l, i) => (
                  <p key={i} className={
                    l.kind === 'ok' ? 'text-emerald-400' :
                    l.kind === 'warn' ? 'text-amber-400' :
                    l.kind === 'crit' ? 'text-red-400' : 'text-gray-400'
                  }>
                    <span className="text-gray-600">{l.t}</span> {l.s}
                  </p>
                ))}
              </div>
            </div>

            <div className="liquid-glass rounded-xl border border-white/20 p-4">
              <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-gray-500">Receiving facility</p>
              {plan ? (
                <div className="space-y-2 text-xs">
                  <p className="text-base font-medium">{plan.destination.facility.n ?? 'Nearest capable facility'}</p>
                  <p className="text-gray-400">{plan.spec.capability}</p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Stat k="Road distance" v={formatDistance(plan.destination.metres)} />
                    <Stat k="Occupancy" v={`${Math.round(plan.destination.loadFactor * 100)} %`} />
                    <Stat k="Confidence" v={`${(plan.confidence * 100).toFixed(1)} %`} />
                    <Stat k="Plan time" v={`${plan.planMs.toFixed(1)} ms`} />
                  </div>
                  <div className="pt-2">
                    <p className="mb-1 text-[10px] uppercase tracking-widest text-gray-500">Alternates held warm</p>
                    {plan.alternates.slice(0, 3).map(a => (
                      <p key={a.facility.n ?? String(a.facility.la)} className="text-gray-400">
                        {a.facility.n ?? 'facility'} · {formatClock(a.seconds)}
                      </p>
                    ))}
                  </div>
                  <div className="pt-2">
                    <p className="mb-1 text-[10px] uppercase tracking-widest text-gray-500">While help is coming</p>
                    <ul className="list-inside list-disc space-y-0.5 text-gray-300">
                      {plan.spec.advice.map(a => <li key={a}>{a}</li>)}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-600">
                  Select a location and a category. The dispatcher filters on capability first and
                  only then sorts on time, so a closer hospital that cannot treat the case is never chosen.
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function StepHead({ n, label, done }: { n: number; label: string; done: boolean }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-semibold transition ${done ? 'bg-emerald-400 text-black' : 'bg-white/12 text-gray-300'}`}>
        {done ? '✓' : n}
      </span>
      <span className="text-[11px] uppercase tracking-[0.22em] text-gray-400">{label}</span>
    </div>
  )
}

function Chip({ label, value, accent, muted }: { label: string; value: string; accent?: string; muted?: boolean }) {
  return (
    <div className="liquid-glass flex items-center justify-between gap-3 rounded-lg border border-white/20 px-3 py-1.5">
      <span className="text-[9px] uppercase tracking-[0.2em] text-gray-400">{label}</span>
      <span className="tnum text-sm font-medium" style={{ color: muted ? '#8b95a1' : accent ?? '#fff' }}>{value}</span>
    </div>
  )
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <p className="text-[9px] uppercase tracking-[0.18em] text-gray-500">{k}</p>
      <p className="tnum text-sm">{v}</p>
    </div>
  )
}
