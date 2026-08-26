import { Counter, Reveal } from './Motion'
import { cue } from '../engine/audio'
import { MODULES, PROGRAMME_TOTAL } from '../data/modules'

export function Doctrine() {
  const items = [
    { k: 'No single point of failure', v: '142 solar and LoRa edge nodes in a self healing mesh. A fibre cut is a warning, not a blackout.' },
    { k: 'Decisions at the edge, in milliseconds', v: 'On device inference acts in 0.2 to 0.7 s. There is no cloud in the safety path.' },
    { k: 'Built for Indian roads', v: 'Cattle, nilgai, camel carts, tractor trolleys and standing water are first class classes, not edge cases.' },
    { k: 'Nothing identifiable ever leaves', v: 'Zero frames egress. No facial recognition, no number plate reading, anywhere.' }
  ]
  return (
    <section id="doctrine" className="border-t border-white/10 bg-black px-6 py-20 md:px-12 lg:px-16">
      <Reveal>
        <p className="mb-2 text-xs uppercase tracking-[0.32em] text-gray-500">Core principles</p>
        <h2 className="max-w-3xl text-3xl font-normal md:text-4xl lg:text-5xl" style={{ letterSpacing: '-0.03em' }}>
          Four commitments the architecture enforces, not four things we promise.
        </h2>
      </Reveal>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {items.map((x, i) => (
          <Reveal key={x.k} delay={i * 70}>
            <div
              className="liquid-glass h-full rounded-2xl border border-white/20 p-6 transition duration-500 hover:border-white/40"
              onMouseEnter={() => cue('hover')}
            >
              <p className="mb-2 text-lg font-medium">{x.k}</p>
              <p className="text-sm leading-relaxed text-gray-400">{x.v}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { n: 848, s: '', l: 'Jaipur road deaths 2023', sub: 'NCRB ADSI, third among million plus cities' },
          { n: 35, s: ' %', l: 'Targeted reduction', sub: 'approximately 297 families a year' },
          { n: 1.8, s: ' s', l: 'Mesh failover', sub: 'no dark signal after a cut', d: 1 },
          { n: 0, s: '', l: 'Frames leaving the node', sub: 'privacy by architecture' }
        ].map((x, i) => (
          <Reveal key={x.l} delay={i * 60}>
            <div className="rounded-2xl border border-white/12 bg-white/[0.02] p-5">
              <p className="text-3xl font-light md:text-4xl">
                <Counter to={x.n} decimals={x.d ?? 0} suffix={x.s} />
              </p>
              <p className="mt-1 text-xs uppercase tracking-widest text-gray-400">{x.l}</p>
              <p className="mt-1 text-[11px] text-gray-600">{x.sub}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function Funding() {
  const rupee = (n: number) => n >= 10000000 ? `₹${(n / 10000000).toFixed(2)} crore` : `₹${(n / 100000).toFixed(2)} lakh`
  return (
    <section id="funding" className="border-t border-white/10 bg-black px-6 py-20 md:px-12 lg:px-16">
      <Reveal>
        <p className="mb-2 text-xs uppercase tracking-[0.32em] text-gray-500">Money and law</p>
        <h2 className="max-w-3xl text-3xl font-normal md:text-4xl lg:text-5xl" style={{ letterSpacing: '-0.03em' }}>
          The whole pilot costs less than one junction of conventional ITMS.
        </h2>
        <p className="mt-3 max-w-3xl text-sm text-gray-400 md:text-base">
          Kerala paid ₹27.44 crore for twenty one locations. Raipur paid ₹157.7 crore and switched it
          off when the operating bill came due. Sanjaya covers one hundred forty two nodes for the
          figure below, and the recurring cost is dominated by independent assurance rather than by
          a leased command centre.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { l: 'Programme capex', v: rupee(PROGRAMME_TOTAL.capex), s: 'all five modules, 142 nodes' },
          { l: 'Annual operating', v: rupee(PROGRAMME_TOTAL.opex), s: 'mostly red team and assurance' },
          { l: 'Cost per node', v: `₹${Math.round(PROGRAMME_TOTAL.capex / 142).toLocaleString('en-IN')}`, s: 'fully loaded, COTS only' },
          { l: 'Modelled annual saving', v: '₹2,100 crore', s: 'Jaipur district, 35 % fatality and 22 % congestion' }
        ].map((x, i) => (
          <Reveal key={x.l} delay={i * 60}>
            <div className="liquid-glass h-full rounded-2xl border border-white/20 p-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-gray-500">{x.l}</p>
              <p className="tnum my-1.5 text-2xl font-light text-emerald-400">{x.v}</p>
              <p className="text-[11px] text-gray-500">{x.s}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={120}>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-white/15">
          <table className="w-full min-w-[860px] text-left text-xs">
            <thead className="bg-white/[0.04] text-[10px] uppercase tracking-[0.18em] text-gray-400">
              <tr>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3">Funding authority</th>
                <th className="px-4 py-3">Instrument</th>
                <th className="px-4 py-3">Capex</th>
                <th className="px-4 py-3">Constitutional and statutory hook</th>
              </tr>
            </thead>
            <tbody>
              {MODULES.map(m => (
                <tr key={m.id} className="border-t border-white/8 transition hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <span className="font-medium" style={{ color: m.colour }}>{m.id}</span>
                    <span className="block text-gray-500">{m.name}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-300">{m.funding.authority}</td>
                  <td className="px-4 py-3 text-gray-400">{m.funding.instrument}</td>
                  <td className="tnum px-4 py-3 text-gray-300">
                    {m.costing.capexTotal === 0 ? 'nil marginal' : `₹${(m.costing.capexTotal / 100000).toFixed(2)} lakh`}
                  </td>
                  <td className="px-4 py-3 text-gray-400">{m.funding.statute}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>
    </section>
  )
}

export function Security() {
  const controls = [
    { k: 'No database credentials exist to expose', v: 'The console is a static build. There is no database tier, no connection string and no ORM, so the entire class of leaked credential simply has no surface here.' },
    { k: 'No environment file is published', v: 'Nothing in the bundle reads an environment secret at runtime. The repository carries an env example with placeholder text only, and the ignore file blocks every real variant.' },
    { k: 'No hard coded secret', v: 'A pre build scanner walks the tree for private key headers, bearer tokens, cloud access identifiers and long hex literals, and fails the build rather than warning.' },
    { k: 'Every map service is keyless', v: 'Routing runs on the bundled graph. Tiles come from the public OpenStreetMap endpoint under its attribution terms. There is no key to steal because the deployment does not hold one.' },
    { k: 'No administrative route', v: 'There is no login, no admin path and no privileged view. Priority tiers are compile time constants in the node firmware, so there is nothing an administrative panel could usefully change.' },
    { k: 'No debug or probe endpoint', v: 'Source maps are off in production, the build strips debugger statements, and no health or metrics path is exposed from the static origin.' },
    { k: 'Logs carry no personal data', v: 'The decision log records a class label, a confidence and a timestamp. It never records a face, a plate, a phone number or a device identifier.' },
    { k: 'Headers are set at the edge', v: 'Content security policy, strict transport security, frame denial, referrer policy and permissions policy are declared in the deployment configuration and applied to every response.' },
    { k: 'Supply chain is pinned', v: 'Dependency versions are exact rather than ranged, so an upstream publish cannot silently change what ships.' },
    { k: 'Sanctions and export posture', v: 'No component, service or contributor is sourced from a jurisdiction under Indian or United Nations restriction. Every dependency is a public registry package with an OSI licence.' }
  ]
  return (
    <section id="security" className="border-t border-white/10 bg-black px-6 py-20 md:px-12 lg:px-16">
      <Reveal>
        <p className="mb-2 text-xs uppercase tracking-[0.32em] text-gray-500">Security posture</p>
        <h2 className="max-w-3xl text-3xl font-normal md:text-4xl lg:text-5xl" style={{ letterSpacing: '-0.03em' }}>
          The strongest control is not holding the thing you are asked to protect.
        </h2>
      </Reveal>
      <div className="mt-10 grid gap-3 md:grid-cols-2">
        {controls.map((c, i) => (
          <Reveal key={c.k} delay={i * 40}>
            <div className="rounded-2xl border border-white/12 bg-white/[0.02] p-5 transition hover:border-emerald-400/40">
              <div className="mb-2 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <p className="text-sm font-medium">{c.k}</p>
              </div>
              <p className="text-xs leading-relaxed text-gray-400">{c.v}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black px-6 py-12 md:px-12 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-2xl font-semibold tracking-tight">SANJAYA</p>
          <p className="mt-1 text-xs text-gray-500">
            Smart India Hackathon 2026 · Problem statement PS 25 · AI based smart traffic management for Indian cities
          </p>
          <p className="mt-1 text-xs text-gray-600">
            Map data © OpenStreetMap contributors, ODbL. Routing computed locally on the bundled graph.
          </p>
        </div>
        <div className="text-right text-xs text-gray-600">
          <p>Sees. Decides. Acts.</p>
          <p>Before seconds become tragedies.</p>
        </div>
      </div>
    </footer>
  )
}
