import React, { useState } from 'react';
import { ArrowDownRight, Building2, MapPin, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../config/jobs';
import heroConsultationImg from '../assets/hero-consultation.jpg';

export const Hero: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="bg-[#E6E9EF]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-semibold text-slate-600 sm:text-sm">
                Lahore Office Opening <span aria-hidden="true">·</span> Al-Kabir Town Phase II{' '}
                <span aria-hidden="true">·</span> Female Candidates Only
              </p>

              <h1
                className="mt-4 font-display font-bold tracking-tight text-slate-900 text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                Hiring Female Client Relations Officer in Lahore.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                HK Construction &amp; Builders is seeking a confident, well-spoken Female Client Relations
                Officer for our office on Raiwind Road. Complete the short screening form below to submit
                your profile directly to our hiring desk.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#apply-form"
                  className="neu-btn-accent inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                >
                  <span>Start 60-Second Application</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#role-details"
                  className="neu-btn inline-flex min-h-[46px] items-center rounded-2xl px-6 py-3 text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  View Role Details
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6">
              <div className="neu-groove mb-5" aria-hidden="true" />
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-700">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>C Block, Al-Kabir Town Phase II, Raiwind Road</span>
                </span>
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-800 tabular-nums sm:text-sm">
                  <Phone className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>{COMPANY_INFO.phoneDisplay}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="neu-surface flex h-full flex-col overflow-hidden rounded-3xl p-4 sm:p-5">
              <div className="neu-inset flex flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#DBF2E6]/70 p-4 sm:p-6">
                {!imgError ? (
                  <img
                    src={heroConsultationImg}
                    alt="Client Relations Officer consulting with a client at the HK Construction & Builders office"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-auto max-h-[360px] w-full rounded-xl object-contain"
                  />
                ) : (
                  <div className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-8 text-center text-white">
                    <Building2 className="h-12 w-12 text-amber-500" aria-hidden="true" />
                    <p className="mt-4 font-display text-xl font-semibold">{COMPANY_INFO.name}</p>
                    <p className="mt-1 text-sm text-slate-300">{COMPANY_INFO.fullAddress}</p>
                  </div>
                )}
              </div>
              <div className="px-2 pt-4 pb-1">
                <p className="text-xs font-semibold text-amber-800">
                  Office-Based Role <span aria-hidden="true">·</span> Client Advisory &amp; Meetings
                </p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  Represent our Al-Kabir Town Phase II office for client calls, inquiries &amp; consultations
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="neu-surface-sm rounded-2xl p-5">
            <p className="text-xs font-medium text-slate-500">Open Position</p>
            <p className="mt-1 font-display text-lg font-semibold text-slate-900">
              Female Client Relations Officer
            </p>
            <p className="mt-0.5 text-xs text-slate-600">Female Candidates Only</p>
          </div>
          <div className="neu-surface-sm rounded-2xl p-5">
            <p className="text-xs font-medium text-slate-500">Monthly Salary</p>
            <p className="mt-1 font-display text-lg font-semibold text-slate-900 tabular-nums">
              Rs. 30,000 – 40,000
            </p>
            <p className="mt-0.5 text-xs text-slate-600">+ Performance Commission</p>
          </div>
          <div className="neu-surface-sm rounded-2xl p-5">
            <p className="text-xs font-medium text-slate-500">Work Mode &amp; Hours</p>
            <p className="mt-1 font-display text-lg font-semibold text-slate-900">
              Office-Based · Mon–Sat
            </p>
            <p className="mt-0.5 text-xs text-slate-600">Al-Kabir Town Phase II, Raiwind Road</p>
          </div>
          <div className="neu-surface-sm rounded-2xl p-5">
            <p className="text-xs font-medium text-slate-500">Hiring Desk</p>
            <p className="mt-1 font-display text-lg font-semibold text-slate-900 tabular-nums">
              Direct · 0300 8540222
            </p>
            <p className="mt-0.5 text-xs text-slate-600">60-second online application</p>
          </div>
        </div>
      </div>
      <div className="neu-groove mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-hidden="true" />
    </section>
  );
};
