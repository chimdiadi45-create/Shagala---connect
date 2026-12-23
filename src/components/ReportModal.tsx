import { useState } from 'react';
import { AlertTriangle, Upload, X } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ProofType, ReportTarget } from '../types';

interface ReportModalProps {
  target: ReportTarget | null;
  onClose: () => void;
  userId: string | null;
  isVerifiedUser: boolean;
  onRequireLogin: () => void;
  onSubmitted: (msg: string) => void;
}

export function ReportModal({
  target,
  onClose,
  userId,
  isVerifiedUser,
  onRequireLogin,
  onSubmitted,
}: ReportModalProps) {
  const [reason, setReason] = useState('Lied about children / Flat vs Villa');
  const [details, setDetails] = useState('');
  const [proofType, setProofType] = useState<ProofType>('photo');
  const [proofFileName, setProofFileName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!target) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFileName(file.name.slice(0, 150));
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!userId || !isVerifiedUser) {
      onRequireLogin();
      return;
    }

    if (!proofFileName.trim()) {
      setError('Proof is required (photo, video, or chat screenshot). If no proof, nothing is done.');
      return;
    }
    if (details.trim().length < 5) {
      setError('Please describe the violation clearly (minimum 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'reports'), {
        reporterId: userId,
        targetId: target.id.replace(/[^a-zA-Z0-9_-]/g, '') || 'target',
        targetType: target.type,
        targetName: target.name.slice(0, 100),
        reason: reason.slice(0, 100),
        details: details.trim().slice(0, 500),
        proofProvided: true,
        proofType,
        proofFileName: proofFileName.trim().slice(0, 160),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      onSubmitted('Report with proof sent to Admin for review.');
      setDetails('');
      setProofFileName('');
      onClose();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reports');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="report-modal-title" className="text-lg font-bold text-neutral-950">
              Report {target.name}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Reports go directly to Admin. If no proof is attached, nothing will be done.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-neutral-100 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 mb-4">
          <AlertTriangle size={16} className="shrink-0 mt-0.5 text-amber-600" />
          <span>
            If Admin confirms proof is true, the Madam profile shows{' '}
            <strong>&ldquo;This Madam violated rules&rdquo;</strong> and rating drops.
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
              Violation Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF7A00]"
            >
              <option value="Lied about children / Flat vs Villa">Lied about children / Flat vs Villa</option>
              <option value="Threatened with police / Harm">Threatened with police / Harm</option>
              <option value="Asked for upfront payment (Scam)">Asked for upfront payment (Scam)</option>
              <option value="Fake passport or fake picture">Fake passport or fake picture</option>
              <option value="Denied food, rest time, or day off">Denied food, rest time, or day off</option>
              <option value="Unpaid salary or transport refusal">Unpaid salary or transport refusal</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
              Proof Type (Required)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['photo', 'video', 'chat'] as ProofType[]).map((pt) => (
                <button
                  key={pt}
                  type="button"
                  onClick={() => setProofType(pt)}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer capitalize ${
                    proofType === pt
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  {pt} proof
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
              Upload Proof File (Photo / Video / Chat Screenshot)
            </label>
            <label className="flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl border border-dashed border-neutral-400 bg-neutral-50 text-xs font-medium text-neutral-700 hover:border-[#FF7A00] cursor-pointer">
              <Upload size={16} />
              <span className="truncate">
                {proofFileName ? proofFileName : 'Select proof file (required)'}
              </span>
              <input
                type="file"
                accept="image/*,video/*,.pdf,.txt"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-800 mb-1.5">
              What happened?
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Share dates, agreed terms, and what happened..."
              className="w-full p-3 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF7A00]"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-5 bg-red-600 text-white text-sm font-semibold rounded-xl hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Sending...' : 'Submit Report to Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
