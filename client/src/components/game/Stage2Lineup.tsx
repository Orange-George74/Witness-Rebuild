import { useState, useCallback } from "react";
import { Check } from "lucide-react";
import type { FaceObject } from "@/lib/gameTypes";
import { LINEUP_BACKGROUNDS, pickRandom } from "@/lib/gameConstants";
import FaceDisplay from "./FaceDisplay";

interface Stage2Props {
  lineupFaces: FaceObject[];
  suspectPos: number;
  displayFn: (el: HTMLElement, face: FaceObject) => void;
  onConfirm: (selected: Set<number>, suspectInSel: boolean) => void;
}

export default function Stage2Lineup({
  lineupFaces,
  suspectPos,
  displayFn,
  onConfirm,
}: Stage2Props) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<string | null>(null);
  const [bg] = useState(() => pickRandom(LINEUP_BACKGROUNDS));

  const toggleFace = useCallback(
    (idx: number) => {
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(idx)) {
          next.delete(idx);
          return next;
        }
        if (next.size >= 4) {
          setToast("MAX 4 SUSPECTS");
          setTimeout(() => setToast(null), 1500);
          return prev;
        }
        next.add(idx);
        return next;
      });
    },
    []
  );

  const handleConfirm = useCallback(() => {
    if (selected.size !== 4) return;
    const suspectInSel = selected.has(suspectPos);
    onConfirm(selected, suspectInSel);
  }, [selected, suspectPos, onConfirm]);

  return (
    <div
      className="flex flex-col flex-1 relative"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      data-testid="stage2-lineup"
    >
      <div className="absolute inset-0 bg-[#111]/80" />

      <div className="relative z-10 flex flex-col flex-1 p-4">
        <div className="text-center mb-4">
          <h2
            className="font-oswald font-bold text-[#F5C800] text-lg tracking-[0.15em] uppercase"
            data-testid="text-lineup-title"
          >
            POLICE LINEUP
          </h2>
          <p className="font-special-elite text-gray-300 text-xs mt-1">
            Select 4 suspects you believe match the perpetrator
          </p>
          <p
            className="font-oswald text-white text-sm mt-2 tracking-wider"
            data-testid="text-selection-count"
          >
            {selected.size} / 4 SELECTED
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-lg mx-auto w-full">
          {lineupFaces.map((face, i) => {
            const isSelected = selected.has(i);
            return (
              <button
                key={i}
                onClick={() => toggleFace(i)}
                className={`relative flex flex-col items-center p-2 rounded-sm border-[3px] transition-all ${
                  isSelected
                    ? "border-[#CC2200] bg-[#ffe0dc]"
                    : "border-[#333] bg-white"
                }`}
                data-testid={`button-lineup-face-${i}`}
              >
                <div className="absolute top-1 left-1.5">
                  <span
                    className={`font-oswald text-[10px] font-bold ${
                      isSelected ? "text-[#CC2200]" : "text-[#999]"
                    }`}
                  >
                    {i + 1}
                  </span>
                </div>

                <div className="absolute top-1 right-1.5">
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      isSelected
                        ? "border-[#CC2200] bg-[#CC2200]"
                        : "border-[#ccc] bg-transparent"
                    }`}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5 text-white" />}
                  </div>
                </div>

                <FaceDisplay face={face} displayFn={displayFn} size={90} />
              </button>
            );
          })}
        </div>

        {selected.size === 4 && (
          <div className="mt-4 px-4 max-w-lg mx-auto w-full">
            <button
              onClick={handleConfirm}
              className="w-full bg-[#CC2200] text-white font-oswald font-bold text-base tracking-[0.15em] uppercase py-3 border-[3px] border-[#111] rounded-sm transition-transform active:scale-[0.98]"
              data-testid="button-confirm-lineup"
            >
              CONFIRM SELECTION
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div
          className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#CC2200] text-white font-oswald text-sm tracking-[0.1em] uppercase px-6 py-2 rounded-sm z-50 animate-in slide-in-from-bottom-2"
          data-testid="text-toast"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
