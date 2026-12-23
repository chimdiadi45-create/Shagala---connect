import { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-neutral-950 text-neutral-300 mt-16 pb-20 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="font-display text-xl font-bold text-white mb-2">
            <span className="text-[#FF7A00]">Shagala</span> Connect
          </div>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Safe, fair, verified domestic and company staffing across Egypt. Area-only listings, phone privacy until contract, and active admin protection.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Platform</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <button type="button" onClick={() => onNavigate('workers')} className="hover:text-[#FF7A00] cursor-pointer">
                Find Workers
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('jobs')} className="hover:text-[#FF7A00] cursor-pointer">
                Find Jobs
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('company-jobs')} className="hover:text-[#FF7A00] cursor-pointer">
                Company Jobs
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('verified-jobs')} className="hover:text-[#FF7A00] cursor-pointer">
                Verified Jobs Board
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Policies &amp; Help</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <button type="button" onClick={() => onNavigate('help')} className="hover:text-[#FF7A00] cursor-pointer">
                Terms &amp; Conditions
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('help')} className="hover:text-[#FF7A00] cursor-pointer">
                Privacy Policy (100% Privacy)
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('help')} className="hover:text-[#FF7A00] cursor-pointer">
                Protection &amp; Care Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('help')} className="hover:text-[#FF7A00] cursor-pointer">
                Help Center
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('chat')} className="hover:text-green-400 cursor-pointer">
                Contact Admin (Live Chat)
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">App Fee &amp; Penalties</h3>
          <ul className="space-y-2 text-xs text-neutral-400 leading-relaxed tabular-nums">
            <li>
              <strong className="text-white">App Fee:</strong> 500 EGP once job is secured. If unpaid by both parties, both profiles go ON HOLD.
            </li>
            <li>
              <strong className="text-white">False Info (Children / Flat vs Villa):</strong> +2,000 EGP extra salary or 3-month block + 2,000 EGP return fee.
            </li>
            <li>
              <strong className="text-white">Fake Passport:</strong> 2,000 EGP fine + 6 months block.
            </li>
            <li>
              <strong className="text-white">Fake Picture:</strong> 2,000 EGP fine + 3 months block.
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <span>© 2026 Shagala Connect Egypt. All rights reserved.</span>
          <span>Phone numbers stay hidden until contract is secured.</span>
        </div>
      </div>
    </footer>
  );
}
