import { useState, useEffect, useCallback, useRef } from "react";
import type { FaceObject, FeatureOptions } from "@/lib/gameTypes";

let facesLib: { generate: Function; display: Function } | null = null;
let loadPromise: Promise<typeof facesLib> | null = null;

function loadFaces() {
  if (facesLib) return Promise.resolve(facesLib);
  if (loadPromise) return loadPromise;

  loadPromise = import("facesjs").then((mod) => {
    facesLib = {
      generate: mod.generate,
      display: mod.display,
    };
    return facesLib;
  });

  return loadPromise;
}

export function useFacesJs() {
  const [ready, setReady] = useState(false);
  const optsRef = useRef<FeatureOptions | null>(null);

  useEffect(() => {
    loadFaces().then(() => setReady(true));
  }, []);

  const fGen = useCallback(
    (overrides?: any, opts?: any): FaceObject | null => {
      if (!facesLib) return null;
      try {
        const base = overrides || {};
        const merged = {
          ...base,
          body: { gender: "male", ...(base.body || {}) },
          accessories: { id: "none", ...(base.accessories || {}) },
        };
        return facesLib.generate(merged, opts) as FaceObject;
      } catch (e) {
        console.error("fGen error:", e);
        return null;
      }
    },
    []
  );

  const fDisp = useCallback((el: HTMLElement, face: FaceObject) => {
    if (!facesLib || !el) return;
    try {
      facesLib.display(el, face);
    } catch (e) {
      console.error("fDisp error:", e);
    }
  }, []);

  const collectOptions = useCallback((): FeatureOptions => {
    if (optsRef.current) return optsRef.current;

    const featureKeys = ["hair", "eye", "nose", "mouth", "eyebrow"] as const;
    const seen: Record<string, Set<string>> = {};
    const options: FeatureOptions = {
      hair: [],
      eye: [],
      nose: [],
      mouth: [],
      eyebrow: [],
      facialHair: [],
      glasses: [],
    };

    featureKeys.forEach((k) => (seen[k] = new Set()));
    seen["facialHair"] = new Set();
    seen["glasses"] = new Set();

    for (let i = 0; i < 120; i++) {
      const f = fGen();
      if (!f) continue;

      featureKeys.forEach((k) => {
        const feat = f[k];
        if (feat && feat.id !== undefined) {
          const idStr = String(feat.id);
          if (!seen[k].has(idStr)) {
            seen[k].add(idStr);
            options[k].push({ ...feat });
          }
        }
      });

      if (f.facialHair && f.facialHair.id && f.facialHair.id !== "none") {
        const idStr = String(f.facialHair.id);
        if (!seen["facialHair"].has(idStr)) {
          seen["facialHair"].add(idStr);
          options.facialHair.push({ ...f.facialHair });
        }
      }

      if (f.glasses && f.glasses.id && f.glasses.id !== "none") {
        const idStr = String(f.glasses.id);
        if (!seen["glasses"].has(idStr)) {
          seen["glasses"].add(idStr);
          options.glasses.push({ ...f.glasses });
        }
      }
    }

    featureKeys.forEach((k) => {
      options[k].sort((a, b) => String(a.id).localeCompare(String(b.id)));
    });
    options.facialHair.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    options.glasses.sort((a, b) => String(a.id).localeCompare(String(b.id)));

    optsRef.current = options;
    return options;
  }, [fGen]);

  return { ready, fGen, fDisp, collectOptions };
}
