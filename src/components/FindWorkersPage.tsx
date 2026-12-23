import { useMemo, useState } from 'react';
import { AlertOctagon, Ban, Flag, Lock, Plus, ShieldCheck, Star } from 'lucide-react';
import { FEMALE_JOBS, formatEgp, MALE_JOBS } from '../data/constants';
import { TranslationStrings } from '../data/i18n';
import {
  AREAS,
  Gender,
  NATIONALITIES,
  PageId,
  ReportTarget,
  WorkerProfile,
} from '../types';

interface FindWorkersPageProps {
  t: TranslationStrings;
  workers: WorkerProfile[];
  blockedIds: Set<string>;
  onBlock: (target: { id: string; name: string; type: 'worker' | 'madam' | 'company' }) => void;
  onReport: (target: ReportTarget) => void;
  onNavigate: (page: PageId) => void;
}

export function FindWorkersPage({
  t,
  workers,
  blockedIds,
  onBlock,
  onReport,
  onNavigate,
}: FindWorkersPageProps) {
  const [genderTab, setGenderTab] = useState<Gender>('female');
  const [jobFilter, setJobFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [natFilter, setNatFilter] = useState('All');
  const [arrangementFilter, setArrangementFilter] = useState('All');
  const [legalOnly, setLegalOnly] = useState(false);

  const jobOptions = genderTab === 'female' ? FEMALE_JOBS : MALE_JOBS;

  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      if (blockedIds.has(w.id)) return false;
      if (w.gender !== genderTab) return false;
      if (jobFilter !== 'All' && w.jobType !== jobFilter) return false;
      if (areaFilter !== 'All' && w.area !== areaFilter) return false;
      if (natFilter !== 'All' && w.nationality !== natFilter) return false;
      if (arrangementFilter !== 'All' && w.arrangement !== arrangementFilter && w.arrangement !== 'any') return false;
      if (legalOnly && !w.legalResidence) return false;
      return true;
    });
  }, [workers, blockedIds, genderTab, jobFilter, areaFilter, natFilter, arrangementFilter, legalOnly]);

  const handleGenderChange = (g: Gender) => {
    setGenderTab(g);
    setJobFilter('All');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950">
            {t.navWorkers}
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            {t.phoneHiddenNote}. Passports are visible to Admin only.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('create-worker')}
          className="min-h-[50px] px-5 rounded-2xl bg-[#FF7A00] text-white text-sm font-bold hover:bg-[#E06B00] active:scale-[0.98] inline-flex items-center justify-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={18} />
          <span>Create Free Worker Profile</span>
        </button>
      </div>

      {/* Female / Male Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="inline-flex p-1 bg-neutral-100 rounded-xl border border-neutral-200">
          <button
            type="button"
            onClick={() => handleGenderChange('female')}
            className={`min-h-[40px] px-5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              genderTab === 'female'
                ? 'bg-neutral-950 text-white'
                : 'text-neutral-700 hover:text-neutral-950'
            }`}
          >
            {t.femaleTab}
          </button>
          <button
            type="button"
            onClick={() => handleGenderChange('male')}
            className={`min-h-[40px] px-5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              genderTab === 'male'
                ? 'bg-neutral-950 text-white'
                : 'text-neutral-700 hover:text-neutral-950'
            }`}
          >
            {t.maleTab}
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-neutral-800 cursor-pointer min-h-[40px]">
          <input
            type="checkbox"
            checked={legalOnly}
            onChange={(e) => setLegalOnly(e.target.checked)}
            className="w-4 h-4 accent-green-700"
          />
          <span>Legal Residence Only (15,000 EGP+)</span>
        </label>
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
        <select
          aria-label="Filter by job role"
          value={jobFilter}
          onChange={(e) => setJobFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF7A00]"
        >
          <option value="All">All Jobs ({genderTab})</option>
          {jobOptions.map((j) => (
            <option key={j} value={j}>{j}</option>
          ))}
        </select>

        <select
          aria-label="Filter by area"
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF7A00]"
        >
          <option value="All">All Areas (Egypt)</option>
          {AREAS.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>

        <select
          aria-label="Filter by nationality"
          value={natFilter}
          onChange={(e) => setNatFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF7A00]"
        >
          <option value="All">All Nationalities</option>
          {NATIONALITIES.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>

        <select
          aria-label="Filter by arrangement"
          value={arrangementFilter}
          onChange={(e) => setArrangementFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#FF7A00]"
        >
          <option value="All">Any Arrangement</option>
          <option value="live-in">Live-in</option>
          <option value="live-out">Live-out</option>
          <option value="go-and-come">Go-and-Come (9 AM – 5 PM)</option>
        </select>
      </div>

      {/* Results */}
      {filteredWorkers.length === 0 ? (
        <div className="border border-neutral-200 rounded-2xl p-10 text-center text-neutral-600">
          No workers match your current filters. Try widening your area or arrangement selection.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkers.map((w) => (
            <article
              key={w.id}
              className={`border rounded-2xl overflow-hidden bg-white flex flex-col ${
                w.onHold ? 'border-red-400' : 'border-neutral-200'
              }`}
            >
              {w.onHold && (
                <div
                  role="alert"
                  className="bg-red-600 text-white text-xs font-bold px-3 py-2.5 flex items-center justify-center gap-1.5"
                >
                  <AlertOctagon size={15} className="shrink-0" />
                  <span>{t.onHoldBanner}</span>
                </div>
              )}

              <div className="flex gap-4 p-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                  {w.photoUrl ? (
                    <img
                      src={w.photoUrl}
                      alt={w.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-neutral-900 text-white font-display font-bold text-xl">
                      {w.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-base text-neutral-950 truncate">
                      {w.name}
                    </h2>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums shrink-0">
                      <Star size={14} className="fill-[#FF7A00] text-[#FF7A00]" />
                      {w.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    {w.nationality} · Age {w.age} · {w.experienceYears} yrs exp
                  </p>
                  <p className="text-sm font-medium text-neutral-900 mt-1">{w.jobType}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">Area: {w.area}</p>
                </div>
              </div>

              <div className="px-4 pb-4 space-y-3 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  {w.legalResidence ? (
                    <span className="inline-flex items-center gap-1 text-green-800 bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg">
                      <ShieldCheck size={13} />
                      {t.premiumVerified} · {t.legalResBadge}
                    </span>
                  ) : w.verified ? (
                    <span className="inline-flex items-center gap-1 text-green-800 bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg">
                      <ShieldCheck size={13} />
                      {t.verifiedBadge}
                    </span>
                  ) : (
                    <span className="text-neutral-500">Verification pending</span>
                  )}

                  {(w.arrangement === 'go-and-come' || w.arrangement === 'any') && (
                    <span className="inline-flex items-center text-neutral-900 bg-neutral-100 border border-neutral-200 px-2.5 py-1 rounded-lg">
                      {w.arrangement === 'any' ? 'Any (incl. Go-and-Come)' : t.goAndComeBadge}
                    </span>
                  )}
                  {w.arrangement === 'live-in' && (
                    <span className="text-neutral-600">Live-in</span>
                  )}
                  {w.arrangement === 'live-out' && (
                    <span className="text-neutral-600">Live-out</span>
                  )}
                </div>

                <div className="text-xs text-neutral-600">
                  Languages: <span className="text-neutral-900">{w.languages}</span>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2 mt-auto">
                  <div>
                    <span className="text-[11px] text-neutral-500 block">Monthly Salary</span>
                    <span className="font-display text-lg font-bold text-neutral-950 tabular-nums">
                      {formatEgp(w.expectedSalary)}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-500 flex items-center gap-1">
                    <Lock size={12} className="text-neutral-400" />
                    <span>Phone hidden</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('chat')}
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-neutral-950 text-white text-sm font-bold hover:bg-[#FF7A00] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Hire via Admin
                  </button>
                  <div className="grid grid-cols-2 gap-2 sm:flex">
                    <button
                      type="button"
                      onClick={() =>
                        onReport({ id: w.id, name: w.name, type: 'worker' })
                      }
                      className="min-h-[48px] px-3 rounded-xl border border-neutral-300 text-neutral-800 hover:border-red-600 hover:text-red-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Flag size={15} />
                      <span>{t.reportBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onBlock({ id: w.id, name: w.name, type: 'worker' })}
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
      )}
    </main>
  );
}
