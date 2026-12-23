import { useState } from 'react';
import { AlertTriangle, ShieldCheck, Upload } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  FEMALE_JOBS,
  formatEgp,
  getJobMinimumSalary,
  MALE_JOBS,
} from '../data/constants';
import { db, handleFirestoreError, OperationType, sanitizeId } from '../firebase';
import {
  Area,
  AREAS,
  Gender,
  HouseType,
  JobArrangement,
  NATIONALITIES,
  Nationality,
  PageId,
} from '../types';

interface PostJobPageProps {
  userId: string | null;
  isVerifiedUser: boolean;
  onRequireLogin: () => void;
  onSuccess: (msg: string) => void;
  onNavigate: (page: PageId) => void;
}

export function PostJobPage({
  userId,
  isVerifiedUser,
  onRequireLogin,
  onSuccess,
  onNavigate,
}: PostJobPageProps) {
  const [employerName, setEmployerName] = useState('');
  const [title, setTitle] = useState('');
  const [genderPreference, setGenderPreference] = useState<Gender>('female');
  const [jobType, setJobType] = useState<string>(FEMALE_JOBS[1]);
  const [houseType, setHouseType] = useState<HouseType>('Flat');
  const [staffNeeded, setStaffNeeded] = useState(1);
  const [childrenCount, setChildrenCount] = useState(1);
  const [area, setArea] = useState<Area>('New Cairo');
  const [arrangement, setArrangement] = useState<JobArrangement>('live-in');
  const [legalResidencePreferred, setLegalResidencePreferred] = useState(false);
  const [nationalityPreferred, setNationalityPreferred] = useState<Nationality | ''>('');
  const [salary, setSalary] = useState(12000);
  const [wakeTime, setWakeTime] = useState('07:30');
  const [bedTime, setBedTime] = useState('21:30');
  const [contractMonths, setContractMonths] = useState<6 | 12 | 24>(12);
  const [feeding, setFeeding] = useState(true);
  const [wifi, setWifi] = useState(true);
  const [transport, setTransport] = useState(true);

  const [sleepingPhotoName, setSleepingPhotoName] = useState('');
  const [sleepingNote, setSleepingNote] = useState('Private room with bed, toiletries provided (no kitchen/floor).');
  const [sleepingChecked, setSleepingChecked] = useState(false);

  const [protectionAgreed, setProtectionAgreed] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const salaryRule = getJobMinimumSalary(houseType, legalResidencePreferred, nationalityPreferred);
  const salaryBlocked = salary < salaryRule.minimum;
  const staffBlocked = houseType === 'Villa' && staffNeeded < 2;
  const availableJobs = genderPreference === 'female' ? FEMALE_JOBS : MALE_JOBS;

  const handleHouseChange = (next: HouseType) => {
    setHouseType(next);
    if (next === 'Villa') {
      if (staffNeeded < 2) setStaffNeeded(2);
      const nextMin = getJobMinimumSalary(next, legalResidencePreferred, nationalityPreferred).minimum;
      if (salary < nextMin) setSalary(nextMin);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!userId || !isVerifiedUser) {
      onRequireLogin();
      return;
    }

    if (employerName.trim().length < 2 || title.trim().length < 3) {
      setError('Please enter your name and job title.');
      return;
    }
    if (salaryBlocked) {
      setError(
        `Blocked: Minimum salary for these selections is ${formatEgp(salaryRule.minimum)}. (${salaryRule.reasons.join(' · ')})`
      );
      return;
    }
    if (staffBlocked) {
      setError('Blocked: Villa jobs require 2–3 staff minimum.');
      return;
    }
    if (arrangement === 'live-in' && (!sleepingPhotoName || !sleepingChecked)) {
      setError('For Live-in jobs, please upload a Sleeping Space Photo and confirm bed + toiletries (no kitchen, no floor).');
      return;
    }
    if (!protectionAgreed) {
      setError('You must tick I AGREE on the Protection & Care Policy.');
      return;
    }
    if (!termsAgreed) {
      setError('You must agree to the Terms & Conditions and penalties.');
      return;
    }

    const jobId = sanitizeId(`job_${userId.slice(0, 8)}_${Date.now()}`);
    setSubmitting(true);
    try {
      await setDoc(doc(db, 'madamJobs', jobId), {
        ownerId: userId,
        title: title.trim().slice(0, 100),
        employerName: employerName.trim().slice(0, 80),
        genderPreference,
        jobType,
        houseType,
        staffNeeded: Number(staffNeeded),
        childrenCount: Number(childrenCount),
        area,
        arrangement,
        salary: Number(salary),
        wakeTime: wakeTime.slice(0, 20),
        bedTime: bedTime.slice(0, 20),
        restTime: '1 hour afternoon',
        contractMonths,
        feeding,
        wifi,
        transport,
        sleepingSpaceVerifiedNote:
          arrangement === 'live-in'
            ? `${sleepingNote.trim().slice(0, 130)} (Photo: ${sleepingPhotoName.slice(0, 40)})`
            : 'N/A (Non live-in)',
        sleepingSpaceChecked: arrangement === 'live-in' ? sleepingChecked : true,
        protectionAgreed: true,
        termsAgreed: true,
        employerRating: 5,
        employerViolated: false,
        onHold: false,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      onSuccess('Household job posted! Phone numbers stay hidden until contract is secured.');
      onNavigate('jobs');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `madamJobs/${jobId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 mb-2">
        Madam — Post a Household Job
      </h1>
      <p className="text-sm text-neutral-600 mb-6">
        Area only — never enter your street address. Fair salary floors and Protection Policy are enforced automatically.
      </p>

      <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-6 tabular-nums">
        <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600" />
        <span>
          <strong>Penalty warning:</strong> Lying about number of children or Flat vs Villa adds <strong>+2,000 EGP</strong> extra salary to the worker. Refusal = 3-month block + 2,000 EGP return fee.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 border border-neutral-200 rounded-2xl p-5 sm:p-8 bg-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Your Name / Family</label>
            <input
              type="text"
              required
              value={employerName}
              onChange={(e) => setEmployerName(e.target.value)}
              placeholder="e.g. Mrs. Dina R."
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Job Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Caring Live-in Nanny"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Worker Gender</label>
            <select
              value={genderPreference}
              onChange={(e) => {
                const g = e.target.value as Gender;
                setGenderPreference(g);
                setJobType(g === 'female' ? FEMALE_JOBS[0] : MALE_JOBS[0]);
              }}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Job Type</label>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
            >
              {availableJobs.map((j) => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">House Type</label>
            <select
              value={houseType}
              onChange={(e) => handleHouseChange(e.target.value as HouseType)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
            >
              <option value="Flat">Flat (11,000 EGP+)</option>
              <option value="Duplex">Duplex (11,000 EGP+)</option>
              <option value="Villa">Villa (15,000 EGP+, 2–3 staff)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Staff Count</label>
            <input
              type="number"
              min={1}
              max={10}
              value={staffNeeded}
              onChange={(e) => setStaffNeeded(Number(e.target.value))}
              className={`w-full min-h-[44px] px-3 rounded-xl border text-sm tabular-nums ${
                staffBlocked ? 'border-red-500 bg-red-50' : 'border-neutral-300'
              }`}
            />
            {staffBlocked && (
              <p className="text-[11px] font-semibold text-red-700 mt-1">Villa requires 2–3 staff min.</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Number of Children</label>
            <input
              type="number"
              min={0}
              max={15}
              value={childrenCount}
              onChange={(e) => setChildrenCount(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
              Area Only (NO direct address)
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value as Area)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
            >
              {AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Arrangement</label>
            <select
              value={arrangement}
              onChange={(e) => setArrangement(e.target.value as JobArrangement)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
            >
              <option value="live-in">Live-in</option>
              <option value="live-out">Live-out</option>
              <option value="go-and-come">Go-and-Come (9 AM – 5 PM)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
              Preferred Nationality (optional)
            </label>
            <select
              value={nationalityPreferred}
              onChange={(e) => {
                const nat = e.target.value as Nationality | '';
                setNationalityPreferred(nat);
                const nextMin = getJobMinimumSalary(houseType, legalResidencePreferred, nat).minimum;
                if (salary < nextMin) setSalary(nextMin);
              }}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white"
            >
              <option value="">Any Nationality</option>
              {NATIONALITIES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-neutral-800 pt-6 cursor-pointer">
            <input
              type="checkbox"
              checked={legalResidencePreferred}
              onChange={(e) => {
                const checked = e.target.checked;
                setLegalResidencePreferred(checked);
                const nextMin = getJobMinimumSalary(houseType, checked, nationalityPreferred).minimum;
                if (salary < nextMin) setSalary(nextMin);
              }}
              className="w-4 h-4 accent-green-700"
            />
            <span>Requires Legal Residence (15,000 EGP+)</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
            Monthly Salary (EGP) — Min enforced: {formatEgp(salaryRule.minimum)}
          </label>
          <input
            type="number"
            step={500}
            value={salary}
            onChange={(e) => setSalary(Number(e.target.value))}
            className={`w-full min-h-[52px] px-4 rounded-2xl border-2 text-base font-bold tabular-nums focus:outline-none ${
              salaryBlocked
                ? 'border-red-600 bg-red-50 text-red-800'
                : 'border-neutral-300 focus:border-[#FF7A00]'
            }`}
          />
          {salaryBlocked && (
            <div
              role="alert"
              className="mt-2 p-3.5 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-bold flex items-start gap-2"
            >
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>
                BLOCKED: Minimum salary is {formatEgp(salaryRule.minimum)} — Flat min 11,000 EGP, Villa min 15,000 EGP, Legal Residence min 15,000 EGP. ({salaryRule.reasons.join(' · ')})
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Wake Time</label>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Bed Time</label>
            <input
              type="time"
              value={bedTime}
              onChange={(e) => setBedTime(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Rest Time</label>
            <input
              type="text"
              readOnly
              value="1 hour afternoon"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-200 bg-neutral-100 text-xs font-semibold text-neutral-700"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Contract Months</label>
            <select
              value={contractMonths}
              onChange={(e) => setContractMonths(Number(e.target.value) as 6 | 12 | 24)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white tabular-nums"
            >
              <option value={6}>6 Months</option>
              <option value={12}>12 Months</option>
              <option value={24}>24 Months</option>
            </select>
          </div>
        </div>

        {/* YES / NO toggles */}
        <div className="grid grid-cols-3 gap-3 text-xs font-semibold">
          {[
            { label: 'Feeding', val: feeding, set: setFeeding },
            { label: 'Wi-Fi', val: wifi, set: setWifi },
            { label: 'Transport', val: transport, set: setTransport },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => item.set(!item.val)}
              className={`min-h-[44px] rounded-xl border cursor-pointer transition-colors ${
                item.val
                  ? 'bg-green-50 border-green-600 text-green-900'
                  : 'bg-neutral-50 border-neutral-300 text-neutral-600'
              }`}
            >
              {item.label}: {item.val ? 'YES' : 'NO'}
            </button>
          ))}
        </div>

        {/* Sleeping Space Photo for Live-in ONLY */}
        {arrangement === 'live-in' && (
          <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 space-y-3">
            <h2 className="text-sm font-bold text-neutral-950">
              Sleeping Space Photo Upload (Required for Live-in)
            </h2>
            <p className="text-xs text-neutral-600">
              Bed must show clearly. No kitchen. No floor. Toiletries must be provided.
            </p>
            <label className="flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl border border-dashed border-neutral-400 bg-white text-xs font-medium text-neutral-700 cursor-pointer hover:border-[#FF7A00]">
              <Upload size={16} />
              <span className="truncate">{sleepingPhotoName || 'Upload Sleeping Space Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setSleepingPhotoName(e.target.files?.[0]?.name || '')}
                className="sr-only"
              />
            </label>
            <input
              type="text"
              value={sleepingNote}
              onChange={(e) => setSleepingNote(e.target.value)}
              maxLength={130}
              className="w-full min-h-[40px] px-3 rounded-xl border border-neutral-300 bg-white text-xs"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-neutral-800 cursor-pointer">
              <input
                type="checkbox"
                checked={sleepingChecked}
                onChange={(e) => setSleepingChecked(e.target.checked)}
                className="w-4 h-4 accent-green-700"
              />
              <span>I confirm the sleeping space shows a proper bed, NOT kitchen/floor, and toiletries are provided.</span>
            </label>
          </div>
        )}

        {/* Protection & Care Policy Mandatory Agreement */}
        <label className="flex items-start gap-3 p-4 rounded-xl border border-green-300 bg-green-50 cursor-pointer">
          <input
            type="checkbox"
            checked={protectionAgreed}
            onChange={(e) => setProtectionAgreed(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-green-700"
          />
          <div className="text-xs text-green-950 leading-relaxed">
            <span className="font-bold flex items-center gap-1.5 mb-1">
              <ShieldCheck size={15} />
              I AGREE — Protection &amp; Care Policy
            </span>
            I agree to protect the worker from harm and police, NOT threaten with police, provide food 3x daily, medications, toiletries, 1 hour afternoon resting time, and 1 day off per week.
          </div>
        </label>

        <label className="flex items-start gap-2.5 text-xs text-neutral-700 cursor-pointer">
          <input
            type="checkbox"
            checked={termsAgreed}
            onChange={(e) => setTermsAgreed(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#FF7A00]"
          />
          <span>
            I agree to Terms &amp; Conditions, 500 EGP app fee after job secured, and transport policy (Vacation return, Outside Cairo, and Go-and-Come paid by Madam).
          </span>
        </label>

        {error && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || salaryBlocked || staffBlocked}
          className={`w-full min-h-[56px] rounded-2xl font-bold text-base transition-colors cursor-pointer ${
            salaryBlocked || staffBlocked
              ? 'bg-red-600 text-white opacity-90 cursor-not-allowed'
              : 'bg-[#FF7A00] text-white hover:bg-[#E06B00] active:scale-[0.98] disabled:opacity-50'
          }`}
        >
          {salaryBlocked
            ? `Blocked: Raise Salary to ${formatEgp(salaryRule.minimum)}+`
            : staffBlocked
            ? 'Blocked: Villa Requires 2–3 Staff'
            : submitting
            ? 'Posting Job...'
            : userId
            ? 'Post Household Job'
            : 'Sign In & Post Job'}
        </button>
      </form>
    </main>
  );
}
