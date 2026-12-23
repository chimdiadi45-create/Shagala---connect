import { useState } from 'react';
import { AlertTriangle, Lock, ShieldCheck, Upload } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  FEMALE_JOBS,
  formatEgp,
  getWorkerMinimumSalary,
  MALE_JOBS,
} from '../data/constants';
import { db, handleFirestoreError, OperationType, sanitizeId } from '../firebase';
import {
  Area,
  AREAS,
  Arrangement,
  Gender,
  NATIONALITIES,
  Nationality,
  PageId,
} from '../types';

interface CreateWorkerPageProps {
  userId: string | null;
  isVerifiedUser: boolean;
  onRequireLogin: () => void;
  onSuccess: (msg: string) => void;
  onNavigate: (page: PageId) => void;
}

export function CreateWorkerPage({
  userId,
  isVerifiedUser,
  onRequireLogin,
  onSuccess,
  onNavigate,
}: CreateWorkerPageProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState(28);
  const [gender, setGender] = useState<Gender>('female');
  const [nationality, setNationality] = useState<Nationality>('Nigeria');
  const [area, setArea] = useState<Area>('New Cairo');
  const [jobType, setJobType] = useState<string>(FEMALE_JOBS[0]);
  const [arrangement, setArrangement] = useState<Arrangement>('any');
  const [expectedSalary, setExpectedSalary] = useState(11000);
  const [experienceYears, setExperienceYears] = useState(2);
  const [languages, setLanguages] = useState('English');
  const [legalResidence, setLegalResidence] = useState(false);

  // Private fields (stored strictly in /workers/{id}/private/verification)
  const [workerPhone, setWorkerPhone] = useState('');
  const [thirdPartyName, setThirdPartyName] = useState('');
  const [thirdPartyRelationship, setThirdPartyRelationship] = useState('');
  const [thirdPartyPhone, setThirdPartyPhone] = useState('');
  const [passportFileName, setPassportFileName] = useState('');
  const [photoPreviewName, setPhotoPreviewName] = useState('');

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const salaryRule = getWorkerMinimumSalary(nationality, legalResidence);
  const belowMin = expectedSalary < salaryRule.minimum;
  const availableJobs = gender === 'female' ? FEMALE_JOBS : MALE_JOBS;

  const handleGenderSwitch = (g: Gender) => {
    setGender(g);
    setJobType(g === 'female' ? FEMALE_JOBS[0] : MALE_JOBS[0]);
  };

  const handleLegalToggle = (checked: boolean) => {
    setLegalResidence(checked);
    const nextMin = getWorkerMinimumSalary(nationality, checked).minimum;
    if (expectedSalary < nextMin) {
      setExpectedSalary(nextMin);
    }
  };

  const handleNationalityChange = (nat: Nationality) => {
    setNationality(nat);
    const nextMin = getWorkerMinimumSalary(nat, legalResidence).minimum;
    if (expectedSalary < nextMin) {
      setExpectedSalary(nextMin);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!userId || !isVerifiedUser) {
      onRequireLogin();
      return;
    }

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (belowMin) {
      setError(
        `Blocked: Minimum salary for ${nationality}${legalResidence ? ' with Legal Residence' : ''} is ${formatEgp(salaryRule.minimum)}.`
      );
      return;
    }
    if (workerPhone.trim().length < 6) {
      setError('Please enter your private phone number (hidden from public).');
      return;
    }
    if (thirdPartyName.trim().length < 2 || thirdPartyRelationship.trim().length < 2 || thirdPartyPhone.trim().length < 6) {
      setError('Third-party emergency contact (Name, Relationship, Phone) is mandatory for your safety.');
      return;
    }
    if (!termsAccepted) {
      setError('You must agree to the Terms & Conditions and penalties policy.');
      return;
    }

    const workerId = sanitizeId(`wrk_${userId.slice(0, 8)}_${Date.now()}`);
    setSubmitting(true);
    try {
      await setDoc(doc(db, 'workers', workerId), {
        ownerId: userId,
        name: name.trim().slice(0, 80),
        age: Number(age),
        gender,
        nationality,
        area,
        jobType,
        arrangement,
        expectedSalary: Number(expectedSalary),
        experienceYears: Number(experienceYears),
        languages: languages.trim().slice(0, 160),
        legalResidence,
        hasPassportSubmitted: Boolean(passportFileName),
        verified: false,
        onHold: false,
        rating: 5,
        reviewCount: 0,
        photoUrl: '',
        termsAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'workers', workerId, 'private', 'verification'), {
        ownerId: userId,
        workerPhone: workerPhone.trim().slice(0, 30),
        thirdPartyName: thirdPartyName.trim().slice(0, 80),
        thirdPartyRelationship: thirdPartyRelationship.trim().slice(0, 50),
        thirdPartyPhone: thirdPartyPhone.trim().slice(0, 30),
        passportFileName: (passportFileName || 'pending_upload').slice(0, 160),
        passportNote: photoPreviewName ? `Photo: ${photoPreviewName}` : 'Submitted via web form',
        passportStatus: 'pending',
        updatedAt: serverTimestamp(),
      });

      onSuccess('Worker profile created! Your passport & phone are visible to Admin only.');
      onNavigate('workers');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `workers/${workerId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 mb-2">
        Create Free Worker Profile
      </h1>
      <p className="text-sm text-neutral-600 mb-6">
        Your phone number, third-party contact, and passport stay 100% private — only Admin reviews them. Madams see the green Verified badge only.
      </p>

      <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 mb-6 tabular-nums">
        <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600" />
        <div>
          <strong>Anti-fraud notice:</strong> Fake Passport = 2,000 EGP fine + 6 months block. Fake Picture = 2,000 EGP fine + 3 months block. App fee is 500 EGP after job secured.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 border border-neutral-200 rounded-2xl p-5 sm:p-8 bg-white">
        {/* Gender Tabs */}
        <div>
          <span className="block text-xs font-semibold text-neutral-800 mb-2">Gender</span>
          <div className="grid grid-cols-2 gap-2">
            {(['female', 'male'] as Gender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleGenderSwitch(g)}
                className={`min-h-[44px] rounded-xl text-sm font-semibold border cursor-pointer capitalize ${
                  gender === g
                    ? 'bg-neutral-950 text-white border-neutral-950'
                    : 'bg-white text-neutral-700 border-neutral-300'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="e.g. Grace Mensah"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm focus:ring-2 focus:ring-[#FF7A00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Age (18+)</label>
            <input
              type="number"
              min={18}
              max={70}
              required
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm tabular-nums focus:ring-2 focus:ring-[#FF7A00] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Nationality</label>
            <select
              value={nationality}
              onChange={(e) => handleNationalityChange(e.target.value as Nationality)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white focus:ring-2 focus:ring-[#FF7A00] focus:outline-none"
            >
              {NATIONALITIES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
              Area Only (No direct address)
            </label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value as Area)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white focus:ring-2 focus:ring-[#FF7A00] focus:outline-none"
            >
              {AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Job Type</label>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white focus:ring-2 focus:ring-[#FF7A00] focus:outline-none"
            >
              {availableJobs.map((j) => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Work Preference</label>
            <select
              value={arrangement}
              onChange={(e) => setArrangement(e.target.value as Arrangement)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm bg-white focus:ring-2 focus:ring-[#FF7A00] focus:outline-none"
            >
              <option value="any">Any (Live-in / Go-and-Come)</option>
              <option value="go-and-come">Go-and-Come only (9 AM – 5 PM)</option>
              <option value="live-in">Live-in only</option>
              <option value="live-out">Live-out</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Years of Experience</label>
            <input
              type="number"
              min={0}
              max={40}
              value={experienceYears}
              onChange={(e) => setExperienceYears(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">Languages</label>
            <input
              type="text"
              value={languages}
              onChange={(e) => setLanguages(e.target.value)}
              maxLength={160}
              placeholder="English, French, Basic Arabic..."
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
        </div>

        {/* Legal Residence Checkbox */}
        <label className="flex items-start gap-3 p-4 rounded-xl border border-green-200 bg-green-50 cursor-pointer">
          <input
            type="checkbox"
            checked={legalResidence}
            onChange={(e) => handleLegalToggle(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-green-700"
          />
          <div className="text-sm">
            <span className="font-semibold text-green-900 flex items-center gap-1.5">
              <ShieldCheck size={16} />
              I have Legal Residence in Egypt (Premium Verified badge)
            </span>
            <p className="text-xs text-green-800 mt-0.5 tabular-nums">
              When checked, your minimum salary starts from 15,000 EGP for any job type (Philippines 20,000 EGP+).
            </p>
          </div>
        </label>

        {/* Salary Rule Enforcement */}
        <div>
          <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
            Expected Monthly Salary (EGP) — Min enforced: {formatEgp(salaryRule.minimum)}
          </label>
          <input
            type="number"
            min={1000}
            step={500}
            value={expectedSalary}
            onChange={(e) => setExpectedSalary(Number(e.target.value))}
            className={`w-full min-h-[52px] px-4 rounded-2xl border-2 text-base font-bold tabular-nums focus:outline-none ${
              belowMin
                ? 'border-red-600 bg-red-50 text-red-800'
                : 'border-neutral-300 focus:border-[#FF7A00]'
            }`}
          />
          {belowMin && (
            <div
              role="alert"
              className="mt-2 p-3.5 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-bold flex items-start gap-2"
            >
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>
                BLOCKED: Minimum allowed salary is {formatEgp(salaryRule.minimum)} ({salaryRule.reasons.join(' · ')}).
              </span>
            </div>
          )}
        </div>

        {/* Profile Photo & Passport */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl border border-dashed border-neutral-400 bg-neutral-50 text-xs font-medium text-neutral-700 cursor-pointer hover:border-[#FF7A00]">
            <Upload size={15} />
            <span className="truncate">{photoPreviewName || 'Upload Profile Photo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoPreviewName(e.target.files?.[0]?.name || '')}
              className="sr-only"
            />
          </label>
          <label className="flex items-center justify-center gap-2 min-h-[48px] px-3 rounded-xl border border-dashed border-green-600 bg-green-50 text-xs font-semibold text-green-800 cursor-pointer">
            <Lock size={15} />
            <span className="truncate">{passportFileName || 'Upload Passport (Admin ONLY)'}</span>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setPassportFileName(e.target.files?.[0]?.name || '')}
              className="sr-only"
            />
          </label>
        </div>

        {/* Private Safety / Third-Party Contact */}
        <div className="pt-4 border-t border-neutral-200 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-neutral-950 flex items-center gap-1.5">
              <Lock size={15} className="text-green-700" />
              Private Contact &amp; Safety Third-Party Person
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Hidden from public and Madams. Person who knows where you are going for safety.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="tel"
              required
              value={workerPhone}
              onChange={(e) => setWorkerPhone(e.target.value)}
              placeholder="Your Phone / WhatsApp (+20...)"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
            <input
              type="text"
              required
              value={thirdPartyName}
              onChange={(e) => setThirdPartyName(e.target.value)}
              placeholder="Third Party Full Name"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
            <input
              type="text"
              required
              value={thirdPartyRelationship}
              onChange={(e) => setThirdPartyRelationship(e.target.value)}
              placeholder="Relationship (e.g. Sister, Uncle)"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
            <input
              type="tel"
              required
              value={thirdPartyPhone}
              onChange={(e) => setThirdPartyPhone(e.target.value)}
              placeholder="Third Party Phone (+20...)"
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
            />
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-neutral-700 cursor-pointer">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#FF7A00]"
          />
          <span>
            I agree to Shagala Connect Terms &amp; Conditions, 500 EGP app fee after securing job, 5–7 days vacation notice, and confirm my photo and passport are real.
          </span>
        </label>

        {error && (
          <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || belowMin}
          className={`w-full min-h-[56px] rounded-2xl font-bold text-base transition-colors cursor-pointer ${
            belowMin
              ? 'bg-red-600 text-white opacity-90 cursor-not-allowed'
              : 'bg-[#FF7A00] text-white hover:bg-[#E06B00] active:scale-[0.98] disabled:opacity-50'
          }`}
        >
          {belowMin
            ? `Blocked: Raise Salary to ${formatEgp(salaryRule.minimum)}+`
            : submitting
            ? 'Creating Profile...'
            : userId
            ? 'Submit Free Worker Profile'
            : 'Sign In & Create Profile'}
        </button>
      </form>
    </main>
  );
}
