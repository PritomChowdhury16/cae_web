import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { IMAGES, INTERIOR_TRIMS, type InteriorTrim } from '../data/astraData';

gsap.registerPlugin(ScrollTrigger);

interface InteriorSectionProps {
  selectedTrim: InteriorTrim;
  onSelectTrim: (trim: InteriorTrim) => void;
  reducedMotion: boolean;
}

export function InteriorSection({
  selectedTrim,
  onSelectTrim,
  reducedMotion,
}: InteriorSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.int-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="interior"
      ref={sectionRef}
      className="border-t border-white/10 bg-[#07080B] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="int-reveal flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-mono text-[#38BDF8]">04</span>
              <span aria-hidden="true">·</span>
              <span>The Interior</span>
              <span aria-hidden="true">·</span>
              <span>Bespoke Cabin Atelier</span>
            </div>
            <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-white sm:text-5xl [text-wrap:balance]">
              Machined for human touch, stripped of distraction.
            </h2>
          </div>

          <div className="text-xs text-slate-400">
            Selected Trim:{' '}
            <span className="font-medium text-white">{selectedTrim.name}</span>
          </div>
        </div>

        {/* Visual Showcase + Trim Selector */}
        <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-12">
          <div className="int-reveal relative overflow-hidden rounded-md border border-white/10 bg-[#0D1017] lg:col-span-7">
            <img
              src={IMAGES.interior}
              alt="Aurora Astra minimalist hypercar cockpit with machined titanium steering yoke and curved sapphire telemetry blade"
              referrerPolicy="no-referrer"
              className="h-full min-h-[340px] w-full object-cover lg:h-full"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#07080B] via-transparent to-transparent"
            />
            <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-4 border-t border-white/15 pt-4">
              <div>
                <div className="text-[11px] text-slate-400">Instrument Glass</div>
                <div className="mt-0.5 font-mono text-sm text-white tabular-nums">
                  14.6" Sapphire
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Switchgear</div>
                <div className="mt-0.5 font-mono text-sm text-white">Grade-5 Titanium</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Cabin Acoustics</div>
                <div className="mt-0.5 font-mono text-sm text-[#38BDF8] tabular-nums">58 dBA</div>
              </div>
            </div>
          </div>

          <div className="int-reveal flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="space-y-3">
              {INTERIOR_TRIMS.map((trim) => {
                const isActive = trim.id === selectedTrim.id;
                return (
                  <button
                    key={trim.id}
                    type="button"
                    onClick={() => onSelectTrim(trim)}
                    className={`w-full rounded-md border p-5 text-left transition-colors duration-150 ${
                      isActive
                        ? 'border-[#38BDF8] bg-[#0F1623]'
                        : 'border-white/10 bg-[#0D1017] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-1.5 shrink-0">
                          <span
                            className="h-6 w-6 rounded-full border border-white/25"
                            style={{ backgroundColor: trim.swatchPrimary }}
                          />
                          <span
                            className="h-6 w-6 rounded-full border border-white/25"
                            style={{ backgroundColor: trim.swatchSecondary }}
                          />
                        </div>
                        <div>
                          <div className="font-display text-base font-medium text-white">
                            {trim.name}
                          </div>
                          <div className="text-xs text-slate-400">{trim.material}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs text-slate-300 tabular-nums">
                          {trim.priceDelta === 0
                            ? 'Included'
                            : `+$${trim.priceDelta.toLocaleString()}`}
                        </span>
                        {isActive && <Check className="h-4 w-4 text-[#38BDF8]" />}
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-300">
                      {trim.description}
                    </p>
                    <div className="mt-2.5 text-[11px] text-slate-400">
                      Stitching: <span className="text-slate-200">{trim.stitching}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-md border border-white/10 bg-[#0D1017] p-5">
              <div className="text-xs font-medium text-[#38BDF8]">Ergonomic Moulding</div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Both seat shells are cast directly into the carbon monocoque and laser-fitted using
                a 3D body scan at the Zurich atelier. Pedal box and titanium yoke travel adjust
                electrically across 140 mm.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
