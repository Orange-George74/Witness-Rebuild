import { useState, useEffect, useRef } from "react";
import { computeRemainingSeconds, formatTime } from "@/lib/gamePass";
import { Clock } from "lucide-react";

interface GamePassTimerProps {
  endsAt: string | null;
  onExpired?: () => void;
}

export default function GamePassTimer({ endsAt, onExpired }: GamePassTimerProps) {
  const [remaining, setRemaining] = useState(() =>
    endsAt ? computeRemainingSeconds(endsAt) : 0
  );
  const expiredRef = useRef(false);

  useEffect(() => {
    if (!endsAt) return;

    const interval = setInterval(() => {
      const secs = computeRemainingSeconds(endsAt);
      setRemaining(secs);
      if (secs <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpired?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endsAt, onExpired]);

  if (!endsAt || remaining <= 0) return null;

  const isLow = remaining <= 30;

  return (
    <div
      className={`flex items-center gap-1.5 font-oswald text-[10px] tracking-[0.1em] uppercase px-2 py-1 rounded-sm ${
        isLow
          ? "bg-[#CC2200]/20 text-[#CC2200] animate-pulse"
          : "bg-[#111]/10 text-[#111]"
      }`}
      data-testid="game-pass-timer"
    >
      <Clock className="w-3 h-3" />
      <span>{formatTime(remaining)}</span>
    </div>
  );
}
