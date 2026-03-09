import { useState, useEffect, useRef, useCallback } from "react";
import type { FaceObject } from "@/lib/gameTypes";
import { getSceneImage } from "@/lib/gameConstants";
import FaceDisplay from "./FaceDisplay";

interface Stage1Props {
  scene: { imageKey: string; title: string; text: string };
  suspectFace: FaceObject;
  displayFn: (el: HTMLElement, face: FaceObject) => void;
  retryCount: number;
  onPhaseComplete: () => void;
}

interface Stage1ExtProps extends Stage1Props {
  startAtFlash?: boolean;
}

export default function Stage1Photofit({
  scene,
  suspectFace,
  displayFn,
  retryCount,
  onPhaseComplete,
  startAtFlash = false,
}: Stage1ExtProps) {
  const [phase, setPhase] = useState<"intro" | "flash">(startAtFlash ? "flash" : "intro");
  const [displayedText, setDisplayedText] = useState("");
  const [textComplete, setTextComplete] = useState(false);
  const [countdown, setCountdown] = useState(retryCount > 0 ? 1.5 : 2.0);
  const [shutterFlash, setShutterFlash] = useState(false);
  const timerRef = useRef<number | null>(null);
  const typewriterRef = useRef<number | null>(null);
  const skippedRef = useRef(false);

  const flashDuration = retryCount > 0 ? 1.5 : 2.0;

  useEffect(() => {
    if (phase !== "intro") return;

    let i = 0;
    const text = scene.text;

    typewriterRef.current = window.setInterval(() => {
      if (skippedRef.current) return;
      i++;
      setDisplayedText(text.slice(0, i));
      if (i >= text.length) {
        if (typewriterRef.current) clearInterval(typewriterRef.current);
        setTextComplete(true);
      }
    }, 30);

    return () => {
      if (typewriterRef.current) clearInterval(typewriterRef.current);
    };
  }, [phase, scene.text]);

  useEffect(() => {
    if (!textComplete && !skippedRef.current) return;
    if (phase !== "intro") return;

    const delay = skippedRef.current ? 900 : 1500;
    const t = window.setTimeout(() => {
      setPhase("flash");
    }, delay);

    return () => clearTimeout(t);
  }, [textComplete, phase]);

  const skipTypewriter = useCallback(() => {
    if (phase !== "intro" || skippedRef.current) return;
    skippedRef.current = true;
    if (typewriterRef.current) clearInterval(typewriterRef.current);
    setDisplayedText(scene.text);
    setTextComplete(true);
  }, [phase, scene.text]);

  useEffect(() => {
    if (phase !== "flash") return;

    setShutterFlash(true);
    const flashTimeout = setTimeout(() => setShutterFlash(false), 200);

    let remaining = flashDuration;
    setCountdown(remaining);

    timerRef.current = window.setInterval(() => {
      remaining = Math.round((remaining - 0.1) * 10) / 10;
      setCountdown(remaining);
      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        setShutterFlash(true);
        setTimeout(() => {
          setShutterFlash(false);
          onPhaseComplete();
        }, 200);
      }
    }, 100);

    return () => {
      clearTimeout(flashTimeout);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, flashDuration, onPhaseComplete]);

  if (phase === "intro") {
    return (
      <div
        className="flex flex-col flex-1 cursor-pointer"
        onClick={skipTypewriter}
        data-testid="stage1-intro"
      >
        <div className="relative w-full h-48 md:h-64 flex-shrink-0">
          {getSceneImage(scene.imageKey) ? (
            <img
              src={getSceneImage(scene.imageKey)}
              alt={scene.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-[#222] to-[#111]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#F5F0E0]" />
          <div className="absolute bottom-3 left-4 right-4">
            <h2
              className="font-oswald font-bold text-white text-xl md:text-2xl uppercase tracking-[0.1em] drop-shadow-lg"
              data-testid="text-scene-title"
            >
              {scene.title}
            </h2>
          </div>
        </div>

        <div className="flex-1 px-5 py-6 bg-[#F5F0E0]">
          <div className="max-w-md mx-auto">
            <div className="border-l-[3px] border-[#CC2200] pl-4">
              <p
                className="font-special-elite text-[#111] text-sm md:text-base leading-relaxed min-h-[100px]"
                data-testid="text-narrative"
              >
                {displayedText}
                {!textComplete && (
                  <span className="inline-block w-[2px] h-[1em] bg-[#CC2200] ml-[2px] animate-pulse align-middle" />
                )}
              </p>
            </div>
            {!textComplete && (
              <p className="font-special-elite text-[#999] text-xs mt-4 text-center animate-pulse">
                TAP TO SKIP
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center flex-1 bg-[#111] relative" data-testid="stage1-flash">
      {shutterFlash && (
        <div className="absolute inset-0 bg-white z-50 animate-shutter pointer-events-none" />
      )}

      <div className="flex flex-col items-center gap-6">
        <div className="bg-white p-4 rounded-sm shadow-lg">
          <FaceDisplay face={suspectFace} displayFn={displayFn} size={220} />
        </div>

        <div className="text-center">
          <p
            className="font-oswald font-bold text-[#F5C800] text-3xl tracking-[0.15em]"
            data-testid="text-countdown"
          >
            {countdown.toFixed(1)} SECONDS
          </p>
          <p className="font-special-elite text-gray-400 text-xs mt-2 tracking-wider">
            MEMORIZE THIS FACE
          </p>
        </div>
      </div>
    </div>
  );
}
