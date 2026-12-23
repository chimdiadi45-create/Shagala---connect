import { useEffect, useState } from 'react';
import { Eye, ShieldCheck } from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { formatEgp } from '../data/constants';
import { db, handleFirestoreError, OperationType, sanitizeId } from '../firebase';
import { ViolationReport, WorkerProfile, WorkerVerification } from '../types';

interface AdminPageProps {
  userId: string;
  isAdmin: boolean;
  onSuccess: (msg: string) => void;
}

export function AdminPage({ userId, isAdmin, onSuccess }: AdminPageProps) {
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [reports, setReports] = useState<ViolationReport[]>([]);
  const [selectedPassport, setSelectedPassport] = useState<{
    name: string;
    data: WorkerVerification;
  } | null>(null);

  // Add Verified Job state
  const [vjTitle, setVjTitle] = useState('');
  const [vjSource, setVjSource] = useState('');
  const [vjArea, setVjArea] = useState('New Cairo');
  const [vjSalary, setVjSalary] = useState('15,000 – 18,000 EGP');
  const [vjEmail, setVjEmail] = useState('');
  const [vjWa, setVjWa] = useState('');
  const [vjSummary, setVjSummary] = useState('');

  const loadAdminData = async () => {
    try {
      const [wSnap, rSnap] = await Promise.all([
        getDocs(query(collection(db, 'workers'), limit(50))),
        getDocs(query(collection(db, 'reports'), limit(50))),
      ]);
      setWorkers(
        wSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<WorkerProfile, 'id'>),
        }))
      );
      setReports(
        rSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ViolationReport, 'id'>),
        }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'workers|reports');
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center text-neutral-700">
        Admin access required.
      </main>
    );
  }

  const inspectPassport = async (w: WorkerProfile) => {
    try {
      const snap = await getDoc(doc(db, 'workers', w.id, 'private', 'verification'));
      if (snap.exists()) {
        setSelectedPassport({ name: w.name, data: snap.data() as WorkerVerification });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `workers/${w.id}/private/verification`);
    }
  };

  const toggleVerifyWorker = async (w: WorkerProfile) => {
    try {
      await updateDoc(doc(db, 'workers', w.id), {
        verified: !w.verified,
        updatedAt: serverTimestamp(),
      });
      onSuccess(`${w.name} verification updated.`);
      loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `workers/${w.id}`);
    }
  };

  const toggleHoldWorker = async (w: WorkerProfile) => {
    try {
      await updateDoc(doc(db, 'workers', w.id), {
        onHold: !w.onHold,
        updatedAt: serverTimestamp(),
      });
      onSuccess(`${w.name} ON HOLD status updated.`);
      loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `workers/${w.id}`);
    }
  };

  const resolveReport = async (r: ViolationReport, status: 'confirmed' | 'dismissed') => {
    try {
      await updateDoc(doc(db, 'reports', r.id), {
        status,
        adminNote:
          status === 'confirmed'
            ? 'Violation confirmed by Admin.'
            : 'Dismissed after reviewing proof.',
        updatedAt: serverTimestamp(),
      });
      onSuccess(`Report marked as ${status}.`);
      loadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reports/${r.id}`);
    }
  };

  const handleAddVerifiedJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = sanitizeId(`vj_${Date.now()}`);
    try {
      await setDoc(doc(db, 'verifiedJobs', id), {
        ownerId: userId,
        title: vjTitle.trim().slice(0, 100),
        source: vjSource.trim().slice(0, 100),
        area: vjArea.trim().slice(0, 60),
        salaryRange: vjSalary.trim().slice(0, 60),
        applyEmail: vjEmail.trim().slice(0, 120),
        applyWhatsapp: vjWa.trim().slice(0, 30),
        summary: vjSummary.trim().slice(0, 400),
        verified: true,
        createdAt: serverTimestamp(),
      });
      setVjTitle('');
      setVjSource('');
      setVjSummary('');
      onSuccess('Verified job published to board!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `verifiedJobs/${id}`);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold text-neutral-950">Admin Review Panel</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Verify worker passports privately, resolve violation reports, toggle ON HOLD fee status, and publish Verified Jobs.
        </p>
      </div>

      {/* Private Passport Modal */}
      {selectedPassport && (
        <div className="border border-green-300 bg-green-50 rounded-2xl p-5 space-y-1 text-xs">
          <div className="flex justify-between items-center mb-2">
            <strong className="text-sm text-green-950">Private Verification — {selectedPassport.name}</strong>
            <button type="button" onClick={() => setSelectedPassport(null)} className="underline cursor-pointer">
              Close
            </button>
          </div>
          <p><strong>Worker Phone:</strong> {selectedPassport.data.workerPhone}</p>
          <p><strong>Third-Party Contact:</strong> {selectedPassport.data.thirdPartyName} ({selectedPassport.data.thirdPartyRelationship}) — {selectedPassport.data.thirdPartyPhone}</p>
          <p><strong>Passport File:</strong> {selectedPassport.data.passportFileName}</p>
          <p><strong>Status:</strong> {selectedPassport.data.passportStatus}</p>
        </div>
      )}

      {/* Workers Queue */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-neutral-950">
          Submitted Worker Profiles ({workers.length})
        </h2>
        {workers.length === 0 ? (
          <p className="text-sm text-neutral-500">No live Firestore worker profiles submitted yet.</p>
        ) : (
          <div className="space-y-2">
            {workers.map((w) => (
              <div key={w.id} className="border border-neutral-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 bg-white text-sm">
                <div>
                  <p className="font-bold text-neutral-950">
                    {w.name} · {w.nationality} · {w.area}
                  </p>
                  <p className="text-xs text-neutral-600 tabular-nums">
                    {w.jobType} · {formatEgp(w.expectedSalary)} · {w.verified ? 'Verified' : 'Pending'} · {w.onHold ? 'ON HOLD' : 'Active'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => inspectPassport(w)}
                    className="min-h-[38px] px-3 rounded-lg border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eye size={14} /> Passport &amp; 3rd Party
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVerifyWorker(w)}
                    className="min-h-[38px] px-3 rounded-lg bg-green-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ShieldCheck size={14} /> {w.verified ? 'Unverify' : 'Verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHoldWorker(w)}
                    className="min-h-[38px] px-3 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    {w.onHold ? 'Clear Hold' : 'Set ON HOLD (500 EGP)'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reports Queue */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-neutral-950">
          Violation Reports Queue ({reports.length})
        </h2>
        {reports.length === 0 ? (
          <p className="text-sm text-neutral-500">No reports submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="border border-neutral-200 rounded-xl p-4 bg-white text-sm space-y-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-bold text-neutral-950">
                    {r.targetName} ({r.targetType}) — {r.reason}
                  </p>
                  <span className="text-xs font-semibold capitalize text-neutral-600">{r.status}</span>
                </div>
                <p className="text-xs text-neutral-700">{r.details}</p>
                <p className="text-xs text-neutral-500">Proof ({r.proofType}): {r.proofFileName}</p>
                {r.status === 'pending' && (
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => resolveReport(r, 'confirmed')}
                      className="min-h-[36px] px-3 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm Violation
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(r, 'dismissed')}
                      className="min-h-[36px] px-3 rounded-lg border border-neutral-300 text-xs font-semibold cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Publish Verified Job */}
      <form onSubmit={handleAddVerifiedJob} className="border border-neutral-200 rounded-2xl p-5 bg-neutral-50 space-y-3">
        <h2 className="font-display text-lg font-bold text-neutral-950">Publish to Verified Jobs Board</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={vjTitle} onChange={(e) => setVjTitle(e.target.value)} placeholder="Job Title" className="min-h-[42px] px-3 rounded-xl border border-neutral-300 bg-white text-sm" />
          <input required value={vjSource} onChange={(e) => setVjSource(e.target.value)} placeholder="Official Source" className="min-h-[42px] px-3 rounded-xl border border-neutral-300 bg-white text-sm" />
          <input required value={vjArea} onChange={(e) => setVjArea(e.target.value)} placeholder="Area" className="min-h-[42px] px-3 rounded-xl border border-neutral-300 bg-white text-sm" />
          <input required value={vjSalary} onChange={(e) => setVjSalary(e.target.value)} placeholder="Salary Range" className="min-h-[42px] px-3 rounded-xl border border-neutral-300 bg-white text-sm" />
          <input required type="email" value={vjEmail} onChange={(e) => setVjEmail(e.target.value)} placeholder="Apply Email" className="min-h-[42px] px-3 rounded-xl border border-neutral-300 bg-white text-sm" />
          <input required value={vjWa} onChange={(e) => setVjWa(e.target.value)} placeholder="Apply WhatsApp" className="min-h-[42px] px-3 rounded-xl border border-neutral-300 bg-white text-sm" />
        </div>
        <textarea required value={vjSummary} onChange={(e) => setVjSummary(e.target.value)} rows={2} placeholder="Brief summary..." className="w-full p-3 rounded-xl border border-neutral-300 bg-white text-sm" />
        <button type="submit" className="min-h-[42px] px-5 rounded-xl bg-green-700 text-white text-xs font-semibold hover:bg-green-800 cursor-pointer">
          Publish Verified Job
        </button>
      </form>
    </main>
  );
}
