import { AlertTriangle, Flag, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { TranslationStrings } from '../data/i18n';
import { ReportTarget, VerifiedJob } from '../types';

interface VerifiedJobsPageProps {
  t: TranslationStrings;
  jobs: VerifiedJob[];
  onReport: (target: ReportTarget) => void;
}

export function VerifiedJobsPage({ t, jobs, onReport }: VerifiedJobsPageProps) {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 flex items-center gap-2">
          <ShieldCheck size={28} className="text-green-700" />
          <span>Verified Jobs Board</span>
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Only official sources verified by Shagala Connect Admin appear here. Apply directly via Email or WhatsApp.
        </p>
      </div>

      {/* Mandatory Red Scam Warning */}
      <div
        role="alert"
        className="flex items-start gap-3 p-4 sm:p-5 rounded-2xl bg-red-600 text-white mb-8"
      >
        <AlertTriangle size={22} className="shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-sm sm:text-base">WARNING: NO Upfront Payment</p>
          <p className="text-xs sm:text-sm text-red-100 mt-0.5">
            {t.noUpfrontWarning}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs.map((job) => {
          const cleanWa = job.applyWhatsapp.replace(/[^0-9]/g, '');
          const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
            `Hello, I am applying for the verified job: ${job.title} via Shagala Connect.`
          )}`;
          const mailHref = `mailto:${job.applyEmail}?subject=${encodeURIComponent(
            `Application: ${job.title} (Shagala Connect)`
          )}`;
          return (
            <article
              key={job.id}
              className="border border-green-200 rounded-2xl p-5 bg-white flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-green-800 bg-green-50 border border-green-300 px-2.5 py-1 rounded-lg">
                  <ShieldCheck size={14} />
                  VERIFIED
                </span>
                <span className="text-xs text-neutral-500">{job.area}</span>
              </div>

              <h2 className="font-display text-lg font-bold text-neutral-950 mb-1">
                {job.title}
              </h2>
              <p className="text-xs font-medium text-neutral-600 mb-3">{job.source}</p>
              <p className="text-sm text-neutral-700 leading-relaxed mb-4 flex-1">
                {job.summary}
              </p>

              <p className="font-display text-base font-bold text-[#FF7A00] tabular-nums mb-4">
                {job.salaryRange}
              </p>

              <div className="space-y-2 pt-3 border-t border-neutral-100">
                <a
                  href={mailHref}
                  className="w-full min-h-[42px] px-4 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 inline-flex items-center justify-center gap-2"
                >
                  <Mail size={15} />
                  <span>{t.applyEmail}</span>
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[42px] px-4 rounded-xl bg-green-700 text-white text-xs font-semibold hover:bg-green-800 inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle size={15} />
                  <span>{t.applyWhatsapp}</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onReport({ id: job.id, name: job.title, type: 'verified_job' })
                  }
                  className="w-full min-h-[38px] text-xs font-semibold text-red-700 hover:bg-red-50 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Flag size={13} />
                  <span>Report Upfront Payment / Scam</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
