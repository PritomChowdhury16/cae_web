import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onReserveClick: () => void;
  onStartJourney: () => void;
}

const NAV_LINKS = [
  { label: 'Journey', href: '#journey' },
  { label: '3D Studio', href: '#studio' },
  { label: 'Engineering', href: '#engineering' },
  { label: 'Interior', href: '#interior' },
  { label: 'Technology', href: '#technology' },
];

export function Navbar({ onReserveClick, onStartJourney }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07080B]/95">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#arrival"
          className="font-display text-base font-semibold tracking-[0.22em] text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8]"
        >
          AURORA ASTRA
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                if (link.href === '#journey') {
                  e.preventDefault();
                  onStartJourney();
                }
              }}
              className="text-sm font-medium text-slate-300 transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-8 decoration-[#38BDF8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onReserveClick}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#2563EB] px-4 py-2 text-xs font-medium tracking-wide text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            Reserve Build
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-slate-200 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-white/10 bg-[#0B0E14] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  setMobileOpen(false);
                  if (link.href === '#journey') {
                    e.preventDefault();
                    onStartJourney();
                  }
                }}
                className="flex min-h-[44px] items-center text-sm font-medium text-slate-200 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onReserveClick();
              }}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Reserve Build
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
