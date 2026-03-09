import { useState } from "react";
import type { FaceObject } from "@/lib/gameTypes";
import { COURTROOM_BACKGROUNDS, pickRandom } from "@/lib/gameConstants";
import FaceDisplay from "./FaceDisplay";

interface Stage3Props {
  verdictFace: FaceObject;
  displayFn: (el: HTMLElement, face: FaceObject) => void;
  onVerdict: (saidYes: boolean) => void;
}

export default function Stage3Courtroom({
  verdictFace,
  displayFn,
  onVerdict,
}: Stage3Props) {
  const [bg] = useState(() => pickRandom(COURTROOM_BACKGROUNDS));

  return (
    <div
      className="flex flex-col flex-1 relative"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      data-testid="stage3-courtroom"
    >
      <div className="absolute inset-0 bg-[#111]/85" />

      <div className="relative z-10 flex flex-col items-center justify-center flex-1 p-6 gap-6">
        <h2
          className="font-oswald font-bold text-[#F5C800] text-xl md:text-2xl tracking-[0.15em] uppercase text-center"
          data-testid="text-courtroom-title"
        >
          IS THIS THE PERPETRATOR?
        </h2>

        <div className="bg-white border-[3px] border-[#111] p-4 rounded-sm shadow-xl">
          <FaceDisplay face={verdictFace} displayFn={displayFn} size={200} />
        </div>

        <div className="flex gap-4 w-full max-w-xs">
          <button
            onClick={() => onVerdict(true)}
            className="flex-1 bg-[#1a6b1a] text-white font-oswald font-bold text-lg tracking-[0.15em] uppercase py-3 border-[3px] border-[#111] rounded-sm transition-transform active:scale-[0.98]"
            data-testid="button-verdict-yes"
          >
            YES
          </button>
          <button
            onClick={() => onVerdict(false)}
            className="flex-1 bg-[#CC2200] text-white font-oswald font-bold text-lg tracking-[0.15em] uppercase py-3 border-[3px] border-[#111] rounded-sm transition-transform active:scale-[0.98]"
            data-testid="button-verdict-no"
          >
            NO
          </button>
        </div>
      </div>
    </div>
  );
}
