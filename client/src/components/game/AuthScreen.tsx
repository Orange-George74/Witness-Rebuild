import { useState } from "react";
import BedrockAuth from "./BedrockAuth";

interface AuthScreenProps {
  onLoginSuccess: (token: string, refreshToken: string) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <div className="relative flex flex-col min-h-screen w-full" data-testid="auth-screen">
      <picture className="absolute inset-0 z-0">
        <source
          media="(min-width: 768px) and (orientation: landscape)"
          srcSet="/splash.jpg"
        />
        <img
          src="/splash-mobile.jpg"
          alt="Crime scene"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      </picture>

      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80 z-10" />

      <div className="relative z-20 flex flex-col items-center justify-center flex-1 px-6 py-12">
        <div className="flex flex-col items-center gap-6 max-w-md w-full">
          <div className="text-center">
            <h1
              className="font-oswald font-bold text-[#F5C800] text-5xl md:text-7xl tracking-[0.2em] uppercase mb-2"
              style={{ textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}
              data-testid="text-title"
            >
              WITNESS
            </h1>
            <div className="w-20 h-[3px] bg-[#CC2200] mx-auto mb-3" />
            <p
              className="font-special-elite text-white/80 text-sm md:text-base tracking-wider"
              data-testid="text-subtitle"
            >
              FIND THE SUSPECT
            </p>
          </div>

          {!showLogin ? (
            <button
              onClick={() => setShowLogin(true)}
              className="mt-8 bg-[#CC2200] text-white font-oswald font-bold text-lg tracking-[0.15em] uppercase px-10 py-4 border-[3px] border-[#111] rounded-sm transition-transform active:scale-[0.98]"
              style={{ textShadow: "0 1px 3px rgba(0,0,0,0.5)" }}
              data-testid="button-start"
            >
              HELP SOLVE THE CASE
            </button>
          ) : (
            <div className="w-full mt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <BedrockAuth onLoginSuccess={onLoginSuccess} />
            </div>
          )}
        </div>
      </div>

      <div className="relative z-20 text-center pb-4">
        <p className="font-special-elite text-white/30 text-xs tracking-wider">
          A DETECTIVE MEMORY GAME
        </p>
        {import.meta.env.DEV && (
          <button
            onClick={() => onLoginSuccess("dev-token", "dev-refresh")}
            className="mt-2 font-special-elite text-white/20 text-[10px] tracking-wider underline"
            data-testid="button-dev-skip"
          >
            [DEV: Skip Auth]
          </button>
        )}
      </div>
    </div>
  );
}
