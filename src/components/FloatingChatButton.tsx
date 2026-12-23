import { MessageCircle } from 'lucide-react';

interface FloatingChatButtonProps {
  label: string;
  onClick: () => void;
}

export function FloatingChatButton({ label, onClick }: FloatingChatButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="fixed bottom-[76px] lg:bottom-6 end-4 sm:end-6 z-40 inline-flex items-center gap-2 min-h-[52px] px-5 py-3 rounded-full bg-green-600 text-white text-sm font-bold shadow-xl ring-2 ring-white hover:bg-green-700 active:scale-[0.97] transition-all cursor-pointer"
    >
      <MessageCircle size={22} />
      <span className="sm:hidden whitespace-nowrap">Live Chat</span>
      <span className="hidden sm:inline whitespace-nowrap">{label}</span>
    </button>
  );
}
