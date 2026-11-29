import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ArrowDownRight, Play, SlidersHorizontal } from 'lucide-react';
import { IMAGES } from '../data/astraData';

gsap.registerPlugin(SplitText);

interface HeroArrivalProps {
  onStartJourney: () => void;
  onJumpConfigurator: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

const HERO_METRICS = [
  { label: 'Peak Output', value: '1,980 hp', detail: 'Quad Axial-Flux' },
  { label: '0–100 km/h', value: '1.68 s', detail: 'Torque Vectored' },
  { label: 'Top Track Speed', value: '412 km/h', detail: 'Active Low-Drag' },
  { label: 'WLTP Range', value: '640 km', detail: '120 kWh Solid-State' },
];

export function HeroArrival({
  onStartJourney,
  onJumpConfigurator,
  reducedMotion,
  onToggleReducedMotion,
}: HeroArrivalProps) {
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !headlineRef.current) return;

    const ctx = gsap.context(() => {
      const split = new SplitText(headlineRef.current!, { type: 'words' });
      gsap.from(split.words, {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      if (subRef.current) {
        gsap.from(subRef.current, {
          y: 16,
          opacity: 0,
          duration: 0.7,
          delay: 0.25,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
      if (ctaRef.current) {
        gsap.from(ctaRef.current, {
          y: 14,
          opacity: 0,
          duration: 0.7,
          delay: 0.38,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }
    });

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="arrival"
      className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden bg-[#07080B]"
    >
      {/* Full-bleed studio backdrop */}
      <div className="absolute inset-0">
        <img
          src={IMAGES.arrival}
          alt="Aurora Astra electric hypercar inside an obsidian studio framed by vertical electric blue light columns"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#07080B] via-[#07080B]/30 to-[#07080B]/70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#07080B]/88 via-[#07080B]/30 to-transparent"
        />
      </div>

      {/* Scene index & accessibility bar */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 pt-8 sm:px-8">
        <div className="flex items-center gap-3 text-xs tracking-wide text-slate-300">
          <span className="font-mono text-[#38BDF8]">01</span>
          <span aria-hidden="true">·</span>
          <span>The Arrival</span>
          <span aria-hidden="true">·</span>
          <span>Chassis Series 01 / 75</span>
        </div>

        <button
          type="button"
          onClick={onToggleReducedMotion}
          className="min-h-[38px] rounded-md border border-white/15 bg-[#0B0E14]/90 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap"
        >
          {reducedMotion ? 'Reduced Motion: On' : 'Reduced Motion: Off'}
        </button>
      </div>

      {/* Hero Editorial Focal Anchor */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-4 py-12 sm:px-8 lg:py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-medium tracking-wide text-[#38BDF8]">
            Beyond the Screen · Electric Hypercar Architecture
          </p>
          <h1
            ref={headlineRef}
            className="mt-3 font-display text-[clamp(2.5rem,4.8vw,4.35rem)] font-medium leading-[1.04] tracking-tight text-white [text-wrap:balance]"
          >
            Silent force, sculpted in obsidian and electric light.
          </h1>
          <p
            ref={subRef}
            className="mt-5 max-w-lg text-base leading-relaxed text-slate-200 sm:text-lg"
          >
            AURORA ASTRA pairs a 72 kg autoclave carbon-titanium monocoque with four axial-flux
            electric motors and active ground-effect aerodynamics. Explore the machine in live 3D
            before commissioning your allocation.
          </p>

          <div ref={ctaRef} className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartJourney}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-md bg-[#2563EB] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            >
              <Play className="h-4 w-4" />
              <span>Start Guided Journey</span>
            </button>

            <button
              type="button"
              onClick={onJumpConfigurator}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-white/25 bg-[#0B0E14]/90 px-5 py-3 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-white/45 hover:bg-[#131822] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#38BDF8]" />
              <span>Configure Vehicle</span>
              <ArrowDownRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom 4-Column Performance Strip */}
      <div className="relative z-10 border-t border-white/10 bg-[#07080B]/92">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-white/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {HERO_METRICS.map((item) => (
            <div key={item.label} className="px-4 py-4 sm:px-8 sm:py-5">
              <div className="text-xs text-slate-400">{item.label}</div>
              <div className="mt-1 font-display text-2xl font-medium tracking-tight text-white tabular-nums sm:text-3xl">
                {item.value}
              </div>
              <div className="mt-0.5 text-xs text-slate-500">{item.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
