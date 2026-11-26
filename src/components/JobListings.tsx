import React from 'react';
import { ArrowRight, Check, Clock, MapPin } from 'lucide-react';
import { COMPANY_INFO, JOB_ROLES, JobRoleId } from '../data/jobs';

interface JobListingsProps {
  selectedRole: JobRoleId;
  onSelectRole: (roleId: JobRoleId) => void;
}

export const JobListings: React.FC<JobListingsProps> = ({ onSelectRole }) => {
  const role = JOB_ROLES[0];

  const handleApplyClick = () => {
    onSelectRole(role.id);
    const formEl = document.getElementById('apply-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="role-details" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-amber-700">Role Overview</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance sm:text-3xl">
          {role.title}
        </h2>
        <p className="mt-3 text-base text-slate-600">
          This full-time, office-based position operates out of our Al-Kabir Town Phase II office. Review the
          responsibilities and candidate fit expectations below before submitting your profile.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {role.indexLabel} {role.eligibilityNote} <span aria-hidden="true">·</span> {role.jobType}
            </p>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-y border-slate-200 py-4">
              <span className="font-mono text-xl font-medium text-slate-900 tabular-nums sm:text-2xl">
                {role.salary}
              </span>
              <span className="text-sm text-slate-600">
                <span aria-hidden="true">/</span> month <span aria-hidden="true">·</span> {role.salaryDetail}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">{role.summary}</p>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-900">Core Responsibilities</h3>
              <ul className="mt-3 space-y-3">
                {role.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        <aside className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Preferred Experience &amp; Candidate Fit
            </h3>
            <ul className="mt-4 space-y-3 border-b border-slate-200 pb-6">
              {role.preferredExperience.map((req) => (
                <li key={req} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" aria-hidden="true" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <div>
                  <dt className="font-medium text-slate-900">Office Location</dt>
                  <dd className="mt-0.5 text-slate-600">{role.location}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <div>
                  <dt className="font-medium text-slate-900">Office Schedule</dt>
                  <dd className="mt-0.5 text-slate-600">{COMPANY_INFO.officeHours}</dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={handleApplyClick}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <span>Apply for This Position</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
};
