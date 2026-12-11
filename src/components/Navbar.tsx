import React from 'react';
import { COMPANY_INFO } from '../config/jobs';

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-40 bg-[#E6E9EF]/95 shadow-[0_6px_16px_rgba(195,201,212,0.55)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-2.5 sm:px-6 lg:px-8">
        <a
          href="#"
          className="inline-flex items-center shrink-0 rounded-xl p-1 transition-shadow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
          aria-label={COMPANY_INFO.name}
        >
          <img
            src={COMPANY_INFO.logoPath}
            alt={COMPANY_INFO.name}
            referrerPolicy="no-referrer"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 text-sm font-medium text-slate-700 md:flex"
        >
          <a
            href="#role-details"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-950 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
          >
            Role Details
          </a>
          <a
            href="#candidate-fit"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-950 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
          >
            Expectations
          </a>
          <a
            href="#office-location"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-950 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
          >
            Office Location
          </a>
          <a
            href="#apply-form"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-slate-950 hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
          >
            Apply
          </a>
        </nav>

        <div className="shrink-0">
          <a
            href="#apply-form"
            className="neu-btn-dark inline-flex min-h-[42px] items-center justify-center rounded-xl px-5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:text-sm"
          >
            Apply Now
          </a>
        </div>
      </div>
    </header>
  );
};
