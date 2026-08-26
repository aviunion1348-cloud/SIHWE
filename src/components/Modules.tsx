import { useState } from 'react'
import { Counter, Reveal } from './Motion'
import { cue } from '../engine/audio'
import { MODULES, type ModuleSpec } from '../data/modules'

const rupee = (n: number) =>
  n >= 10000000 ? `₹${(n / 10000000).toFixed(2)} crore`
  : n >= 100000 ? `₹${(n / 100000).toFixed(2)} lakh`
  : `₹${n.toLocaleString('en-IN')}`

export default function Modules() {
  return (
    <section id="modules" className="border-t border-white/10 bg-black px-6 py-20 md:px-12 lg:px-16">
      <Reveal>
        <p className="mb-2 text-xs uppercase tracking-[0.32em] text-gray-500">Five modules</p>
        <h2 className="max-w-3xl text-3xl font-normal md:text-4xl lg:text-5xl" style={{ letterSpacing: '-0.03em' }}>
          Each one anchored to a Jaipur death that is on the record.
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-gray-400 md:text-base">
          Every module below carries its own demo, its own costed bill of materials, the funding
          authority that is legally competent to pay for it and the provision that makes the payment
          an obligation rather than a favour.
        </p>
      </Reveal>

      <div className="mt-12 space-y-6">
        {MODULES.map((m, i) => <ModuleCard key={m.id} m={m} index={i} />)}
      </div>
    </section>
  )
}

type Tab = 'demo' | 'incident' | 'cost' | 'legal' | 'risk'

function ModuleCard({ m, index }: { m: ModuleSpec; index: number }) {
  const [tab, setTab] = useState<Tab>('demo')
  const [open, setOpen] = useState(index === 0)

  return (
    <Reveal delay={index * 45}>
      <article className="liquid-glass overflow-hidden rounded-2xl border border-white/20">
        <button
          onClick={() => { setOpen(o => !o); cue(open ? 'unlock' : 'lock') }}
          onMouseEnter={() => cue('hover')}
          className="flex w-full items-center gap-4 px-5 py-5 text-left transition hover:bg-white/[0.03]"
        >
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-semibold"
            style={{ background: `${m.colour}1f`, color: m.colour, boxShadow: `inset 0 0 0 1px ${m.colour}44` }}
          >
            {m.id}
          </span>
          <span className="flex-1">
            <span className="block text-lg font-medium md:text-xl">{m.name}</span>
            <span className="block text-xs text-gray-400 md:text-sm">{m.tagline}</span>
          </span>
          <span className="hidden shrink-0 text-right md:block">
            <span className="block text-[9px] uppercase tracking-[0.2em] text-gray-500">Capex</span>
            <span className="tnum block text-sm" style={{ color: m.colour }}>{rupee(m.costing.capexTotal)}</span>
          </span>
          <span className={`shrink-0 text-gray-500 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}>+</span>
        </button>

        <div
          className="grid transition-all duration-500"
          style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
        >
          <div className="overflow-hidden">
            <div className="border-t border-white/10 px-5 pb-6 pt-5">
              <p className="mb-5 max-w-4xl text-sm leading-relaxed text-gray-300">{m.summary}</p>

              <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {m.metrics.map(x => (
                  <div key={x.label} className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-gray-500">{x.label}</p>
                    <p className="tnum my-0.5 text-lg" style={{ color: m.colour }}>{x.value}</p>
                    <p className="text-[10px] leading-snug text-gray-500">{x.note}</p>
                  </div>
                ))}
              </div>

              <div className="mb-4 flex flex-wrap gap-1.5">
                {(['demo', 'incident', 'cost', 'legal', 'risk'] as Tab[]).map(t => (
                  <button
                    key={t}
                    onClick={() => { setTab(t); cue('tick') }}
                    onMouseEnter={() => cue('hover')}
                    className={`rounded-lg px-3 py-1.5 text-[11px] uppercase tracking-widest transition ${
                      tab === t ? 'bg-white text-black' : 'border border-white/15 text-gray-400 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {t === 'demo' ? 'Demo' : t === 'incident' ? 'The case' : t === 'cost' ? 'Cost' : t === 'legal' ? 'Funding & law' : 'Risk'}
                  </button>
                ))}
              </div>

              {tab === 'demo' && <DemoPane m={m} />}
              {tab === 'incident' && <IncidentPane m={m} />}
              {tab === 'cost' && <CostPane m={m} />}
              {tab === 'legal' && <LegalPane m={m} />}
              {tab === 'risk' && <RiskPane m={m} />}
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

function DemoPane({ m }: { m: ModuleSpec }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-black">
        <video
          className="aspect-video w-full"
          controls
          preload="metadata"
          poster={`${import.meta.env.BASE_URL}demo/${m.id.toLowerCase()}.jpg`}
          onPlay={() => cue('whoosh')}
        >
          <source src={`${import.meta.env.BASE_URL}demo/${m.id.toLowerCase()}.mp4`} type="video/mp4" />
          Your browser cannot play the embedded demo.
        </video>
      </div>
      <div>
        <p className="mb-2 text-[10px] uppercase tracking-[0.24em] text-gray-500">How it actually runs</p>
        <ol className="space-y-2">
          {m.how.map((h, i) => (
            <li key={i} className="flex gap-2.5 text-xs leading-relaxed text-gray-300">
              <span className="tnum shrink-0 text-[10px]" style={{ color: m.colour }}>{String(i + 1).padStart(2, '0')}</span>
              <span>{h}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {m.stack.map(s => (
            <span key={s} className="rounded-md border border-white/12 px-2 py-1 text-[10px] text-gray-400">{s}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

function IncidentPane({ m }: { m: ModuleSpec }) {
  const c = m.incident
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div>
        <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="rounded-md px-2 py-0.5 text-[10px] uppercase tracking-widest" style={{ background: `${m.colour}22`, color: m.colour }}>
            {c.date}
          </span>
          <span className="text-sm font-medium">{c.place}</span>
          <span className="text-xs text-red-400">{c.toll}</span>
        </div>
        <ol className="relative space-y-3 border-l border-white/12 pl-5">
          {c.chain.map((s, i) => (
            <li key={i} className="relative text-xs leading-relaxed text-gray-300">
              <span className="absolute -left-[23px] top-1 h-2 w-2 rounded-full" style={{ background: m.colour }} />
              {s}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[10px] text-gray-600">Source: {c.source}</p>
      </div>
      <div className="space-y-3">
        <div className="rounded-xl border p-4" style={{ borderColor: `${m.colour}44`, background: `${m.colour}0d` }}>
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.22em]" style={{ color: m.colour }}>With Sanjaya running</p>
          <p className="text-xs leading-relaxed text-gray-200">{c.counterfactual}</p>
        </div>
        <div className="rounded-xl border border-white/12 bg-white/[0.02] p-4">
          <p className="mb-1.5 text-[10px] uppercase tracking-[0.22em] text-gray-500">What it cost the exchequer</p>
          <p className="text-xs leading-relaxed text-gray-300">{c.economicCost}</p>
        </div>
      </div>
    </div>
  )
}

function CostPane({ m }: { m: ModuleSpec }) {
  const c = m.costing
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div>
        <p className="mb-2 text-[10px] uppercase tracking-[0.24em] text-gray-500">Bill of materials, per node</p>
        <table className="w-full text-xs">
          <tbody>
            {c.breakdown.map(b => (
              <tr key={b.item} className="border-b border-white/8">
                <td className="py-2 pr-3 text-gray-300">{b.item}</td>
                <td className="tnum py-2 text-right text-gray-400">₹{b.unit.toLocaleString('en-IN')}</td>
              </tr>
            ))}
            <tr>
              <td className="py-2 pr-3 text-xs uppercase tracking-widest text-gray-500">Per node</td>
              <td className="tnum py-2 text-right font-medium" style={{ color: m.colour }}>
                ₹{c.capexPerNode.toLocaleString('en-IN')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-2 gap-3 self-start">
        <Box label="Nodes" value={<Counter to={c.nodes} />} colour={m.colour} />
        <Box label="Pilot capex" value={rupee(c.capexTotal)} colour={m.colour} />
        <Box label="Annual opex" value={rupee(c.opexAnnual)} colour={m.colour} />
        <Box label="Payback" value={c.paybackMonths === 0 ? 'immediate' : `${c.paybackMonths} month${c.paybackMonths > 1 ? 's' : ''}`} colour={m.colour} />
      </div>
    </div>
  )
}

function LegalPane({ m }: { m: ModuleSpec }) {
  const f = m.funding
  const rows: [string, string][] = [
    ['Who pays', f.authority],
    ['Through which instrument', f.instrument],
    ['How much', f.amount],
    ['Split', f.share],
    ['Why they will say yes', f.why],
    ['Statutory basis', f.legalBasis],
    ['Constitutional article', f.article],
    ['Governing statute', f.statute],
    ['Why it is legally binding', f.bindingMechanism],
    ['Precedent already funded', f.precedent]
  ]
  return (
    <div className="space-y-2.5">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-1 rounded-xl border border-white/10 bg-white/[0.02] p-3 md:grid-cols-[190px_1fr] md:gap-4">
          <p className="text-[10px] uppercase tracking-[0.2em]" style={{ color: m.colour }}>{k}</p>
          <p className="text-xs leading-relaxed text-gray-300">{v}</p>
        </div>
      ))}
    </div>
  )
}

function RiskPane({ m }: { m: ModuleSpec }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {m.risks.map(r => (
        <div key={r.risk} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-amber-400">Risk</p>
          <p className="mb-3 text-xs leading-relaxed text-gray-300">{r.risk}</p>
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em]" style={{ color: m.colour }}>Control</p>
          <p className="text-xs leading-relaxed text-gray-300">{r.control}</p>
        </div>
      ))}
    </div>
  )
}

function Box({ label, value, colour }: { label: string; value: React.ReactNode; colour: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
      <p className="text-[9px] uppercase tracking-[0.2em] text-gray-500">{label}</p>
      <p className="tnum mt-1 text-base" style={{ color: colour }}>{value}</p>
    </div>
  )
}
