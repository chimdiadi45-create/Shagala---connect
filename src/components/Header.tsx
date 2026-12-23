import {
  AlertOctagon,
  Briefcase,
  Building2,
  Globe,
  HelpCircle,
  Home,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LANGUAGES, TranslationStrings } from '../data/i18n';
import { LanguageCode, PageId } from '../types';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  t: TranslationStrings;
  userEmail: string | null;
  isAdmin: boolean;
  onHold: boolean;
}

export function Header({
  activePage,
  onNavigate,
  lang,
  onChangeLang,
  t,
  userEmail,
  isAdmin,
  onHold,
}: HeaderProps) {
  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: t.navHome },
    { id: 'workers', label: t.navWorkers },
    { id: 'jobs', label: t.navJobs },
    { id: 'company-jobs', label: t.navCompanyJobs },
    { id: 'verified-jobs', label: t.navVerifiedJobs },
  ];

  return (
    <>
      {onHold && (
        <div
          role="alert"
          className="bg-red-600 text-white text-center text-xs sm:text-sm font-bold px-4 py-2.5 flex items-center justify-center gap-2"
        >
          <AlertOctagon size={16} className="shrink-0" />
          <span>{t.onHoldBanner}</span>
        </div>
      )}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 lg:gap-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-neutral-950 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <span className="text-[#FF7A00]">Shagala</span>
            <span>Connect</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-neutral-600"
          >
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-neutral-950 border-[#FF7A00] font-semibold'
                      : 'border-transparent hover:text-neutral-950'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigate('help')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                activePage === 'help'
                  ? 'text-neutral-950 border-[#FF7A00] font-semibold'
                  : 'border-transparent hover:text-neutral-950'
              }`}
            >
              {t.navHelp}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  activePage === 'admin'
                    ? 'text-green-800 border-green-700 font-semibold'
                    : 'text-green-700 border-transparent hover:text-green-800'
                }`}
              >
                Admin
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="relative flex items-center">
              <Globe
                size={15}
                className="text-neutral-500 absolute start-2.5 pointer-events-none"
                aria-hidden="true"
              />
              <select
                aria-label="Select language"
                value={lang}
                onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
                className="ps-8 pe-2 py-2 min-h-[40px] text-xs font-medium text-neutral-800 bg-neutral-100 rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-[#FF7A00] cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native} — {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-neutral-950 rounded-xl hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {userEmail ? userEmail.split('@')[0].slice(0, 12) : t.navLogin}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

interface MobileBottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  t: TranslationStrings;
}

export function MobileBottomNav({ activePage, onNavigate, t }: MobileBottomNavProps) {
  const tabs: { id: PageId; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'workers', label: t.navWorkers.split(' ')[0] === 'Find' ? 'Workers' : t.navWorkers, icon: Users },
    { id: 'jobs', label: t.navJobs.split(' ')[0] === 'Find' ? 'Jobs' : t.navJobs, icon: Briefcase },
    { id: 'company-jobs', label: t.navCompanyJobs.split(' ')[0] === 'Company' ? 'Company' : t.navCompanyJobs, icon: Building2 },
    { id: 'verified-jobs', label: t.navVerifiedJobs.split(' ')[0] === 'Verified' ? 'Verified' : t.navVerifiedJobs, icon: ShieldCheck },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200 pb-safe"
    >
      <div className="grid grid-cols-5 h-16 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`min-h-[52px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                active ? 'text-[#FF7A00]' : 'text-neutral-600 hover:text-neutral-950'
              }`}
            >
              <Icon size={22} strokeWidth={active ? 2.5 : 1.9} />
              <span className="text-[11px] font-bold truncate max-w-[72px]">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function HelpQuickLink({ onNavigate, label }: { onNavigate: (p: PageId) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onNavigate('help')}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-[#FF7A00] cursor-pointer"
    >
      <HelpCircle size={16} />
      <span>{label}</span>
    </button>
  );
}
