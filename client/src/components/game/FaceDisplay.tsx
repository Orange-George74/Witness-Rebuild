import { useEffect, useRef } from "react";
import type { FaceObject } from "@/lib/gameTypes";

interface FaceDisplayProps {
  face: FaceObject | null;
  displayFn: (el: HTMLElement, face: FaceObject) => void;
  size?: number;
  className?: string;
}

export default function FaceDisplay({ face, displayFn, size = 200, className = "" }: FaceDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && face) {
      containerRef.current.innerHTML = "";
      try {
        displayFn(containerRef.current, face);
        const svg = containerRef.current.querySelector("svg");
        if (svg) {
          svg.setAttribute("width", String(size));
          svg.setAttribute("height", String(size));
        }
      } catch (e) {
        console.error("FaceDisplay error:", e);
      }
    }
  }, [face, displayFn, size]);

  return (
    <div
      ref={containerRef}
      className={`flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      data-testid="face-display"
    />
  );
}
