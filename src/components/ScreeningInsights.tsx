import React from 'react';

const EXPECTATIONS = [
  {
    number: '01.',
    title: 'Confident Client Communication',
    description:
      'We prioritize female candidates who speak clearly and warmly in Urdu and English—ready to answer incoming calls, explain company services, and host clients professionally.',
    detail: 'Phone etiquette · Polished office reception · Clear explanation',
  },
  {
    number: '02.',
    title: 'Social Media Lead Conversion',
    description:
      'Proven experience handling incoming inquiries from social media ads with prompt responses, structured follow-ups, and confirmed in-office consultations is strongly preferred.',
    detail: 'Timely inquiry replies · Follow-up discipline · Meeting scheduling',
  },
  {
    number: '03.',
    title: 'Full-Time Office Presence',
    description:
      'This is a dedicated office-based position at C Block, Al-Kabir Town Phase II, Raiwind Road, Lahore. Punctuality and reliable daily office attendance are required.',
    detail: 'Office Hours: Monday – Saturday · 9:00 AM – 6:00 PM',
  },
];

export const ScreeningInsights: React.FC = () => {
  return (
    <section id="candidate-fit" className="bg-[#E6E9EF]">
      <div className="neu-groove mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold text-amber-800">Hiring Standards</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
              What we prioritize when reviewing applications.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              To respect your time and ours, every submitted application is screened against three practical
              standards before we schedule an in-person interview in Al-Kabir Town Phase II.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-8">
            {EXPECTATIONS.map((item) => (
              <div
                key={item.number}
                className="neu-surface flex flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <span className="neu-inset-sm inline-flex h-8 w-11 items-center justify-center rounded-xl font-mono text-xs font-semibold text-amber-800">
                    {item.number}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
                <div className="mt-5 pt-4">
                  <div className="neu-groove mb-3" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-700">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="neu-groove mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-hidden="true" />
    </section>
  );
};
