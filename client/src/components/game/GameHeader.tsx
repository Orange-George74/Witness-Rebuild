import { LogOut } from "lucide-react";
import type { UserInfo } from "@/lib/gameTypes";

interface GameHeaderProps {
  user: UserInfo | null;
  onLogout: () => void;
  showUser?: boolean;
  timerSlot?: React.ReactNode;
}

export default function GameHeader({ user, onLogout, showUser = true, timerSlot }: GameHeaderProps) {
  return (
    <header
      className="bg-[#111] flex items-center justify-between gap-2 px-4 py-3 border-b-[3px] border-[#CC2200] relative z-50"
      data-testid="game-header"
    >
      <h1
        className="font-oswald font-bold text-[#F5C800] text-xl md:text-2xl tracking-[0.15em] uppercase select-none"
        data-testid="text-logo"
      >
        WITNESS
      </h1>

      <div className="flex items-center gap-3">
        {timerSlot}
        {showUser && user && (
          <>
            <span
              className="font-special-elite text-[#F5C800] text-sm truncate max-w-[140px]"
              data-testid="text-username"
            >
              {user.displayName}
            </span>
            <button
              onClick={onLogout}
              className="text-gray-400 transition-colors p-1"
              data-testid="button-logout"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
