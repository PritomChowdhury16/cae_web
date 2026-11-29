import { type FormEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2 } from 'lucide-react';
import {
  IMAGES,
  type CaliperOption,
  type InteriorTrim,
  type PaintOption,
  type WheelOption,
} from '../data/astraData';

gsap.registerPlugin(ScrollTrigger);

interface FinalRevealAtelierProps {
  selectedPaint: PaintOption;
  selectedWheel: WheelOption;
  selectedCaliper: CaliperOption;
  selectedTrim: InteriorTrim;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  activeFormTab: 'reserve' | 'testdrive' | 'contact';
  onChangeFormTab: (tab: 'reserve' | 'testdrive' | 'contact') => void;
}

interface SubmissionRecord {
  type: 'reserve' | 'testdrive' | 'contact';
  reference: string;
  name: string;
  email: string;
  detail: string;
  timestamp: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FinalRevealAtelier({
  selectedPaint,
  selectedWheel,
  selectedCaliper,
  selectedTrim,
  reducedMotion,
  onToggleReducedMotion,
  activeFormTab,
  onChangeFormTab,
}: FinalRevealAtelierProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [regionOrCircuit, setRegionOrCircuit] = useState('Zurich Atelier · Europe');
  const [preferredWindow, setPreferredWindow] = useState('Q3 2027 Private Session');
  const [contactTopic, setContactTopic] = useState('Bespoke Paint-to-Sample');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submission, setSubmission] = useState<SubmissionRecord | null>(() => {
    try {
      const saved = localStorage.getItem('aurora_astra_submission');
      return saved ? (JSON.parse(saved) as SubmissionRecord) : null;
    } catch {
      return null;
    }
  });

  // Newsletter state
  const [newsEmail, setNewsEmail] = useState('');
  const [newsError, setNewsError] = useState('');
  const [newsSubscribed, setNewsSubscribed] = useState(false);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.final-reveal', {
        y: 20,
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

  const totalPrice =
    2450000 + selectedPaint.accentPrice + selectedWheel.priceDelta + selectedTrim.priceDelta;
  const buildCode = `${selectedPaint.code}-${selectedWheel.id.slice(0, 3).toUpperCase()}-${selectedTrim.id.slice(0, 3).toUpperCase()}`;

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError('');

    if (name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (activeFormTab === 'contact' && message.trim().length < 8) {
      setFormError('Please enter a brief inquiry note (minimum 8 characters).');
      return;
    }

    const refPrefix =
      activeFormTab === 'reserve' ? 'RES' : activeFormTab === 'testdrive' ? 'DRV' : 'ATELIER';
    const reference = `AA-${refPrefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    const detail =
      activeFormTab === 'reserve'
        ? `Build ${buildCode} (${selectedPaint.name} · ${selectedWheel.name}) · ${regionOrCircuit}`
        : activeFormTab === 'testdrive'
          ? `${regionOrCircuit} · ${preferredWindow}`
          : `${contactTopic} — ${message.trim().slice(0, 80)}`;

    const record: SubmissionRecord = {
      type: activeFormTab,
      reference,
      name: name.trim(),
      email: email.trim(),
      detail,
      timestamp: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    };

    setSubmission(record);
    try {
      localStorage.setItem('aurora_astra_submission', JSON.stringify(record));
    } catch {
      // ignore storage failure
    }
  }

  function handleNewsletterSubmit(e: FormEvent) {
    e.preventDefault();
    setNewsError('');
    if (!EMAIL_RE.test(newsEmail.trim())) {
      setNewsError('Enter a valid email address.');
      return;
    }
    setNewsSubscribed(true);
    setNewsEmail('');
  }

  return (
    <>
      <section
        id="atelier"
        ref={sectionRef}
        className="border-t border-white/10 bg-[#07080B] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          {/* Scene 06 Header & Brand Story */}
          <div className="final-reveal grid gap-10 border-b border-white/10 pb-16 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono text-[#38BDF8]">06</span>
                <span aria-hidden="true">·</span>
                <span>The Final Reveal &amp; Brand Story</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-white sm:text-5xl [text-wrap:balance]">
                Born in Zurich and Munich to retire combustion compromise.
              </h2>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              <p className="text-base leading-relaxed text-slate-300">
                Aurora Astra began in 2022 when aerospace fluid-dynamics researchers and solid-state
                electrochemists asked a single question: what happens when an electric hypercar is
                lighter than its V12 predecessors? Seventy-five numbered builds will leave our
                Bavarian assembly floor beginning Q4 2027.
              </p>
              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                <div>
                  <div className="text-xs text-slate-400">Production Run</div>
                  <div className="mt-1 font-display text-xl font-medium text-white tabular-nums">
                    75 Chassis
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Engineering Hubs</div>
                  <div className="mt-1 font-display text-xl font-medium text-white">
                    Zurich · Munich
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">First Handover</div>
                  <div className="mt-1 font-display text-xl font-medium text-[#38BDF8] tabular-nums">
                    Q4 2027
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Configured Build Dossier + Reservation / Test-Drive / Contact Panel */}
          <div className="final-reveal mt-16 grid gap-8 lg:grid-cols-12">
            {/* Left: Configured Specification Summary + Dihedral Reveal Plate */}
            <div className="flex flex-col justify-between overflow-hidden rounded-md border border-white/10 bg-[#0D1017] lg:col-span-5">
              <div className="relative h-56 w-full overflow-hidden border-b border-white/10 bg-[#07080B] sm:h-64">
                <img
                  src={IMAGES.dihedralDoors}
                  alt="Aurora Astra final reveal with open dihedral doors and electric blue sill lighting"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0D1017] via-transparent to-transparent"
                />
                <div className="absolute bottom-3 left-6 right-6 flex items-center justify-between gap-2 text-xs text-slate-300">
                  <span>Configured Specification</span>
                  <span className="font-mono text-[#38BDF8]">{buildCode}</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <h3 className="font-display text-2xl font-medium text-white">
                    AURORA ASTRA Series 01
                  </h3>

                  <dl className="mt-5 divide-y divide-white/10 border-y border-white/10 text-sm">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-slate-400">Exterior Paint</dt>
                      <dd className="flex items-center gap-2 font-medium text-white">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: selectedPaint.hex }}
                        />
                        <span>{selectedPaint.name}</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-slate-400">Wheel Architecture</dt>
                      <dd className="font-medium text-white">{selectedWheel.name}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-slate-400">Brake Calipers</dt>
                      <dd className="flex items-center gap-2 font-medium text-white">
                        <span
                          className="h-3 w-3 rounded-full border border-white/30"
                          style={{ backgroundColor: selectedCaliper.hex }}
                        />
                        <span>{selectedCaliper.name}</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-slate-400">Interior Atelier Trim</dt>
                      <dd className="text-right font-medium text-white">{selectedTrim.name}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="text-slate-400">Powertrain</dt>
                      <dd className="font-mono text-xs text-slate-200 tabular-nums">
                        1,980 hp · 120 kWh · 900V
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex items-baseline justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-400">Estimated Commission</div>
                    <div className="text-[11px] text-slate-500">
                      Includes private track calibration day
                    </div>
                  </div>
                  <div className="font-display text-3xl font-medium text-white tabular-nums">
                    ${totalPrice.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Interactive Reservation / Test-Drive / Contact Form */}
            <div className="rounded-md border border-white/10 bg-[#0D1017] p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-1 border-b border-white/10 pb-4">
                {(
                  [
                    { id: 'reserve', label: 'Reserve Allocation' },
                    { id: 'testdrive', label: 'Request Test Drive' },
                    { id: 'contact', label: 'Contact Atelier' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onChangeFormTab(tab.id);
                      setFormError('');
                    }}
                    className={`min-h-[40px] rounded px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      activeFormTab === tab.id
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {submission && submission.type === activeFormTab ? (
                <div className="mt-6 rounded-md border border-[#38BDF8]/40 bg-[#0B1322] p-6">
                  <div className="flex items-center gap-2.5 text-[#38BDF8]">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <span className="text-sm font-medium">Dossier Recorded · {submission.reference}</span>
                  </div>
                  <h4 className="mt-3 font-display text-xl font-medium text-white">
                    Thank you, {submission.name}.
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Our client commissioning director has logged your request ({submission.detail})
                    and dispatched confirmation to <span className="text-white">{submission.email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmission(null)}
                    className="mt-5 min-h-[40px] rounded border border-white/20 px-4 py-2 text-xs font-medium text-slate-200 hover:border-white/40"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="astra-name" className="block text-xs font-medium text-slate-300">
                        Full Name
                      </label>
                      <input
                        id="astra-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Elena Vance"
                        className="mt-1.5 w-full rounded-md border border-white/15 bg-[#07080B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="astra-email" className="block text-xs font-medium text-slate-300">
                        Email Address
                      </label>
                      <input
                        id="astra-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="elena@domain.com"
                        className="mt-1.5 w-full rounded-md border border-white/15 bg-[#07080B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                      />
                    </div>
                  </div>

                  {activeFormTab === 'reserve' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="astra-hub"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Preferred Commissioning Atelier
                        </label>
                        <select
                          id="astra-hub"
                          value={regionOrCircuit}
                          onChange={(e) => setRegionOrCircuit(e.target.value)}
                          className="mt-1.5 w-full rounded-md border border-white/15 bg-[#07080B] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                        >
                          <option value="Zurich Atelier · Europe">Zurich Atelier · Europe</option>
                          <option value="Munich Engineering Studio">Munich Engineering Studio</option>
                          <option value="Monterey Private Salon · North America">
                            Monterey Private Salon · North America
                          </option>
                          <option value="Tokyo Ginza Concierge · APAC">
                            Tokyo Ginza Concierge · APAC
                          </option>
                        </select>
                      </div>
                      <div className="flex flex-col justify-end rounded-md border border-white/10 bg-[#07080B] px-3.5 py-2.5">
                        <div className="text-[11px] text-slate-400">Attached Build Code</div>
                        <div className="font-mono text-sm text-[#38BDF8]">{buildCode}</div>
                      </div>
                    </div>
                  )}

                  {activeFormTab === 'testdrive' && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="astra-circuit"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Track or Alpine Test Venue
                        </label>
                        <select
                          id="astra-circuit"
                          value={regionOrCircuit}
                          onChange={(e) => setRegionOrCircuit(e.target.value)}
                          className="mt-1.5 w-full rounded-md border border-white/15 bg-[#07080B] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                        >
                          <option value="Hockenheimring GP Circuit">Hockenheimring GP Circuit</option>
                          <option value="Zurich Alpine Proving Route">
                            Zurich Alpine Proving Route
                          </option>
                          <option value="Nürburgring GP Track Day">Nürburgring GP Track Day</option>
                          <option value="Thermal Club · California">Thermal Club · California</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="astra-window"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Preferred Window
                        </label>
                        <select
                          id="astra-window"
                          value={preferredWindow}
                          onChange={(e) => setPreferredWindow(e.target.value)}
                          className="mt-1.5 w-full rounded-md border border-white/15 bg-[#07080B] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                        >
                          <option value="Q2 2027 Private Session">Q2 2027 Private Session</option>
                          <option value="Q3 2027 Private Session">Q3 2027 Private Session</option>
                          <option value="Q4 2027 Prototype Preview">Q4 2027 Prototype Preview</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {activeFormTab === 'contact' && (
                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="astra-topic"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Inquiry Subject
                        </label>
                        <select
                          id="astra-topic"
                          value={contactTopic}
                          onChange={(e) => setContactTopic(e.target.value)}
                          className="mt-1.5 w-full rounded-md border border-white/15 bg-[#07080B] px-3.5 py-2.5 text-sm text-white focus:border-[#38BDF8] focus:outline-none"
                        >
                          <option value="Bespoke Paint-to-Sample">Bespoke Paint-to-Sample</option>
                          <option value="Private Collection Acquisition">
                            Private Collection Acquisition
                          </option>
                          <option value="Press & Engineering Dossier">
                            Press &amp; Engineering Dossier
                          </option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="astra-message"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Message
                        </label>
                        <textarea
                          id="astra-message"
                          rows={3}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share commissioning requirements or scheduling notes..."
                          className="mt-1.5 w-full rounded-md border border-white/15 bg-[#07080B] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-rose-400">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-slate-500">
                      No deposit charged online · Direct concierge follow-up within 24 hours
                    </span>
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-md bg-[#2563EB] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                    >
                      {activeFormTab === 'reserve'
                        ? 'Register Allocation Intent'
                        : activeFormTab === 'testdrive'
                          ? 'Request Private Track Drive'
                          : 'Send Atelier Inquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer & Newsletter */}
      <footer className="border-t border-white/10 bg-[#050608] py-14">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="font-display text-base font-semibold tracking-[0.22em] text-white">
              AURORA ASTRA
            </div>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
              Engineering Atelier · Talstrasse 82, 8001 Zurich · Ingolstädter Str. 44, Munich.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <button
                type="button"
                onClick={onToggleReducedMotion}
                className="underline underline-offset-4 hover:text-white"
              >
                {reducedMotion ? 'Enable Standard Motion' : 'Enable Reduced Motion'}
              </button>
              <a href="#studio" className="hover:text-white">
                3D Configurator
              </a>
              <a href="#engineering" className="hover:text-white">
                Specifications
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 lg:flex lg:flex-col lg:items-end">
            <div className="w-full max-w-md">
              <div className="text-xs font-medium text-white">Engineering Dispatches</div>
              <p className="mt-1 text-xs text-slate-400">
                Quarterly wind-tunnel validations, solid-state test notes, and private reveal dates.
              </p>

              {newsSubscribed ? (
                <p className="mt-3 text-xs font-medium text-[#38BDF8]">
                  Subscribed to Aurora Astra engineering dispatches.
                </p>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="mt-3 flex gap-2">
                  <input
                    type="email"
                    value={newsEmail}
                    onChange={(e) => setNewsEmail(e.target.value)}
                    placeholder="you@domain.com"
                    aria-label="Newsletter email address"
                    className="min-w-0 flex-1 rounded-md border border-white/15 bg-[#0B0E14] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-[#38BDF8] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[38px] rounded-md border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap"
                  >
                    Subscribe
                  </button>
                </form>
              )}
              {newsError && (
                <p role="alert" className="mt-1.5 text-xs text-rose-400">
                  {newsError}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-4 pt-6 text-[11px] text-slate-500 sm:px-8">
          <span>© 2026 Aurora Astra Mobility AG. Fictional electric hypercar showcase.</span>
          <span>1,980 hp · 900V Solid-State · Series 01 / 75</span>
        </div>
      </footer>
    </>
  );
}
