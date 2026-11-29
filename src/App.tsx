import { lazy, Suspense, useEffect, useState } from 'react';
import {
  CALIPER_OPTIONS,
  IMAGES,
  INTERIOR_TRIMS,
  PAINT_OPTIONS,
  WHEEL_OPTIONS,
  type CaliperOption,
  type InteriorTrim,
  type PaintOption,
  type WheelOption,
} from './data/astraData';
import { Navbar } from './components/Navbar';
import { IntroCurtain } from './components/IntroCurtain';
import { HeroArrival } from './components/HeroArrival';
import { EngineeringSection } from './components/EngineeringSection';
import { InteriorSection } from './components/InteriorSection';
import { TechnologyGallerySection } from './components/TechnologyGallerySection';
import { FinalRevealAtelier } from './components/FinalRevealAtelier';

// Lazy-load heavy Three.js + Theatre.js 3D Studio module
const HypercarViewport3D = lazy(() =>
  import('./components/HypercarViewport3D').then((m) => ({ default: m.HypercarViewport3D }))
);

export default function App() {
  const [introVisible, setIntroVisible] = useState(true);
  const [loadProgress, setLoadProgress] = useState(18);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  // Shared live vehicle configurator state across 3D Studio, Interior Atelier & Reservation Dossier
  const [selectedPaint, setSelectedPaint] = useState<PaintOption>(PAINT_OPTIONS[0]);
  const [selectedWheel, setSelectedWheel] = useState<WheelOption>(WHEEL_OPTIONS[0]);
  const [selectedCaliper, setSelectedCaliper] = useState<CaliperOption>(CALIPER_OPTIONS[0]);
  const [selectedTrim, setSelectedTrim] = useState<InteriorTrim>(INTERIOR_TRIMS[0]);

  const [guidedTourTrigger, setGuidedTourTrigger] = useState(0);
  const [activeFormTab, setActiveFormTab] = useState<'reserve' | 'testdrive' | 'contact'>('reserve');

  // Progressive intro loading curtain (brief, immediately skippable)
  useEffect(() => {
    if (reducedMotion) {
      setLoadProgress(100);
      setIntroVisible(false);
      return;
    }

    const start = performance.now();
    const duration = 950;
    let raf = 0;

    const step = (now: number) => {
      const pct = Math.min(100, 18 + ((now - start) / duration) * 82);
      setLoadProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(step);
      } else {
        window.setTimeout(() => setIntroVisible(false), 180);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#07080B] text-[#F1F5F9]">
      <IntroCurtain
        progress={loadProgress}
        visible={introVisible}
        onSkip={() => setIntroVisible(false)}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={() => setReducedMotion((prev) => !prev)}
      />

      <Navbar
        onReserveClick={() => {
          setActiveFormTab('reserve');
          scrollToSection('atelier');
        }}
        onStartJourney={() => setGuidedTourTrigger((c) => c + 1)}
      />

      <main>
        <HeroArrival
          onStartJourney={() => setGuidedTourTrigger((c) => c + 1)}
          onJumpConfigurator={() => scrollToSection('studio')}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion((prev) => !prev)}
        />

        <Suspense
          fallback={
            <section
              id="studio"
              className="relative flex h-[640px] items-center justify-center border-y border-white/10 bg-[#07080B]"
            >
              <img
                src={IMAGES.aeroProfile}
                alt="Loading 3D studio"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-40"
              />
              <div className="absolute rounded-md border border-white/15 bg-[#0B0E14]/95 px-6 py-3 text-sm text-slate-200">
                Initializing 3D Hypercar Pavilion...
              </div>
            </section>
          }
        >
          <HypercarViewport3D
            selectedPaint={selectedPaint}
            onSelectPaint={setSelectedPaint}
            selectedWheel={selectedWheel}
            onSelectWheel={setSelectedWheel}
            selectedCaliper={selectedCaliper}
            onSelectCaliper={setSelectedCaliper}
            reducedMotion={reducedMotion}
            guidedTourTrigger={guidedTourTrigger}
            onReserveFromStudio={() => {
              setActiveFormTab('reserve');
              scrollToSection('atelier');
            }}
          />
        </Suspense>

        <EngineeringSection reducedMotion={reducedMotion} />

        <InteriorSection
          selectedTrim={selectedTrim}
          onSelectTrim={setSelectedTrim}
          reducedMotion={reducedMotion}
        />

        <TechnologyGallerySection reducedMotion={reducedMotion} />

        <FinalRevealAtelier
          selectedPaint={selectedPaint}
          selectedWheel={selectedWheel}
          selectedCaliper={selectedCaliper}
          selectedTrim={selectedTrim}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={() => setReducedMotion((prev) => !prev)}
          activeFormTab={activeFormTab}
          onChangeFormTab={setActiveFormTab}
        />
      </main>
    </div>
  );
}
