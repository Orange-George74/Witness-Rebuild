import { useCallback, useState } from "react";
import { Share2 } from "lucide-react";
import type { FaceObject } from "@/lib/gameTypes";
import { OUTCOMES } from "@/lib/gameConstants";
import FaceDisplay from "./FaceDisplay";

interface Stage4Props {
  outcomeKey: string;
  verdictFace: FaceObject;
  suspectFace: FaceObject;
  displayFn: (el: HTMLElement, face: FaceObject) => void;
  onNewCrime: () => void;
}

export default function Stage4Outcome({
  outcomeKey,
  verdictFace,
  suspectFace,
  displayFn,
  onNewCrime,
}: Stage4Props) {
  const outcome = OUTCOMES[outcomeKey] || OUTCOMES.solved;
  const [toast, setToast] = useState<string | null>(null);

  const handleShare = useCallback(async () => {
    const text = `WITNESS — ${outcome.banner}\nPlay at app.orangeweb3.com\n#OrangeAgentJam #WITNESS`;

    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {}
    }

    try {
      await navigator.clipboard.writeText(text);
      setToast("COPIED TO CLIPBOARD");
      setTimeout(() => setToast(null), 2000);
    } catch {}
  }, [outcome.banner]);

  const isUnsolved = outcomeKey === "unsolved";
  const isCaseCold = outcomeKey === "case_cold";

  return (
    <div className="flex flex-col flex-1 bg-[#111]" data-testid="stage4-outcome">
      <div
        className="py-6 text-center"
        style={{ backgroundColor: outcome.color }}
        data-testid="outcome-banner"
      >
        <h2
          className={`font-oswald font-bold text-3xl md:text-4xl tracking-[0.2em] uppercase ${
            isUnsolved ? "text-[#F5C800]" : "text-white"
          }`}
          style={{ textShadow: "0 2px 10px rgba(0,0,0,0.4)" }}
          data-testid="text-outcome-banner"
        >
          {outcome.banner}
        </h2>
      </div>

      <div className="flex flex-col items-center gap-5 p-6 flex-1">
        {isCaseCold ? (
          <div className="flex flex-col items-center gap-2">
            <p className="font-oswald text-[#F5C800] text-xs tracking-[0.15em] uppercase">
              THE SUSPECT YOU MISSED
            </p>
            <div className="bg-white border-[3px] border-[#F5C800] p-3 rounded-sm">
              <FaceDisplay face={suspectFace} displayFn={displayFn} size={160} />
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white border-[3px] border-[#333] p-3 rounded-sm">
              <FaceDisplay face={verdictFace} displayFn={displayFn} size={160} />
            </div>

            {outcome.showRealSuspect && (
              <div className="flex flex-col items-center gap-2 mt-2">
                <p className="font-oswald text-[#F5C800] text-xs tracking-[0.15em] uppercase">
                  THE REAL SUSPECT
                </p>
                <div className="bg-white border-[3px] border-[#F5C800] p-3 rounded-sm">
                  <FaceDisplay
                    face={suspectFace}
                    displayFn={displayFn}
                    size={120}
                  />
                </div>
              </div>
            )}
          </>
        )}

        <p
          className="font-special-elite text-gray-300 text-center text-sm md:text-base max-w-sm leading-relaxed"
          data-testid="text-outcome-description"
        >
          {outcome.text}
        </p>

        <div className="flex flex-col gap-3 w-full max-w-xs mt-auto">
          <button
            onClick={handleShare}
            className="w-full flex items-center justify-center gap-2 bg-transparent text-white font-oswald text-sm tracking-[0.1em] uppercase py-2.5 border-[2px] border-[#F5C800] rounded-sm transition-transform active:scale-[0.98]"
            data-testid="button-share"
          >
            <Share2 className="w-4 h-4" />
            SHARE RESULT
          </button>

          <button
            onClick={onNewCrime}
            className="w-full bg-[#F5C800] text-[#111] font-oswald font-bold text-base tracking-[0.15em] uppercase py-3 border-[3px] border-[#111] rounded-sm transition-transform active:scale-[0.98]"
            data-testid="button-new-crime"
          >
            NEW CRIME
          </button>
        </div>
      </div>

      {toast && (
        <div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#F5C800] text-[#111] font-oswald text-sm tracking-[0.1em] uppercase px-6 py-2 rounded-sm z-50"
          data-testid="text-toast"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
