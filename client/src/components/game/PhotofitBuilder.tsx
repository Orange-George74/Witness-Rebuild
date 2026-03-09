import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FaceObject, FeatureOptions, FeatureIndices } from "@/lib/gameTypes";
import { SKIN_TONES, SKIN_LABELS, FATNESS_MAP, FATNESS_LABELS, type SkinLabel } from "@/lib/gameConstants";
import FaceDisplay from "./FaceDisplay";

const HAIR_COLORS: Record<string, string> = {
  "BLACK": "#0f0902",
  "DARK BROWN": "#1c1008",
  "BROWN": "#3D2314",
  "AUBURN": "#5A3825",
  "RED": "#B55239",
  "GINGER": "#CC9966",
  "BLONDE": "#D7BF91",
  "LIGHT": "#e9c67b",
  "CHARCOAL": "#272421",
  "CHESTNUT": "#2C1608",
};

const HAIR_COLOR_LABELS = Object.keys(HAIR_COLORS);

interface PhotofitBuilderProps {
  suspectFace: FaceObject;
  opts: FeatureOptions;
  initialIdx: FeatureIndices;
  retryCount: number;
  generateFn: (overrides?: any, opts?: any) => FaceObject | null;
  displayFn: (el: HTMLElement, face: FaceObject) => void;
  onSubmit: (score: number, maxScore: number, builderFace: FaceObject) => void;
}

function skinLabelFromColor(color: string): SkinLabel {
  const c = color?.toUpperCase();
  for (const [label, hex] of Object.entries(SKIN_TONES)) {
    if (hex.toUpperCase() === c) return label as SkinLabel;
  }
  return "WHITE";
}

function hasGlasses(face: FaceObject): boolean {
  return !!(face.glasses && face.glasses.id && face.glasses.id !== "none");
}

function hasBeard(face: FaceObject): boolean {
  return !!(face.facialHair && face.facialHair.id && face.facialHair.id !== "none");
}

function closestHairColorLabel(color: string): string {
  if (!color) return "BLACK";
  const c = color.toLowerCase();
  for (const [label, hex] of Object.entries(HAIR_COLORS)) {
    if (hex.toLowerCase() === c) return label;
  }
  return "BLACK";
}

function ensureSuspectInOptions(opts: FeatureOptions, suspect: FaceObject): FeatureOptions {
  const result = { ...opts };

  const featureKeys = ["hair", "eye", "nose", "mouth", "eyebrow"] as const;
  for (const key of featureKeys) {
    const sVal = suspect[key];
    if (sVal && sVal.id !== undefined) {
      const found = result[key].some((o) => String(o.id) === String(sVal.id));
      if (!found) {
        result[key] = [...result[key], { ...sVal }];
        result[key].sort((a, b) => String(a.id).localeCompare(String(b.id)));
      }
    }
  }

  if (hasGlasses(suspect) && suspect.glasses) {
    const found = result.glasses.some((o) => String(o.id) === String(suspect.glasses!.id));
    if (!found) {
      result.glasses = [...result.glasses, { ...suspect.glasses }];
      result.glasses.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    }
  }

  if (hasBeard(suspect) && suspect.facialHair) {
    const found = result.facialHair.some((o) => String(o.id) === String(suspect.facialHair!.id));
    if (!found) {
      result.facialHair = [...result.facialHair, { ...suspect.facialHair }];
      result.facialHair.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    }
  }

  return result;
}

export default function PhotofitBuilder({
  suspectFace,
  opts: rawOpts,
  initialIdx,
  retryCount,
  generateFn,
  displayFn,
  onSubmit,
}: PhotofitBuilderProps) {
  const opts = useMemo(() => ensureSuspectInOptions(rawOpts, suspectFace), [rawOpts, suspectFace]);
  const attemptsRemaining = 3 - retryCount;
  const [skin, setSkin] = useState<SkinLabel>("WHITE");
  const [hairColor, setHairColor] = useState("BLACK");
  const [glasses, setGlasses] = useState(false);
  const [beard, setBeard] = useState(false);
  const [idx, setIdx] = useState<FeatureIndices>({ ...initialIdx });
  const [resultMsg, setResultMsg] = useState<{ text: string; pass: boolean } | null>(null);
  const submittedRef = useRef(false);
  const [baseFace, setBaseFace] = useState<FaceObject | null>(null);

  useEffect(() => {
    if (!baseFace) {
      let face: FaceObject | null = null;
      for (let i = 0; i < 10 && !face; i++) {
        face = generateFn();
      }
      if (face) setBaseFace(face);
    }
  }, [generateFn, baseFace]);

  const builderFace = useMemo((): FaceObject | null => {
    if (!baseFace) return null;

    const face: FaceObject = {
      ...baseFace,
      body: {
        ...baseFace.body,
        color: SKIN_TONES[skin],
      },
      fatness: FATNESS_MAP[FATNESS_LABELS[idx.fat]],
    };

    if (opts.hair[idx.hair]) {
      face.hair = { ...opts.hair[idx.hair], color: HAIR_COLORS[hairColor] };
    } else {
      face.hair = { ...baseFace.hair, color: HAIR_COLORS[hairColor] };
    }

    if (opts.eye[idx.eye]) face.eye = { ...opts.eye[idx.eye] };
    if (opts.nose[idx.nose]) face.nose = { ...opts.nose[idx.nose] };
    if (opts.mouth[idx.mouth]) face.mouth = { ...opts.mouth[idx.mouth] };
    if (opts.eyebrow[idx.eyebrow]) face.eyebrow = { ...opts.eyebrow[idx.eyebrow] };

    if (glasses && opts.glasses.length > 0) {
      face.glasses = { ...opts.glasses[idx.glasses] };
    } else {
      face.glasses = { id: "none" };
    }

    if (beard && opts.facialHair.length > 0) {
      face.facialHair = { ...opts.facialHair[idx.facialHair] };
    } else {
      face.facialHair = { id: "none" };
    }

    return face;
  }, [skin, hairColor, glasses, beard, idx, opts, baseFace]);

  const cycleFeature = useCallback(
    (feature: keyof FeatureIndices, dir: number) => {
      setIdx((prev) => {
        let len: number;
        if (feature === "fat") {
          len = FATNESS_LABELS.length;
        } else if (feature === "facialHair") {
          len = opts.facialHair.length;
        } else if (feature === "glasses") {
          len = opts.glasses.length;
        } else {
          const arr = opts[feature as keyof FeatureOptions];
          if (!arr) return prev;
          len = arr.length;
        }
        if (len === 0) return prev;
        const next = (prev[feature] + dir + len) % len;
        return { ...prev, [feature]: next };
      });
    },
    [opts]
  );

  const calcScore = useCallback((): number => {
    if (!builderFace || !suspectFace) return 0;

    let score = 0;

    const suspSkin = skinLabelFromColor(suspectFace.body.color);
    if (skin === suspSkin) score += 3;

    const suspHasGlasses = hasGlasses(suspectFace);
    if (glasses === suspHasGlasses) score += 3;

    const suspHasBeard = hasBeard(suspectFace);
    if (beard === suspHasBeard) score += 3;

    if (builderFace.hair?.id === suspectFace.hair?.id) score += 3;

    const suspHairColor = closestHairColorLabel(suspectFace.hair?.color);
    if (hairColor === suspHairColor) score += 2;

    if (glasses && suspHasGlasses && builderFace.glasses?.id === suspectFace.glasses?.id) score += 2;
    if (beard && suspHasBeard && builderFace.facialHair?.id === suspectFace.facialHair?.id) score += 2;

    if (builderFace.eye?.id === suspectFace.eye?.id) score += 1;
    if (builderFace.nose?.id === suspectFace.nose?.id) score += 1;
    if (builderFace.mouth?.id === suspectFace.mouth?.id) score += 1;
    if (builderFace.eyebrow?.id === suspectFace.eyebrow?.id) score += 1;

    const builderFat = Math.round(builderFace.fatness * 4) / 4;
    const suspFat = Math.round(suspectFace.fatness * 4) / 4;
    if (builderFat === suspFat) score += 1;

    return score;
  }, [builderFace, suspectFace, skin, glasses, beard, hairColor]);

  const maxScore = 23;

  const handleSubmit = useCallback(() => {
    if (submittedRef.current || !builderFace) return;
    submittedRef.current = true;

    const score = calcScore();
    const pct = Math.round((score / maxScore) * 100);
    const pass = pct >= 50;

    if (pass) {
      setResultMsg({
        text: `PHOTOFIT MATCH: ${pct}% — Proceeding to lineup...`,
        pass: true,
      });
      setTimeout(() => {
        onSubmit(score, maxScore, builderFace);
      }, 1600);
    } else {
      const remaining = attemptsRemaining - 1;
      const retryText = remaining > 0
        ? `Your description does not match (${pct}%). ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
        : `Your description does not match (${pct}%). No attempts remaining.`;
      setResultMsg({
        text: retryText,
        pass: false,
      });
    }
  }, [calcScore, builderFace, onSubmit, attemptsRemaining]);

  const handleRetry = useCallback(() => {
    submittedRef.current = false;
    setResultMsg(null);
    setSkin("WHITE");
    setHairColor("BLACK");
    setGlasses(false);
    setBeard(false);
    setBaseFace(null);
    setIdx({ hair: 0, eye: 0, nose: 0, mouth: 0, eyebrow: 0, facialHair: 0, glasses: 0, fat: 2 });
    onSubmit(-1, maxScore, builderFace!);
  }, [onSubmit, builderFace]);

  const featureLabel = (feature: keyof FeatureOptions, index: number): string => {
    const arr = opts[feature];
    if (!arr || arr.length === 0) return "---";
    const item = arr[index];
    if (!item) return "---";
    const id = String(item.id);
    if (id.length > 10) return id.substring(0, 10) + "…";
    return id;
  };

  return (
    <div className="flex flex-col flex-1 bg-[#F5F0E0] overflow-y-auto" data-testid="photofit-builder">
      <div className="flex flex-col items-center gap-4 p-4 w-full">
        <div className="flex flex-col items-center gap-3 flex-shrink-0">
          <div className="bg-white border-[3px] border-[#111] p-3 rounded-sm">
            <FaceDisplay face={builderFace} displayFn={displayFn} size={160} />
          </div>
          <div className="bg-[#111] text-[#F5C800] font-oswald text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 text-center rounded-sm">
            FACE HIDDEN — BUILD FROM MEMORY
          </div>
          <div
            className="font-oswald text-[10px] tracking-[0.1em] uppercase text-[#CC2200] text-center"
            data-testid="text-attempts"
          >
            ATTEMPT {retryCount + 1} OF 3
          </div>
        </div>

        <div className="flex flex-col gap-2.5 w-full max-w-sm">
          <ControlRow label="SKIN TONE">
            {SKIN_LABELS.map((s) => (
              <button
                key={s}
                onClick={() => setSkin(s)}
                className={`w-7 h-7 rounded-full border-[3px] transition-all ${
                  skin === s
                    ? "border-[#F5C800] scale-110"
                    : "border-[#333]"
                }`}
                style={{ backgroundColor: SKIN_TONES[s] }}
                title={s}
                data-testid={`button-skin-${s.toLowerCase()}`}
              />
            ))}
          </ControlRow>

          <CycleRow
            label="HAIR"
            value={featureLabel("hair", idx.hair)}
            onPrev={() => cycleFeature("hair", -1)}
            onNext={() => cycleFeature("hair", 1)}
            testId="hair"
          />

          <ControlRow label="HAIR COLOR">
            <div className="flex items-center gap-1 flex-wrap">
              {HAIR_COLOR_LABELS.map((c) => (
                <button
                  key={c}
                  onClick={() => setHairColor(c)}
                  className={`w-5 h-5 rounded-full border-[2px] transition-all ${
                    hairColor === c
                      ? "border-[#F5C800] scale-110"
                      : "border-[#555]"
                  }`}
                  style={{ backgroundColor: HAIR_COLORS[c] }}
                  title={c}
                  data-testid={`button-haircolor-${c.toLowerCase().replace(/\s/g, "-")}`}
                />
              ))}
            </div>
          </ControlRow>

          <CycleRow
            label="EYES"
            value={featureLabel("eye", idx.eye)}
            onPrev={() => cycleFeature("eye", -1)}
            onNext={() => cycleFeature("eye", 1)}
            testId="eye"
          />

          <CycleRow
            label="NOSE"
            value={featureLabel("nose", idx.nose)}
            onPrev={() => cycleFeature("nose", -1)}
            onNext={() => cycleFeature("nose", 1)}
            testId="nose"
          />

          <CycleRow
            label="MOUTH"
            value={featureLabel("mouth", idx.mouth)}
            onPrev={() => cycleFeature("mouth", -1)}
            onNext={() => cycleFeature("mouth", 1)}
            testId="mouth"
          />

          <CycleRow
            label="EYEBROWS"
            value={featureLabel("eyebrow", idx.eyebrow)}
            onPrev={() => cycleFeature("eyebrow", -1)}
            onNext={() => cycleFeature("eyebrow", 1)}
            testId="eyebrow"
          />

          <CycleRow
            label="FACE SHAPE"
            value={FATNESS_LABELS[idx.fat]}
            onPrev={() => cycleFeature("fat", -1)}
            onNext={() => cycleFeature("fat", 1)}
            testId="fat"
          />

          <ControlRow label="GLASSES">
            <ToggleButton
              active={glasses}
              onClick={() => setGlasses(true)}
              testId="button-glasses-yes"
            >
              YES
            </ToggleButton>
            <ToggleButton
              active={!glasses}
              onClick={() => setGlasses(false)}
              testId="button-glasses-no"
            >
              NO
            </ToggleButton>
          </ControlRow>

          {glasses && opts.glasses.length > 0 && (
            <CycleRow
              label="STYLE"
              value={featureLabel("glasses", idx.glasses)}
              onPrev={() => cycleFeature("glasses", -1)}
              onNext={() => cycleFeature("glasses", 1)}
              testId="glasses"
            />
          )}

          <ControlRow label="FACIAL HAIR">
            <ToggleButton
              active={beard}
              onClick={() => setBeard(true)}
              testId="button-beard-yes"
            >
              YES
            </ToggleButton>
            <ToggleButton
              active={!beard}
              onClick={() => setBeard(false)}
              testId="button-beard-no"
            >
              NO
            </ToggleButton>
          </ControlRow>

          {beard && opts.facialHair.length > 0 && (
            <CycleRow
              label="STYLE"
              value={featureLabel("facialHair", idx.facialHair)}
              onPrev={() => cycleFeature("facialHair", -1)}
              onNext={() => cycleFeature("facialHair", 1)}
              testId="facialHair"
            />
          )}
        </div>
      </div>

      {resultMsg && (
        <div
          className={`mx-4 mb-3 p-3 rounded-sm text-center font-special-elite text-sm ${
            resultMsg.pass
              ? "bg-[#1a6b1a]/20 border border-[#1a6b1a] text-[#1a6b1a]"
              : "bg-[#CC2200]/20 border border-[#CC2200] text-[#CC2200]"
          }`}
          data-testid="text-result"
        >
          {resultMsg.text}
          {!resultMsg.pass && (
            <button
              onClick={handleRetry}
              className="block mx-auto mt-2 bg-[#CC2200] text-white font-oswald text-xs tracking-[0.1em] uppercase px-6 py-2 border-[2px] border-[#111] rounded-sm"
              data-testid="button-retry"
            >
              {attemptsRemaining > 1 ? "TRY AGAIN" : "CASE CLOSED"}
            </button>
          )}
        </div>
      )}

      {!resultMsg && (
        <div className="px-4 pb-4 flex flex-col gap-2">
          <button
            onClick={handleSubmit}
            className="w-full bg-[#CC2200] text-white font-oswald font-bold text-base tracking-[0.15em] uppercase py-3 border-[3px] border-[#111] rounded-sm transition-transform active:scale-[0.98]"
            data-testid="button-submit-photofit"
          >
            SUBMIT PHOTOFIT
          </button>
          {import.meta.env.DEV && (
            <button
              onClick={() => {
                if (builderFace) onSubmit(maxScore, maxScore, builderFace);
              }}
              className="w-full text-[#999] font-special-elite text-[10px] tracking-wider underline"
              data-testid="button-dev-pass"
            >
              [DEV: Force Pass]
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ControlRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-oswald text-[10px] text-[#111] tracking-[0.1em] uppercase w-20 flex-shrink-0">
        {label}
      </span>
      <div className="flex items-center gap-1.5 flex-1 min-w-0">{children}</div>
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  children,
  testId,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  testId: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`font-oswald text-[10px] tracking-[0.08em] uppercase px-3 py-1.5 border-[2px] rounded-sm transition-colors ${
        active
          ? "bg-[#111] text-[#F5C800] border-[#111]"
          : "bg-transparent text-[#111] border-[#999]"
      }`}
      data-testid={testId}
    >
      {children}
    </button>
  );
}

function CycleRow({
  label,
  value,
  onPrev,
  onNext,
  testId,
}: {
  label: string;
  value: string;
  onPrev: () => void;
  onNext: () => void;
  testId: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="font-oswald text-[10px] text-[#111] tracking-[0.1em] uppercase w-20 flex-shrink-0">
        {label}
      </span>
      <div className="flex items-center gap-1 flex-1 min-w-0">
        <button
          onClick={onPrev}
          className="w-7 h-7 flex items-center justify-center border-[2px] border-[#333] rounded-sm text-[#111] flex-shrink-0"
          data-testid={`button-${testId}-prev`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span
          className="font-oswald text-[10px] text-[#111] tracking-[0.08em] uppercase flex-1 text-center truncate"
          data-testid={`text-${testId}-value`}
        >
          {value}
        </span>
        <button
          onClick={onNext}
          className="w-7 h-7 flex items-center justify-center border-[2px] border-[#333] rounded-sm text-[#111] flex-shrink-0"
          data-testid={`button-${testId}-next`}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
