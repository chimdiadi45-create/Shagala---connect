import { useEffect, useRef, useState } from 'react';
import { Lock, LogOut, MessageCircle, Send, ShieldCheck } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BlockedEntry, ChatMessage, ChatThread, PageId, UserAccount } from '../types';

interface LiveChatPageProps {
  user: User | null;
  isAdmin: boolean;
  onRequireLogin: () => void;
}

export function LiveChatPage({ user, isAdmin, onRequireLogin }: LiveChatPageProps) {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeThreadId = isAdmin ? selectedThreadId : user?.uid ?? null;

  // Admin loads all threads
  useEffect(() => {
    if (!user || !isAdmin) return;
    const q = query(collection(db, 'chatThreads'), orderBy('updatedAt', 'desc'), limit(30));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ChatThread[] = snap.docs.map((d) => ({
          id: d.id,
          ownerId: String(d.data().ownerId || d.id),
          userName: String(d.data().userName || 'Member'),
          lastMessage: String(d.data().lastMessage || ''),
          status: (d.data().status as 'open' | 'resolved') || 'open',
        }));
        setThreads(list);
        if (!selectedThreadId && list.length > 0) {
          setSelectedThreadId(list[0].id);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'chatThreads')
    );
    return unsub;
  }, [user, isAdmin, selectedThreadId]);

  // Listen to messages in active thread
  useEffect(() => {
    if (!user || !activeThreadId) return;
    const q = query(
      collection(db, 'chatThreads', activeThreadId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            senderId: String(d.data().senderId || ''),
            senderName: String(d.data().senderName || 'User'),
            senderRole: (d.data().senderRole as 'user' | 'admin') || 'user',
            text: String(d.data().text || ''),
          }))
        );
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `chatThreads/${activeThreadId}/messages`
        )
    );
    return unsub;
  }, [user, activeThreadId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireLogin();
      return;
    }
    const text = draft.trim().slice(0, 600);
    if (!text) return;

    const targetThreadId = isAdmin ? selectedThreadId : user.uid;
    if (!targetThreadId) return;

    setSending(true);
    setDraft('');
    try {
      const threadRef = doc(db, 'chatThreads', targetThreadId);
      if (!isAdmin) {
        const displayName = (user.displayName || user.email || 'Member').slice(0, 100);
        await setDoc(
          threadRef,
          {
            ownerId: user.uid,
            userName: displayName,
            lastMessage: text.slice(0, 300),
            status: 'open',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: false }
        ).catch(async () => {
          await updateDoc(threadRef, {
            lastMessage: text.slice(0, 300),
            updatedAt: serverTimestamp(),
          });
        });
      } else {
        await updateDoc(threadRef, {
          lastMessage: text.slice(0, 300),
          updatedAt: serverTimestamp(),
        });
      }

      await addDoc(collection(db, 'chatThreads', targetThreadId, 'messages'), {
        senderId: user.uid,
        senderName: (isAdmin ? 'Admin' : user.displayName || user.email || 'Member').slice(0, 100),
        senderRole: isAdmin ? 'admin' : 'user',
        text,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `chatThreads/${targetThreadId}`);
    } finally {
      setSending(false);
    }
  };

  if (!user) {
    return (
      <main className="max-w-lg mx-auto px-4 py-16 text-center">
        <MessageCircle size={40} className="mx-auto text-green-700 mb-3" />
        <h1 className="font-display text-2xl font-bold text-neutral-950 mb-2">
          Live Chat Admin
        </h1>
        <p className="text-sm text-neutral-600 mb-6">
          Sign in to open a private, encrypted support thread with Shagala Connect Admin for hiring requests, passport verification, or safety help.
        </p>
        <button
          type="button"
          onClick={onRequireLogin}
          className="min-h-[48px] px-6 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 cursor-pointer"
        >
          Sign In to Start Live Chat
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 mb-1">
        Live Chat Admin
      </h1>
      <p className="text-sm text-neutral-600 mb-6">
        Private direct messages between you and Shagala Connect Admin. Never share passwords.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 border border-neutral-200 rounded-2xl overflow-hidden bg-white min-h-[480px]">
        {isAdmin && (
          <aside className="md:col-span-4 border-b md:border-b-0 md:border-e border-neutral-200 p-3 space-y-1 bg-neutral-50 max-h-[240px] md:max-h-none overflow-y-auto">
            <p className="text-xs font-bold text-neutral-500 px-2 pb-1">User Threads</p>
            {threads.length === 0 && (
              <p className="text-xs text-neutral-500 px-2 py-4">No chat threads yet.</p>
            )}
            {threads.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setSelectedThreadId(th.id)}
                className={`w-full text-start p-3 rounded-xl text-xs transition-colors cursor-pointer ${
                  activeThreadId === th.id
                    ? 'bg-neutral-950 text-white'
                    : 'hover:bg-neutral-200 text-neutral-800'
                }`}
              >
                <p className="font-semibold truncate">{th.userName}</p>
                <p className={`truncate mt-0.5 ${activeThreadId === th.id ? 'text-neutral-300' : 'text-neutral-500'}`}>
                  {th.lastMessage}
                </p>
              </button>
            ))}
          </aside>
        )}

        <div className={`${isAdmin ? 'md:col-span-8' : 'md:col-span-12'} flex flex-col`}>
          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px]">
            {messages.length === 0 && (
              <div className="text-center text-sm text-neutral-500 py-16">
                Send a message to start chatting with Admin (e.g. hire request, fee confirmation, or passport check).
              </div>
            )}
            {messages.map((m) => {
              const mine = m.senderId === user.uid;
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      mine
                        ? 'bg-green-700 text-white'
                        : 'bg-neutral-100 text-neutral-900'
                    }`}
                  >
                    <p className={`text-[10px] font-semibold mb-0.5 ${mine ? 'text-green-100' : 'text-neutral-500'}`}>
                      {m.senderName}
                    </p>
                    <p className="leading-relaxed">{m.text}</p>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-neutral-200 flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={600}
              placeholder="Write your message to Admin..."
              className="flex-1 min-h-[44px] px-4 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
            />
            <button
              type="submit"
              disabled={sending || (!isAdmin && !user)}
              className="min-h-[44px] px-5 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send size={15} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

interface LoginPageProps {
  user: User | null;
  account: UserAccount | null;
  isAdmin: boolean;
  blockedEntries: BlockedEntry[];
  onGoogleLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onUnblock: (id: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
  onSavePhone: (phone: string) => Promise<void>;
  authError: string;
}

export function LoginPage({
  user,
  account,
  isAdmin,
  blockedEntries,
  onGoogleLogin,
  onLogout,
  onUnblock,
  onNavigate,
  onSavePhone,
  authError,
}: LoginPageProps) {
  const [phone, setPhone] = useState('');
  const [phoneSaved, setPhoneSaved] = useState('');
  const [termsTicked, setTermsTicked] = useState(true);

  const handleSavePhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length < 6) return;
    await onSavePhone(phone.trim());
    setPhoneSaved('Private phone saved securely (hidden until contract).');
    setPhone('');
  };

  if (!user) {
    return (
      <main className="max-w-md mx-auto px-4 py-12">
        <div className="border border-neutral-200 rounded-2xl p-6 sm:p-8 bg-white">
          <h1 className="font-display text-2xl font-bold text-neutral-950 mb-2">
            Sign in to Shagala Connect
          </h1>
          <p className="text-sm text-neutral-600 mb-6">
            Verified Google Sign-In protects workers, Madams, and companies with 100% private phone &amp; passport isolation.
          </p>

          <label className="flex items-start gap-2 text-xs text-neutral-700 mb-5 cursor-pointer">
            <input
              type="checkbox"
              checked={termsTicked}
              onChange={(e) => setTermsTicked(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#FF7A00]"
            />
            <span>
              I agree to Shagala Connect Terms &amp; Conditions, Privacy Policy, Protection &amp; Care Policy, and 500 EGP App Fee terms.
            </span>
          </label>

          {authError && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={!termsTicked}
            onClick={onGoogleLogin}
            className="w-full min-h-[48px] rounded-xl bg-neutral-950 text-white font-semibold text-sm hover:bg-[#FF7A00] transition-colors cursor-pointer disabled:opacity-50"
          >
            Continue with Google
          </button>

          <div className="mt-6 p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-600 space-y-1">
            <p className="font-semibold text-neutral-900 flex items-center gap-1.5">
              <Lock size={13} />
              About Phone OTP Login
            </p>
            <p>
              Real SMS OTP verification requires enabling the Phone Auth provider in the Firebase Console. Google Sign-In is active now for instant verified access.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border border-neutral-200 rounded-2xl p-6 bg-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-neutral-950">
              {user.displayName || 'Account'}
            </h1>
            <p className="text-sm text-neutral-600">{user.email}</p>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-green-800 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-lg mt-2">
                <ShieldCheck size={13} />
                Admin Account
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[40px] px-4 rounded-xl border border-neutral-300 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>

        {account?.onHold && (
          <div className="mt-4 bg-red-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl">
            PROFILE ON HOLD - App Service Fee 500 EGP Not Paid
          </div>
        )}
        {account?.violationFlag && (
          <div className="mt-3 bg-red-50 text-red-800 border border-red-200 text-xs font-bold px-4 py-2.5 rounded-xl">
            This Madam violated rules — rating reduced ({account.rating.toFixed(1)} stars).
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
          <button
            type="button"
            onClick={() => onNavigate('create-worker')}
            className="min-h-[44px] px-3 rounded-xl bg-[#FF7A00] text-white text-xs font-semibold hover:bg-[#E06B00] cursor-pointer"
          >
            Create Worker Profile
          </button>
          <button
            type="button"
            onClick={() => onNavigate('post-job')}
            className="min-h-[44px] px-3 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
          >
            Post Madam Job
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="min-h-[44px] px-3 rounded-xl bg-green-700 text-white text-xs font-semibold hover:bg-green-800 cursor-pointer col-span-2 sm:col-span-1"
            >
              Open Admin Panel
            </button>
          )}
        </div>
      </div>

      {/* Private Phone Save */}
      <form onSubmit={handleSavePhone} className="border border-neutral-200 rounded-2xl p-6 bg-white space-y-3">
        <h2 className="text-sm font-bold text-neutral-950 flex items-center gap-1.5">
          <Lock size={15} className="text-green-700" />
          Private Contact Phone (Hidden until Contract)
        </h2>
        <div className="flex gap-2">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+20 10..."
            className="flex-1 min-h-[44px] px-3 rounded-xl border border-neutral-300 text-sm"
          />
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
          >
            Save Phone
          </button>
        </div>
        {phoneSaved && <p className="text-xs text-green-700 font-medium">{phoneSaved}</p>}
      </form>

      {/* Blocked List */}
      <div className="border border-neutral-200 rounded-2xl p-6 bg-white">
        <h2 className="text-sm font-bold text-neutral-950 mb-3">
          Blocked Profiles ({blockedEntries.length})
        </h2>
        {blockedEntries.length === 0 ? (
          <p className="text-xs text-neutral-500">You have not blocked any profiles.</p>
        ) : (
          <ul className="space-y-2">
            {blockedEntries.map((b) => (
              <li key={b.id} className="flex items-center justify-between text-sm border-b border-neutral-100 pb-2">
                <span>
                  {b.targetName} <span className="text-xs text-neutral-500">({b.targetType})</span>
                </span>
                <button
                  type="button"
                  onClick={() => onUnblock(b.id)}
                  className="text-xs font-semibold text-[#FF7A00] hover:underline cursor-pointer"
                >
                  Unblock
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
