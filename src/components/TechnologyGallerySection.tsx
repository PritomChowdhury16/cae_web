import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_PLATES, IMAGES } from '../data/astraData';

gsap.registerPlugin(ScrollTrigger);

interface TechnologyGallerySectionProps {
  reducedMotion: boolean;
}

type DriveProfile = 'eco' | 'tour' | 'track';
type AmbientTemp = 'cold' | 'nominal' | 'warm';

const PROFILE_DATA: Record<
  DriveProfile,
  { label: string; baseRange: number; regenEfficiency: string; coolingLoad: string }
> = {
  eco: {
    label: 'Range Cruise',
    baseRange: 640,
    regenEfficiency: '96.4%',
    coolingLoad: 'Passive Loop',
  },
  tour: {
    label: 'Grand Tour',
    baseRange: 545,
    regenEfficiency: '94.1%',
    coolingLoad: 'Balanced Cryo',
  },
  track: {
    label: 'Track Attack',
    baseRange: 310,
    regenEfficiency: '92.0%',
    coolingLoad: 'Peak Pre-Chill',
  },
};

const TEMP_FACTOR: Record<AmbientTemp, { label: string; rangeMult: number; chargeMinutes: number; peakKw: number }> = {
  cold: { label: '-5°C Alpine', rangeMult: 0.91, chargeMinutes: 13.2, peakKw: 435 },
  nominal: { label: '20°C Optimal', rangeMult: 1.0, chargeMinutes: 11.5, peakKw: 480 },
  warm: { label: '38°C Desert', rangeMult: 0.95, chargeMinutes: 12.1, peakKw: 465 },
};

export function TechnologyGallerySection({ reducedMotion }: TechnologyGallerySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [driveProfile, setDriveProfile] = useState<DriveProfile>('tour');
  const [ambientTemp, setAmbientTemp] = useState<AmbientTemp>('nominal');
  const [activePlateIdx, setActivePlateIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.tech-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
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

  const profile = PROFILE_DATA[driveProfile];
  const temp = TEMP_FACTOR[ambientTemp];
  const projectedRange = Math.round(profile.baseRange * temp.rangeMult);
  const activePlate = GALLERY_PLATES[activePlateIdx];

  // Dynamic SVG charging curve points scaled by peak kW
  const peakNorm = temp.peakKw / 480;
  const curvePoints = [
    [0, 82],
    [40, 82 - 58 * peakNorm],
    [120, 82 - 64 * peakNorm],
    [220, 82 - 60 * peakNorm],
    [300, 82 - 42 * peakNorm],
    [380, 82 - 22 * peakNorm],
  ]
    .map(([x, y]) => `${x},${y.toFixed(1)}`)
    .join(' ');

  return (
    <section
      id="technology"
      ref={sectionRef}
      className="border-t border-white/10 bg-[#080A0F] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        {/* Scene 05 — The Technology */}
        <div className="tech-reveal max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono text-[#38BDF8]">05</span>
            <span aria-hidden="true">·</span>
            <span>The Technology</span>
            <span aria-hidden="true">·</span>
            <span>900V Charging &amp; Predictive Systems</span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-white sm:text-5xl [text-wrap:balance]">
            480 kW continuous intake without thermal derating.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Dielectric fluid circulates across every solid-state cell tab, pre-conditioning the
            pack automatically whenever navigation routes toward an ultra-fast corridor.
          </p>
        </div>

        {/* Charging Simulator + Detail Plate */}
        <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-12">
          <div className="tech-reveal overflow-hidden rounded-md border border-white/10 bg-[#0D1017] lg:col-span-5">
            <img
              src={IMAGES.chargingTech}
              alt="Aurora Astra 900V cryo-cooled machined aluminum charging port on carbon bodywork"
              referrerPolicy="no-referrer"
              className="h-full min-h-[280px] w-full object-cover lg:h-full"
            />
          </div>

          <div className="tech-reveal flex flex-col justify-between rounded-md border border-white/10 bg-[#0D1017] p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-xl font-medium text-white">
                    Thermal &amp; Range Telemetry Simulator
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Test how drive calibration and ambient climate influence range and 10–80% charge time.
                  </p>
                </div>
              </div>

              {/* Interactive Selectors */}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-medium text-slate-400">Drive Calibration</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(Object.keys(PROFILE_DATA) as DriveProfile[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDriveProfile(key)}
                        className={`min-h-[38px] rounded border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          driveProfile === key
                            ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                            : 'border-white/15 text-slate-300 hover:border-white/30'
                        }`}
                      >
                        {PROFILE_DATA[key].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-400">Ambient Climate</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(Object.keys(TEMP_FACTOR) as AmbientTemp[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setAmbientTemp(key)}
                        className={`min-h-[38px] rounded border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          ambientTemp === key
                            ? 'border-[#38BDF8] bg-[#2563EB]/25 text-white'
                            : 'border-white/15 text-slate-300 hover:border-white/30'
                        }`}
                      >
                        {TEMP_FACTOR[key].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* KPI Output Strip */}
              <div className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-5 sm:grid-cols-4">
                <div>
                  <div className="text-xs text-slate-400">Projected Range</div>
                  <div className="mt-1 font-display text-2xl font-medium text-white tabular-nums">
                    {projectedRange} km
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">10–80% Charge</div>
                  <div className="mt-1 font-display text-2xl font-medium text-[#38BDF8] tabular-nums">
                    {temp.chargeMinutes.toFixed(1)} min
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Peak Intake</div>
                  <div className="mt-1 font-display text-2xl font-medium text-white tabular-nums">
                    {temp.peakKw} kW
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Regen Recovery</div>
                  <div className="mt-1 font-display text-2xl font-medium text-white tabular-nums">
                    {profile.regenEfficiency}
                  </div>
                </div>
              </div>
            </div>

            {/* Clean SVG Charge Curve */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>900V Charging Power Curve (10% → 80% SoC)</span>
                <span className="font-mono text-slate-300">Thermal Loop: {profile.coolingLoad}</span>
              </div>
              <svg
                viewBox="0 0 380 92"
                className="mt-3 h-24 w-full overflow-visible"
                role="img"
                aria-label={`900V charging power curve peaking at ${temp.peakKw} kilowatts`}
              >
                <line x1="0" y1="82" x2="380" y2="82" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                <line x1="0" y1="42" x2="380" y2="42" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                <polyline
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={curvePoints}
                />
              </svg>
              <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                <span>10%</span>
                <span>25%</span>
                <span>50%</span>
                <span>65%</span>
                <span>80%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Photographic Gallery */}
        <div className="tech-reveal mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-medium text-white sm:text-3xl">
                Curated Studio Plates
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Select any frame to inspect exterior aero, structural monocoque, and cockpit detail.
              </p>
            </div>
            <div className="font-mono text-xs text-slate-400 tabular-nums">
              Plate 0{activePlateIdx + 1} / 0{GALLERY_PLATES.length}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Active Gallery Stage */}
            <div className="relative overflow-hidden rounded-md border border-white/10 bg-[#0D1017] lg:col-span-8">
              <img
                src={activePlate.src}
                alt={activePlate.title}
                referrerPolicy="no-referrer"
                className="aspect-video w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#07080B]/90 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="text-xs text-[#38BDF8]">
                    {activePlate.category} · {activePlate.focalSpec}
                  </div>
                  <h4 className="mt-1 font-display text-xl font-medium text-white">
                    {activePlate.title}
                  </h4>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-300">
                    {activePlate.caption}
                  </p>
                </div>
              </div>
            </div>

            {/* Thumbnail Rail */}
            <div className="flex flex-col gap-2.5 lg:col-span-4">
              {GALLERY_PLATES.map((plate, idx) => {
                const active = idx === activePlateIdx;
                return (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => setActivePlateIdx(idx)}
                    className={`flex items-center gap-3.5 rounded-md border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#38BDF8] bg-[#101827]'
                        : 'border-white/10 bg-[#0D1017] hover:border-white/25'
                    }`}
                  >
                    <img
                      src={plate.src}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-14 w-24 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-400">
                        0{idx + 1} · {plate.category}
                      </div>
                      <div className="truncate font-display text-sm font-medium text-white">
                        {plate.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
