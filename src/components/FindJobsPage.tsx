import { useMemo, useState } from 'react';
import { AlertOctagon, AlertTriangle, Ban, Flag, Plus, ShieldCheck, Star } from 'lucide-react';
import { formatEgp } from '../data/constants';
import { TranslationStrings } from '../data/i18n';
import { AREAS, MadamJob, PageId, ReportTarget } from '../types';

interface FindJobsPageProps {
  t: TranslationStrings;
  jobs: MadamJob[];
  blockedIds: Set<string>;
  onBlock: (target: { id: string; name: string; type: 'worker' | 'madam' | 'company' }) => void;
  onReport: (target: ReportTarget) => void;
  onNavigate: (page: PageId) => void;
}

export function FindJobsPage({
  t,
  jobs,
  blockedIds,
  onBlock,
  onReport,
  onNavigate,
}: FindJobsPageProps) {
  const [areaFilter, setAreaFilter] = useState('All');
  const [houseFilter, setHouseFilter] = useState('All');
  const [arrangementFilter, setArrangementFilter] = useState('All');

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      if (blockedIds.has(j.id)) return false;
      if (areaFilter !== 'All' && j.area !== areaFilter) return false;
      if (houseFilter !== 'All' && j.houseType !== houseFilter) return false;
      if (arrangementFilter !== 'All' && j.arrangement !== arrangementFilter) return false;
      return true;
    });
  }, [jobs, blockedIds, areaFilter, houseFilter, arrangementFilter]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950">
            {t.navJobs} — Verified Household Roles
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Every Madam agrees to the Protection &amp; Care Policy. Area only — no direct addresses shared.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('post-job')}
          className="min-h-[50px] px-5 rounded-2xl bg-[#FF7A00] text-white text-sm font-bold hover:bg-[#E06B00] active:scale-[0.98] inline-flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={18} />
          <span>Madam — Post Job</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        <select
          aria-label="Filter jobs by area"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
        >
          <option value="All">All Areas</option>
          {AREAS.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>

        <select
          aria-label="Filter jobs by house type"
          value={houseFilter}
          onChange={(e) => setHouseFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
        >
          <option value="All">All House Types</option>
          <option value="Flat">Flat (11,000 EGP+)</option>
          <option value="Duplex">Duplex (11,000 EGP+)</option>
          <option value="Villa">Villa (15,000 EGP+, 2–3 staff)</option>
        </select>

        <select
          aria-label="Filter jobs by arrangement"
          value={arrangementFilter}
          onChange={(e) => setArrangementFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
        >
          <option value="All">All Arrangements</option>
          <option value="live-in">Live-in</option>
          <option value="live-out">Live-out</option>
          <option value="go-and-come">Go-and-Come (9–5)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((job) => (
          <article
            key={job.id}
            className={`border rounded-2xl bg-white overflow-hidden flex flex-col ${
              job.onHold || job.employerViolated ? 'border-red-400' : 'border-neutral-200'
            }`}
          >
            {job.onHold && (
              <div
                role="alert"
                className="bg-red-600 text-white text-xs font-bold px-4 py-2.5 flex items-center justify-center gap-2"
              >
                <AlertOctagon size={15} className="shrink-0" />
                <span>{t.onHoldBanner}</span>
              </div>
            )}
            {job.employerViolated && (
              <div className="bg-red-50 text-red-800 border-b border-red-200 text-xs font-bold px-4 py-2 flex items-center gap-2">
                <AlertTriangle size={14} />
                <span>This Madam violated rules</span>
              </div>
            )}

            <div className="p-5 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-neutral-950">{job.title}</h2>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    {job.employerName} · Area: <strong className="text-neutral-900">{job.area}</strong>
                  </p>
                </div>
                <div className="text-end shrink-0">
                  <span className="font-display text-xl font-bold text-[#FF7A00] tabular-nums block">
                    {formatEgp(job.salary)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-neutral-800">
                    <Star size={12} className="fill-[#FF7A00] text-[#FF7A00]" />
                    {job.employerRating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="text-xs text-neutral-600 flex flex-wrap gap-x-3 gap-y-1 mb-4">
                <span>Role: {job.jobType}</span>
                <span>·</span>
                <span>{job.houseType} ({job.staffNeeded} staff)</span>
                <span>·</span>
                <span>{job.childrenCount} children</span>
                <span>·</span>
                <span>{job.contractMonths} months</span>
                <span>·</span>
                <span className="capitalize">{job.arrangement}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-neutral-700 bg-neutral-50 border border-neutral-100 rounded-xl p-3 mb-4 tabular-nums">
                <div>Wake: <strong>{job.wakeTime}</strong></div>
                <div>Bed: <strong>{job.bedTime}</strong></div>
                <div>Rest: <strong>{job.restTime}</strong></div>
                <div>Feeding: <strong>{job.feeding ? 'YES' : 'NO'}</strong></div>
                <div>Wi-Fi: <strong>{job.wifi ? 'YES' : 'NO'}</strong></div>
                <div>Transport: <strong>{job.transport ? 'YES' : 'NO'}</strong></div>
              </div>

              {job.protectionAgreed && (
                <p className="text-xs text-green-800 flex items-center gap-1.5 mb-2 font-medium">
                  <ShieldCheck size={14} />
                  <span>Madam signed Protection &amp; Care Policy (food 3x, rest, 1 day off)</span>
                </p>
              )}
              {job.arrangement === 'live-in' && job.sleepingSpaceVerifiedNote && (
                <p className="text-xs text-neutral-600 mb-4">
                  Sleeping space: {job.sleepingSpaceVerifiedNote}
                </p>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-neutral-100 mt-auto">
                <button
                  type="button"
                  onClick={() => onNavigate('chat')}
                  className="flex-1 min-h-[48px] px-4 rounded-xl bg-neutral-950 text-white text-sm font-bold hover:bg-[#FF7A00] active:scale-[0.98] transition-all cursor-pointer"
                >
                  Apply via Admin Live Chat
                </button>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={() => onReport({ id: job.id, name: job.employerName, type: 'madam' })}
                    className="min-h-[48px] px-3 rounded-xl border border-neutral-300 text-neutral-800 hover:border-red-600 hover:text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Flag size={15} />
                    <span>{t.reportBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onBlock({ id: job.id, name: job.employerName, type: 'madam' })}
                    className="min-h-[48px] px-3 rounded-xl border border-neutral-300 text-neutral-800 hover:border-neutral-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Ban size={15} />
                    <span>{t.blockBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
