import {
  ArrowRight,
  Briefcase,
  Building2,
  Lock,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import {
  formatEgp,
  HERO_IMAGE,
} from '../data/constants';
import { TranslationStrings } from '../data/i18n';
import { PageId, WorkerProfile } from '../types';

interface HomePageProps {
  t: TranslationStrings;
  onNavigate: (page: PageId) => void;
  featuredWorkers: WorkerProfile[];
}

export function HomePage({ t, onNavigate, featuredWorkers }: HomePageProps) {
  return (
    <main>
      {/* Hero Section */}
      <section className="relative bg-neutral-950 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-balance mb-4">
              {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-2xl mb-8">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <button
                type="button"
                onClick={() => onNavigate('post-job')}
                className="min-h-[56px] px-6 py-3.5 rounded-2xl bg-[#FF7A00] text-white font-bold text-base hover:bg-[#E06B00] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.ctaMadam}</span>
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('create-worker')}
                className="min-h-[56px] px-6 py-3.5 rounded-2xl bg-white text-neutral-950 font-bold text-base hover:bg-neutral-100 active:scale-[0.98] transition-all inline-flex items-center justify-center cursor-pointer"
              >
                {t.ctaWorker}
              </button>
            </div>

            {/* 3 Salary Badges requested */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold tabular-nums">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white border border-white/15">
                {t.badgeFlat}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white border border-white/15">
                {t.badgeVilla}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-700/25 text-green-300 border border-green-500/40">
                <ShieldCheck size={15} />
                <span>{t.badgeLegal}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden bg-neutral-900">
            <img
              src={HERO_IMAGE}
              alt="Sunlit contemporary apartment living room in New Cairo Egypt"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5">
              <p className="text-xs text-neutral-200 flex items-center gap-1.5">
                <Lock size={14} className="text-green-400" />
                <span>100% Privacy · Area only · Phone hidden until contract</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile-First Quick Action Buttons */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 bg-white border-b border-neutral-200">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('workers')}
            className="min-h-[68px] p-4 rounded-2xl bg-neutral-950 text-white font-bold text-sm flex items-center justify-center gap-2.5 hover:bg-[#FF7A00] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Users size={20} />
            <span>{t.navWorkers}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="min-h-[68px] p-4 rounded-2xl bg-[#FF7A00] text-white font-bold text-sm flex items-center justify-center gap-2.5 hover:bg-[#E06B00] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Briefcase size={20} />
            <span>{t.navJobs}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('company-jobs')}
            className="min-h-[68px] p-4 rounded-2xl border-2 border-neutral-950 bg-white text-neutral-950 font-bold text-sm flex items-center justify-center gap-2.5 hover:bg-neutral-100 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Building2 size={20} />
            <span>{t.navCompanyJobs}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="min-h-[68px] p-4 rounded-2xl bg-green-600 text-white font-bold text-sm flex items-center justify-center gap-2.5 hover:bg-green-700 active:scale-[0.98] transition-all cursor-pointer"
          >
            <MessageCircle size={20} />
            <span>{t.liveChatBtn}</span>
          </button>
        </div>
      </section>

      {/* Minimum Salary & Standards Strip */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 tabular-nums">
          <div>
            <p className="text-xs text-neutral-500 mb-1">Flat / Duplex Minimum</p>
            <p className="font-display text-2xl font-bold text-neutral-950">11,000 EGP</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Villa (2–3 Staff Req.)</p>
            <p className="font-display text-2xl font-bold text-neutral-950">15,000 EGP+</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Togo / S. Leone / Kenya</p>
            <p className="font-display text-2xl font-bold text-neutral-950">13,000 EGP+</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Philippines Minimum</p>
            <p className="font-display text-2xl font-bold text-[#FF7A00]">20,000 EGP+</p>
          </div>
        </div>
      </section>

      {/* Featured Verified Workers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950">
              Verified Workers in Egypt
            </h2>
            <p className="text-sm text-neutral-600 mt-1">
              Passports are reviewed privately by Admin only. Madams see the green Verified badge.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('workers')}
            className="text-sm font-semibold text-[#FF7A00] hover:text-[#E06B00] inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>Browse all workers</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredWorkers.slice(0, 4).map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => onNavigate('workers')}
              className="text-start border border-neutral-200 rounded-2xl overflow-hidden bg-white hover:border-[#FF7A00] transition-colors cursor-pointer flex flex-col"
            >
              <div className="aspect-square bg-neutral-100 relative overflow-hidden">
                {w.photoUrl ? (
                  <img
                    src={w.photoUrl}
                    alt={`${w.name} — ${w.jobType}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-100 text-neutral-700 font-display text-3xl font-bold">
                    {w.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-neutral-950 truncate">{w.name}</h3>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 tabular-nums shrink-0">
                    <Star size={13} className="fill-[#FF7A00] text-[#FF7A00]" />
                    {w.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 mb-2">
                  {w.nationality} · {w.area}
                </p>
                <p className="text-sm font-medium text-neutral-900 mb-3">{w.jobType}</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-neutral-100">
                  <span className="text-sm font-bold text-neutral-950 tabular-nums">
                    {formatEgp(w.expectedSalary)}
                  </span>
                  {w.legalResidence ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-700">
                      <ShieldCheck size={13} />
                      {t.premiumVerified}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-700">
                      <ShieldCheck size={13} />
                      {t.verifiedBadge}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Core Business Rules & Protection Policy Summary */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-neutral-200 pt-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-neutral-950 mb-4 flex items-center gap-2">
              <ShieldAlert size={22} className="text-[#FF7A00]" />
              <span>{t.businessRulesTitle}</span>
            </h2>
            <dl className="space-y-4 text-sm text-neutral-700 tabular-nums">
              <div className="pb-3 border-b border-neutral-100">
                <dt className="font-semibold text-neutral-950">App Service Fee — 500 EGP</dt>
                <dd className="mt-0.5 text-neutral-600">
                  Payable after job is secured. If worker does not pay, Madam pays before work starts. If both do not pay, both profiles go ON HOLD with a red warning bar.
                </dd>
              </div>
              <div className="pb-3 border-b border-neutral-100">
                <dt className="font-semibold text-neutral-950">False Info Penalty — +2,000 EGP</dt>
                <dd className="mt-0.5 text-neutral-600">
                  If a Madam lies about number of children or Flat vs Villa, she adds 2,000 EGP to salary. Refusal results in a 3-month block plus 2,000 EGP return fee.
                </dd>
              </div>
              <div className="pb-3 border-b border-neutral-100">
                <dt className="font-semibold text-neutral-950">Fake Documents / Photos</dt>
                <dd className="mt-0.5 text-neutral-600">
                  Fake Passport: 2,000 EGP fine + 6 months block. Fake Picture: 2,000 EGP fine + 3 months block.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-neutral-950">Vacation &amp; Transport</dt>
                <dd className="mt-0.5 text-neutral-600">
                  Worker gives 5–7 days notice. Vacation going: Worker pays. Vacation return, Outside Cairo, and Go-and-Come daily transport: Madam pays.
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-neutral-950 mb-3">
                {t.protectionTitle}
              </h2>
              <p className="text-sm text-neutral-600 mb-5">
                Every Madam must agree to protect workers before posting any job:
              </p>
              <ul className="space-y-2.5 text-sm text-neutral-800">
                <li>Protect worker from harm and police harassment</li>
                <li>Never threaten any worker with police</li>
                <li>Provide clean food 3 times daily, medications, and toiletries</li>
                <li>Guarantee 1 hour afternoon rest time &amp; 1 full day off per week</li>
                <li>For Live-in roles: proper bed space (never kitchen or floor)</li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('company-jobs')}
                className="min-h-[44px] px-4 rounded-xl bg-neutral-950 text-white text-sm font-semibold hover:bg-neutral-800 cursor-pointer"
              >
                Company &amp; Telecom Jobs
              </button>
              <button
                type="button"
                onClick={() => onNavigate('verified-jobs')}
                className="min-h-[44px] px-4 rounded-xl border border-neutral-300 bg-white text-neutral-900 text-sm font-semibold hover:border-green-700 hover:text-green-800 cursor-pointer"
              >
                Verified Jobs Board
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
