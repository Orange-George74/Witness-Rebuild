import type { GameScreen } from "@/lib/gameTypes";

interface StageBarProps {
  screen: GameScreen;
}

const stages = [
  { key: "photofit", label: "PHOTOFIT", screens: ["scene_intro", "face_flash", "photofit_builder"] },
  { key: "lineup", label: "LINEUP", screens: ["lineup"] },
  { key: "courtroom", label: "COURTROOM", screens: ["courtroom", "outcome"] },
];

export default function StageBar({ screen }: StageBarProps) {
  if (screen === "auth") return null;

  const currentStageIdx = stages.findIndex((s) => s.screens.includes(screen));

  return (
    <div
      className="bg-[#111] flex items-center justify-center gap-1 px-3 py-2 border-b border-[#333]"
      data-testid="stage-bar"
    >
      {stages.map((stage, i) => {
        const isDone = i < currentStageIdx;
        const isActive = i === currentStageIdx;

        return (
          <div key={stage.key} className="flex items-center">
            {i > 0 && (
              <div
                className={`w-6 h-[2px] mx-1 ${
                  isDone ? "bg-[#F5C800]" : "bg-[#333]"
                }`}
              />
            )}
            <span
              className={`font-oswald text-[10px] md:text-xs tracking-[0.1em] uppercase px-2 py-1 rounded-sm transition-colors ${
                isDone
                  ? "text-[#F5C800] opacity-60"
                  : isActive
                  ? "text-[#F5C800] border border-[#F5C800]/30"
                  : "text-gray-600"
              }`}
              data-testid={`stage-${stage.key}`}
            >
              {stage.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
