import { useMemo, useState } from 'react';
import { AlertTriangle, Building2, CheckCircle2, Flag, Plus, ShieldCheck, X } from 'lucide-react';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { COMPANY_BANNER_IMAGE, formatEgp } from '../data/constants';
import { db, handleFirestoreError, OperationType, sanitizeId } from '../firebase';
import { AREAS, CompanyCategory, CompanyJob, NATIONALITIES, ReportTarget } from '../types';

interface CompanyJobsPageProps {
  jobs: CompanyJob[];
  userId: string | null;
  isVerifiedUser: boolean;
  onRequireLogin: () => void;
  onReport: (target: ReportTarget) => void;
  onSuccess: (msg: string) => void;
}

export function CompanyJobsPage({
  jobs,
  userId,
  isVerifiedUser,
  onRequireLogin,
  onReport,
  onSuccess,
}: CompanyJobsPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | CompanyCategory>('all');
  const [showPostForm, setShowPostForm] = useState(false);
  const [applyTarget, setApplyTarget] = useState<CompanyJob | null>(null);

  // Post form state
  const [companyName, setCompanyName] = useState('');
  const [category, setCategory] = useState<CompanyCategory>('telecom');
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<string>(AREAS[3]);
  const [salary, setSalary] = useState(13000);
  const [jobType, setJobType] = useState('Full-Time');
  const [description, setDescription] = useState('');
  const [applyEmail, setApplyEmail] = useState('');
  const [applyWhatsapp, setApplyWhatsapp] = useState('');
  const [noUpfrontAgreed, setNoUpfrontAgreed] = useState(false);
  const [postError, setPostError] = useState('');
  const [posting, setPosting] = useState(false);

  // Apply form state
  const [appName, setAppName] = useState('');
  const [appPhone, setAppPhone] = useState('');
  const [appNat, setAppNat] = useState<string>(NATIONALITIES[0]);
  const [appNote, setAppNote] = useState('');
  const [applying, setApplying] = useState(false);

  const filtered = useMemo(() => {
    return jobs.filter((j) => categoryFilter === 'all' || j.category === categoryFilter);
  }, [jobs, categoryFilter]);

  const handlePostCompanyJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError('');
    if (!userId || !isVerifiedUser) {
      onRequireLogin();
      return;
    }
    if (!noUpfrontAgreed) {
      setPostError('You must confirm NO upfront payment is requested from applicants.');
      return;
    }
    if (description.trim().length < 10) {
      setPostError('Please provide a clear job description (at least 10 characters).');
      return;
    }
    const jobId = sanitizeId(`cmp_${userId.slice(0, 8)}_${Date.now()}`);
    setPosting(true);
    try {
      await setDoc(doc(db, 'companyJobs', jobId), {
        ownerId: userId,
        companyName: companyName.trim().slice(0, 80),
        category,
        title: title.trim().slice(0, 100),
        area: area.trim().slice(0, 60),
        salary: Number(salary),
        jobType: jobType.trim().slice(0, 60),
        description: description.trim().slice(0, 600),
        applyEmail: applyEmail.trim().slice(0, 120),
        applyWhatsapp: applyWhatsapp.trim().slice(0, 30),
        verified: false,
        noUpfrontAgreed: true,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowPostForm(false);
      setCompanyName('');
      setTitle('');
      setDescription('');
      onSuccess('Company job posted! Admin reviews new listings for the Verified badge.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `companyJobs/${jobId}`);
    } finally {
      setPosting(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyTarget) return;
    if (!userId || !isVerifiedUser) {
      onRequireLogin();
      return;
    }
    setApplying(true);
    try {
      if (applyTarget.isCatalog) {
        onSuccess(`Application recorded for ${applyTarget.companyName}. You can also email ${applyTarget.applyEmail}.`);
      } else {
        await addDoc(collection(db, 'companyJobs', applyTarget.id, 'applications'), {
          applicantId: userId,
          applicantName: appName.trim().slice(0, 80),
          applicantPhone: appPhone.trim().slice(0, 30),
          nationality: appNat.slice(0, 50),
          note: appNote.trim().slice(0, 400),
          createdAt: serverTimestamp(),
        });
        onSuccess(`Application submitted to ${applyTarget.companyName}!`);
      }
      setApplyTarget(null);
      setAppName('');
      setAppPhone('');
      setAppNote('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `companyJobs/${applyTarget.id}/applications`);
    } finally {
      setApplying(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-neutral-950 mb-2">
            Company Jobs in Egypt
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 mb-4 max-w-2xl">
            Roles across Telecom (Vodafone, Orange, Etisalat, WE), Restaurants, Hotels, and Offices. Companies can post jobs directly; seekers apply safely with zero upfront fees.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowPostForm(!showPostForm)}
              className="min-h-[44px] px-5 rounded-xl bg-[#FF7A00] text-white text-sm font-semibold hover:bg-[#E06B00] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={16} />
              <span>{showPostForm ? 'Hide Post Form' : 'Company — Post a Job'}</span>
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 h-48 lg:h-auto rounded-2xl overflow-hidden bg-neutral-100">
          <img
            src={COMPANY_BANNER_IMAGE}
            alt="Modern corporate office and hospitality space in New Cairo"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Anti-Scam Red Notice */}
      <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-semibold mb-6">
        <AlertTriangle size={18} className="shrink-0 mt-0.5" />
        <span>
          NO Upfront Payment — If any company asks for money before starting work, report immediately (Na scam).
        </span>
      </div>

      {/* Post Company Job Form */}
      {showPostForm && (
        <form
          onSubmit={handlePostCompanyJob}
          className="border border-neutral-200 rounded-2xl p-5 sm:p-6 bg-neutral-50 mb-8 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-neutral-950">Post a Company Role</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company Name (e.g. Vodafone Partner)"
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CompanyCategory)}
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
            >
              <option value="telecom">Telecom (Vodafone / Orange / Etisalat / WE)</option>
              <option value="restaurant">Restaurant</option>
              <option value="hotel">Hotel</option>
              <option value="office">Office</option>
            </select>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Job Title"
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
            />
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
            >
              {AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <input
              type="number"
              required
              min={0}
              value={salary}
              onChange={(e) => setSalary(Number(e.target.value))}
              placeholder="Monthly Salary EGP"
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm tabular-nums"
            />
            <input
              type="text"
              required
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              placeholder="Schedule (e.g. Full-Time)"
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
            />
            <input
              type="email"
              value={applyEmail}
              onChange={(e) => setApplyEmail(e.target.value)}
              placeholder="HR Email"
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
            />
            <input
              type="tel"
              value={applyWhatsapp}
              onChange={(e) => setApplyWhatsapp(e.target.value)}
              placeholder="WhatsApp (+20...)"
              className="min-h-[44px] px-3 rounded-xl border border-neutral-300 bg-white text-sm"
            />
          </div>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe role responsibilities and requirements..."
            className="w-full p-3 rounded-xl border border-neutral-300 bg-white text-sm"
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-neutral-800 cursor-pointer">
            <input
              type="checkbox"
              checked={noUpfrontAgreed}
              onChange={(e) => setNoUpfrontAgreed(e.target.checked)}
              className="w-4 h-4 accent-[#FF7A00]"
            />
            <span>We confirm NO upfront payment or registration fee is charged to job seekers.</span>
          </label>
          {postError && <p className="text-xs font-semibold text-red-700">{postError}</p>}
          <button
            type="submit"
            disabled={posting}
            className="min-h-[44px] px-6 rounded-xl bg-neutral-950 text-white text-sm font-semibold hover:bg-[#FF7A00] cursor-pointer disabled:opacity-50"
          >
            {posting ? 'Posting...' : 'Publish Company Job'}
          </button>
        </form>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(
          [
            { id: 'all', label: 'All Companies' },
            { id: 'telecom', label: 'Telecom (Vodafone · Orange · Etisalat · WE)' },
            { id: 'restaurant', label: 'Restaurants' },
            { id: 'hotel', label: 'Hotels' },
            { id: 'office', label: 'Offices' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategoryFilter(tab.id)}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              categoryFilter === tab.id
                ? 'bg-neutral-950 text-white border-neutral-950'
                : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Company Job Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((job) => (
          <article key={job.id} className="border border-neutral-200 rounded-2xl p-5 bg-white flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-neutral-500 capitalize inline-flex items-center gap-1">
                <Building2 size={14} />
                {job.category} · {job.area}
              </span>
              {job.verified && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-green-800 bg-green-50 border border-green-200 px-2 py-0.5 rounded-lg shrink-0">
                  <ShieldCheck size={12} />
                  Verified
                </span>
              )}
            </div>
            <h2 className="font-display text-lg font-bold text-neutral-950 mb-1">{job.title}</h2>
            <p className="text-xs font-semibold text-[#FF7A00] mb-2">{job.companyName}</p>
            <p className="text-sm text-neutral-600 mb-4 flex-1 leading-relaxed">{job.description}</p>

            <div className="pt-3 border-t border-neutral-100 flex items-center justify-between mb-3">
              <span className="font-display text-lg font-bold text-neutral-950 tabular-nums">
                {formatEgp(job.salary)}
              </span>
              <span className="text-xs text-neutral-500">{job.jobType}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setApplyTarget(job)}
                className="flex-1 min-h-[42px] rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-[#FF7A00] transition-colors cursor-pointer"
              >
                Apply Now
              </button>
              <button
                type="button"
                onClick={() => onReport({ id: job.id, name: job.companyName, type: 'company' })}
                title="Report scam / upfront fee"
                className="min-h-[42px] min-w-[42px] rounded-xl border border-neutral-200 text-neutral-700 hover:border-red-500 hover:text-red-600 inline-flex items-center justify-center cursor-pointer"
              >
                <Flag size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Apply Modal */}
      {applyTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-neutral-950">
                  Apply: {applyTarget.title}
                </h2>
                <p className="text-xs text-neutral-600">{applyTarget.companyName}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyTarget(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-neutral-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleApply} className="space-y-3">
              <input
                type="text"
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
              />
              <input
                type="tel"
                required
                value={appPhone}
                onChange={(e) => setAppPhone(e.target.value)}
                placeholder="Phone / WhatsApp (+20...)"
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
              />
              <select
                value={appNat}
                onChange={(e) => setAppNat(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
              >
                {NATIONALITIES.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <textarea
                rows={3}
                value={appNote}
                onChange={(e) => setAppNote(e.target.value)}
                placeholder="Languages spoken & relevant experience..."
                className="w-full p-3 rounded-xl border border-neutral-300 text-sm"
              />
              <p className="text-[11px] text-green-800 flex items-center gap-1">
                <CheckCircle2 size={13} />
                <span>Never pay upfront fees to any recruiter or employer.</span>
              </p>
              <button
                type="submit"
                disabled={applying}
                className="w-full min-h-[46px] rounded-xl bg-[#FF7A00] text-white font-semibold text-sm hover:bg-[#E06B00] cursor-pointer disabled:opacity-50"
              >
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
