import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { AdminPage } from './components/AdminPage';
import { LiveChatPage, LoginPage } from './components/ChatAndLoginPages';
import { CompanyJobsPage } from './components/CompanyJobsPage';
import { CreateWorkerPage } from './components/CreateWorkerPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FindJobsPage } from './components/FindJobsPage';
import { FindWorkersPage } from './components/FindWorkersPage';
import { FloatingChatButton } from './components/FloatingChatButton';
import { Footer } from './components/Footer';
import { Header, MobileBottomNav } from './components/Header';
import { HelpPage } from './components/HelpPage';
import { HomePage } from './components/HomePage';
import { PostJobPage } from './components/PostJobPage';
import { ReportModal } from './components/ReportModal';
import { VerifiedJobsPage } from './components/VerifiedJobsPage';
import {
  CATALOG_COMPANY_JOBS,
  CATALOG_MADAM_JOBS,
  CATALOG_VERIFIED_JOBS,
  CATALOG_WORKERS,
} from './data/constants';
import { LANGUAGES, TRANSLATIONS } from './data/i18n';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeId,
  testConnection,
} from './firebase';
import {
  BlockedEntry,
  CompanyJob,
  LanguageCode,
  MadamJob,
  PageId,
  ReportTarget,
  UserAccount,
  VerifiedJob,
  WorkerProfile,
} from './types';

function ShagalaApp() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [lang, setLang] = useState<LanguageCode>('en');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [authError, setAuthError] = useState('');

  const [liveWorkers, setLiveWorkers] = useState<WorkerProfile[]>([]);
  const [liveMadamJobs, setLiveMadamJobs] = useState<MadamJob[]>([]);
  const [liveCompanyJobs, setLiveCompanyJobs] = useState<CompanyJob[]>([]);
  const [liveVerifiedJobs, setLiveVerifiedJobs] = useState<VerifiedJob[]>([]);
  const [blockedEntries, setBlockedEntries] = useState<BlockedEntry[]>([]);

  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];
  const langMeta = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const isAdmin = Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  // Apply RTL/LTR direction dynamically
  useEffect(() => {
    document.documentElement.dir = langMeta.dir;
    document.documentElement.lang = langMeta.code;
  }, [langMeta]);

  // Startup Firestore connectivity probe
  useEffect(() => {
    testConnection();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u && u.emailVerified) {
        try {
          const userRef = doc(db, 'users', u.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setAccount({
              id: snap.id,
              ...(snap.data() as Omit<UserAccount, 'id'>),
            });
          } else {
            const newAcc = {
              ownerId: u.uid,
              displayName: (u.displayName || u.email || 'Member').slice(0, 100),
              role: 'member' as const,
              termsAccepted: true,
              onHold: false,
              violationFlag: false,
              rating: 5,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, newAcc);
            setAccount({
              id: u.uid,
              ownerId: u.uid,
              displayName: newAcc.displayName,
              role: 'member',
              termsAccepted: true,
              onHold: false,
              violationFlag: false,
              rating: 5,
            });
          }
          const bSnap = await getDocs(
            query(
              collection(db, 'users', u.uid, 'blocked'),
              where('ownerId', '==', u.uid),
              limit(50)
            )
          );
          setBlockedEntries(
            bSnap.docs.map((d) => ({
              id: d.id,
              targetId: String(d.data().targetId || ''),
              targetName: String(d.data().targetName || ''),
              targetType: (d.data().targetType as 'worker' | 'madam' | 'company') || 'worker',
              reason: d.data().reason ? String(d.data().reason) : undefined,
            }))
          );
        } catch (err) {
          console.error('Failed loading account metadata:', err);
        }
      } else {
        setAccount(null);
        setBlockedEntries([]);
      }
    });
    return unsub;
  }, []);

  // Load public-safe Firestore listings matching security rules
  const refreshListings = async () => {
    try {
      const [wSnap, jSnap, cSnap, vSnap] = await Promise.all([
        getDocs(query(collection(db, 'workers'), where('termsAccepted', '==', true), limit(50))),
        getDocs(query(collection(db, 'madamJobs'), where('termsAgreed', '==', true), limit(50))),
        getDocs(query(collection(db, 'companyJobs'), where('noUpfrontAgreed', '==', true), limit(50))),
        getDocs(query(collection(db, 'verifiedJobs'), where('verified', '==', true), limit(30))),
      ]);
      setLiveWorkers(
        wSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<WorkerProfile, 'id'>),
        }))
      );
      setLiveMadamJobs(
        jSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MadamJob, 'id'>),
        }))
      );
      setLiveCompanyJobs(
        cSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CompanyJob, 'id'>),
        }))
      );
      setLiveVerifiedJobs(
        vSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VerifiedJob, 'id'>),
        }))
      );
    } catch (err) {
      console.warn('Public listing fetch note:', err);
    }
  };

  useEffect(() => {
    if (authReady) {
      refreshListings();
    }
  }, [authReady]);

  const allWorkers = useMemo(() => [...liveWorkers, ...CATALOG_WORKERS], [liveWorkers]);
  const allMadamJobs = useMemo(() => [...liveMadamJobs, ...CATALOG_MADAM_JOBS], [liveMadamJobs]);
  const allCompanyJobs = useMemo(() => [...liveCompanyJobs, ...CATALOG_COMPANY_JOBS], [liveCompanyJobs]);
  const allVerifiedJobs = useMemo(() => [...liveVerifiedJobs, ...CATALOG_VERIFIED_JOBS], [liveVerifiedJobs]);
  const blockedIds = useMemo(() => new Set(blockedEntries.map((b) => b.targetId)), [blockedEntries]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in successfully!');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    showToast('Signed out.');
    handleNavigate('home');
  };

  const handleSavePhone = async (phone: string) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'users', user.uid, 'private', 'contact'), {
        ownerId: user.uid,
        email: (user.email || '').slice(0, 160),
        phone: phone.slice(0, 40),
        otpVerified: false,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/private/contact`);
    }
  };

  const handleBlock = async (target: {
    id: string;
    name: string;
    type: 'worker' | 'madam' | 'company';
  }) => {
    const cleanId = sanitizeId(target.id);
    if (!user || !user.emailVerified) {
      setBlockedEntries((prev) =>
        prev.some((b) => b.targetId === cleanId)
          ? prev
          : [...prev, { id: cleanId, targetId: cleanId, targetName: target.name, targetType: target.type }]
      );
      showToast(`${target.name} hidden from your view.`);
      return;
    }
    try {
      await setDoc(doc(db, 'users', user.uid, 'blocked', cleanId), {
        ownerId: user.uid,
        targetId: cleanId,
        targetName: target.name.slice(0, 100),
        targetType: target.type,
        reason: 'Blocked by user',
        createdAt: serverTimestamp(),
      });
      setBlockedEntries((prev) => [
        ...prev.filter((b) => b.targetId !== cleanId),
        { id: cleanId, targetId: cleanId, targetName: target.name, targetType: target.type },
      ]);
      showToast(`${target.name} blocked.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/blocked/${cleanId}`);
    }
  };

  const handleUnblock = async (id: string) => {
    if (user && user.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'blocked', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/blocked/${id}`);
      }
    }
    setBlockedEntries((prev) => prev.filter((b) => b.id !== id));
    showToast('Profile unblocked.');
  };

  const handleSuccessAndRefresh = (msg: string) => {
    showToast(msg);
    refreshListings();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-950">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        lang={lang}
        onChangeLang={setLang}
        t={t}
        userEmail={user?.email ?? null}
        isAdmin={isAdmin}
        onHold={Boolean(account?.onHold)}
      />

      {toast && (
        <div
          role="status"
          className="fixed top-18 end-4 z-50 bg-neutral-950 text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl shadow-lg max-w-sm"
        >
          {toast}
        </div>
      )}

      <div className="flex-1">
        {activePage === 'home' && (
          <HomePage t={t} onNavigate={handleNavigate} featuredWorkers={allWorkers} />
        )}
        {activePage === 'workers' && (
          <FindWorkersPage
            t={t}
            workers={allWorkers}
            blockedIds={blockedIds}
            onBlock={handleBlock}
            onReport={setReportTarget}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'jobs' && (
          <FindJobsPage
            t={t}
            jobs={allMadamJobs}
            blockedIds={blockedIds}
            onBlock={handleBlock}
            onReport={setReportTarget}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'create-worker' && (
          <CreateWorkerPage
            userId={user?.uid ?? null}
            isVerifiedUser={Boolean(user?.emailVerified)}
            onRequireLogin={() => handleNavigate('login')}
            onSuccess={handleSuccessAndRefresh}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'post-job' && (
          <PostJobPage
            userId={user?.uid ?? null}
            isVerifiedUser={Boolean(user?.emailVerified)}
            onRequireLogin={() => handleNavigate('login')}
            onSuccess={handleSuccessAndRefresh}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'company-jobs' && (
          <CompanyJobsPage
            jobs={allCompanyJobs}
            userId={user?.uid ?? null}
            isVerifiedUser={Boolean(user?.emailVerified)}
            onRequireLogin={() => handleNavigate('login')}
            onReport={setReportTarget}
            onSuccess={handleSuccessAndRefresh}
          />
        )}
        {activePage === 'verified-jobs' && (
          <VerifiedJobsPage
            t={t}
            jobs={allVerifiedJobs}
            onReport={setReportTarget}
          />
        )}
        {activePage === 'help' && <HelpPage onNavigate={handleNavigate} />}
        {activePage === 'chat' && (
          <LiveChatPage
            user={user}
            isAdmin={isAdmin}
            onRequireLogin={() => handleNavigate('login')}
          />
        )}
        {activePage === 'login' && (
          <LoginPage
            user={user}
            account={account}
            isAdmin={isAdmin}
            blockedEntries={blockedEntries}
            onGoogleLogin={handleGoogleLogin}
            onLogout={handleLogout}
            onUnblock={handleUnblock}
            onNavigate={handleNavigate}
            onSavePhone={handleSavePhone}
            authError={authError}
          />
        )}
        {activePage === 'admin' && user && (
          <AdminPage
            userId={user.uid}
            isAdmin={isAdmin}
            onSuccess={handleSuccessAndRefresh}
          />
        )}
      </div>

      <Footer onNavigate={handleNavigate} />

      {activePage !== 'chat' && (
        <FloatingChatButton
          label={t.liveChatBtn}
          onClick={() => handleNavigate('chat')}
        />
      )}

      <MobileBottomNav activePage={activePage} onNavigate={handleNavigate} t={t} />

      <ReportModal
        target={reportTarget}
        onClose={() => setReportTarget(null)}
        userId={user?.uid ?? null}
        isVerifiedUser={Boolean(user?.emailVerified)}
        onRequireLogin={() => {
          setReportTarget(null);
          handleNavigate('login');
        }}
        onSubmitted={showToast}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ShagalaApp />
    </ErrorBoundary>
  );
}
