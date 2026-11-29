interface IntroCurtainProps {
  progress: number;
  visible: boolean;
  onSkip: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

export function IntroCurtain({
  progress,
  visible,
  onSkip,
  reducedMotion,
  onToggleReducedMotion,
}: IntroCurtainProps) {
  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Loading Aurora Astra experience"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#07080B] px-6 py-8 sm:px-12 sm:py-10"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-display text-sm font-semibold tracking-[0.28em] text-slate-200">
          AURORA ASTRA
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className="min-h-[40px] rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap"
          >
            {reducedMotion ? 'Motion: Reduced' : 'Reduce Motion'}
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="min-h-[40px] rounded-md bg-white px-4 py-2 text-xs font-medium text-[#07080B] transition-colors hover:bg-slate-200 whitespace-nowrap"
          >
            Skip Intro
          </button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl">
        <p className="text-xs font-medium tracking-[0.2em] text-[#38BDF8] uppercase">
          Zurich · Munich Electric Hypercar Division
        </p>
        <h2 className="mt-3 font-display text-3xl font-light tracking-tight text-white sm:text-5xl text-balance">
          Preparing the three-dimensional pavilion.
        </h2>

        <div className="mt-8">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Calibrating optical reflections & chassis geometry</span>
            <span className="font-mono tabular-nums text-slate-200">{Math.round(progress)}%</span>
          </div>
          <div className="mt-2 h-[2px] w-full overflow-hidden bg-white/10">
            <div
              className="h-full bg-[#38BDF8] transition-all duration-150 ease-out"
              style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-slate-500">
        <span>1,980 hp Quad Axial-Flux · 900V Solid-State</span>
        <span>Press Skip Intro at any moment to enter immediately</span>
      </div>
    </div>
  );
}
