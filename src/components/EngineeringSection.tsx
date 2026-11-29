import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ENGINEERING_PILLARS, IMAGES, SPEC_COMPARISON } from '../data/astraData';

gsap.registerPlugin(ScrollTrigger);

interface EngineeringSectionProps {
  reducedMotion: boolean;
}

export function EngineeringSection({ reducedMotion }: EngineeringSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [specFilter, setSpecFilter] = useState<'all' | 'power' | 'chassis'>('all');

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.eng-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const filteredSpecs = SPEC_COMPARISON.filter((_, idx) => {
    if (specFilter === 'power') return idx <= 2;
    if (specFilter === 'chassis') return idx >= 3;
    return true;
  });

  return (
    <section
      id="engineering"
      ref={sectionRef}
      className="border-t border-white/10 bg-[#080A0F] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        {/* Header */}
        <div className="eng-reveal max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-[#38BDF8]">03</span>
            <span aria-hidden="true">·</span>
            <span>The Engineering</span>
            <span aria-hidden="true">·</span>
            <span>Monocoque &amp; Axial-Flux Propulsion</span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-white sm:text-5xl [text-wrap:balance]">
            Structural energy, zero wasted mass.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Rather than bolting batteries beneath an existing platform, Aurora Astra bonds its
            120 kWh solid-state cell array directly inside an autoclave carbon-titanium tub.
          </p>
        </div>

        {/* 2-Column Balanced Split */}
        <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-12">
          <div className="eng-reveal relative overflow-hidden rounded-md border border-white/10 bg-[#0E1219] lg:col-span-6">
            <img
              src={IMAGES.engineering}
              alt="Exposed carbon-titanium hypercar monocoque with structural solid-state battery and axial-flux motor assembly"
              referrerPolicy="no-referrer"
              className="h-full min-h-[320px] w-full object-cover lg:h-full"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#080A0F]/90 via-transparent to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400">Zurich Chassis Lab</div>
                <div className="mt-0.5 font-display text-lg font-medium text-white">
                  Type-01 Carbon-Titanium Spine
                </div>
              </div>
              <div className="font-mono text-xs text-[#38BDF8] tabular-nums">
                68,000 Nm/deg Torsional Stiffness
              </div>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-6">
            {ENGINEERING_PILLARS.map((pillar) => (
              <article
                key={pillar.index}
                className="eng-reveal flex flex-col justify-between rounded-md border border-white/10 bg-[#0D1017] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-mono text-[#38BDF8]">{pillar.index}</span>
                    <span className="font-mono tabular-nums text-slate-300">{pillar.metric}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-medium text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {pillar.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Specification Comparison Matrix */}
        <div className="eng-reveal mt-16 rounded-md border border-white/10 bg-[#0D1017] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <h3 className="font-display text-xl font-medium text-white sm:text-2xl">
                Benchmark Specification Matrix
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Measured DIN figures against conventional flagship EVs and V12 hybrid hypercars.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#07080B] p-1">
              {(
                [
                  { id: 'all', label: 'All Metrics' },
                  { id: 'power', label: 'Output & Sprint' },
                  { id: 'chassis', label: 'Mass & Aero' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSpecFilter(tab.id)}
                  className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    specFilter === tab.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="py-3 pr-4 font-medium">Engineering Metric</th>
                  <th className="px-4 py-3 font-medium text-[#38BDF8]">AURORA ASTRA</th>
                  <th className="px-4 py-3 font-medium">Conventional Flagship EV</th>
                  <th className="py-3 pl-4 font-medium">V12 Hybrid Hypercar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredSpecs.map((row) => (
                  <tr key={row.metric} className="transition-colors hover:bg-white/[0.02]">
                    <td className="py-4 pr-4 font-medium text-slate-200">{row.metric}</td>
                    <td className="px-4 py-4 font-mono font-medium text-white tabular-nums">
                      {row.astra}
                    </td>
                    <td className="px-4 py-4 font-mono text-slate-400 tabular-nums">
                      {row.evStandard}
                    </td>
                    <td className="py-4 pl-4 font-mono text-slate-400 tabular-nums">
                      {row.iceHypercar}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
