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
        return facesLib.generate(overrides, opts) as FaceObject;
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

    const featureKeys = ["hair", "eye", "nose", "mouth", "eyebrow", "beard"] as const;
    const seen: Record<string, Set<number>> = {};
    const options: FeatureOptions = {
      hair: [],
      eye: [],
      nose: [],
      mouth: [],
      eyebrow: [],
      beard: [],
    };

    featureKeys.forEach((k) => (seen[k] = new Set()));

    for (let i = 0; i < 80; i++) {
      const f = fGen();
      if (!f) continue;

      featureKeys.forEach((k) => {
        const feat = f[k];
        if (feat && feat.id !== undefined && !seen[k].has(feat.id)) {
          seen[k].add(feat.id);
          options[k].push({ ...feat });
        }
      });
    }

    featureKeys.forEach((k) => {
      options[k].sort((a, b) => a.id - b.id);
    });

    optsRef.current = options;
    return options;
  }, [fGen]);

  return { ready, fGen, fDisp, collectOptions };
}
