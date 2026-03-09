import { useState, useCallback, useEffect, useRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { useFacesJs } from "@/hooks/useFacesJs";
import {
  SCENES,
  SKIN_TONES,
  CONFIG,
  pickRandom,
  shuffle,
} from "@/lib/gameConstants";
import type {
  GameScreen,
  GameState,
  FaceObject,
  UserInfo,
  FeatureOptions,
  FeatureIndices,
} from "@/lib/gameTypes";
import { initialGameState } from "@/lib/gameTypes";
import {
  capturePassToken,
  redeemPass,
  checkPassStatus,
  type PassStatus,
  PURCHASE_URL,
} from "@/lib/gamePass";

import AuthScreen from "@/components/game/AuthScreen";
import GameHeader from "@/components/game/GameHeader";
import StageBar from "@/components/game/StageBar";
import Stage1Photofit from "@/components/game/Stage1Photofit";
import PhotofitBuilder from "@/components/game/PhotofitBuilder";
import Stage2Lineup from "@/components/game/Stage2Lineup";
import Stage3Courtroom from "@/components/game/Stage3Courtroom";
import Stage4Outcome from "@/components/game/Stage4Outcome";
import GamePassTimer from "@/components/game/GamePassTimer";

function skinLabelFromColor(color: string): string {
  const c = color?.toUpperCase();
  for (const [label, hex] of Object.entries(SKIN_TONES)) {
    if (hex.toUpperCase() === c) return label;
  }
  return "WHITE";
}

function getCallbackTokens(): { token: string; refreshToken: string } | null {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");
  const refreshToken = params.get("refreshToken");

  if (token && refreshToken) {
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete("token");
    newUrl.searchParams.delete("refreshToken");
    window.history.replaceState({}, "", newUrl.pathname + newUrl.search);
    return { token, refreshToken };
  }

  const hashParams = new URLSearchParams(window.location.hash.replace("#", "?"));
  const hashToken = hashParams.get("token");
  const hashRefresh = hashParams.get("refreshToken");
  if (hashToken && hashRefresh) {
    window.history.replaceState({}, "", window.location.pathname);
    return { token: hashToken, refreshToken: hashRefresh };
  }

  return null;
}

const initialCallbackTokens = getCallbackTokens();
const initialPassToken = capturePassToken();

async function fetchUserApi(token: string): Promise<UserInfo | null> {
  try {
    const res = await fetch(
      `${CONFIG.bedrockBaseUrl}/api/v1/auth/user`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Ocp-Apim-Subscription-Key": CONFIG.subscriptionKey,
        },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const displayName =
      data.displayName ||
      data.name ||
      (data.email ? data.email.split("@")[0] : "Detective");
    return { displayName, email: data.email, picture: data.picture };
  } catch {
    return null;
  }
}

function persistTokens(token: string, refreshToken: string) {
  localStorage.setItem("accessToken", token);
  localStorage.setItem("refreshToken", refreshToken);
  localStorage.setItem(
    "passport-token",
    JSON.stringify({ state: { accessToken: token, refreshToken } })
  );
}

function App() {
  const { ready, fGen, fDisp, collectOptions } = useFacesJs();
  const [state, setState] = useState<GameState>({ ...initialGameState });
  const [pendingAuth, setPendingAuth] = useState<{ user: UserInfo; token: string } | null>(null);
  const [processingCallback, setProcessingCallback] = useState(!!initialCallbackTokens);
  const [passStatus, setPassStatus] = useState<PassStatus | null>(null);
  const [passExpired, setPassExpired] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    if (initialCallbackTokens) {
      setProcessingCallback(true);
      persistTokens(initialCallbackTokens.token, initialCallbackTokens.refreshToken);
      fetchUserApi(initialCallbackTokens.token).then((user) => {
        const u = user || { displayName: "Detective" };
        setPendingAuth({ user: u, token: initialCallbackTokens.token });
        setProcessingCallback(false);
      });
      return;
    }

    const storedToken = localStorage.getItem("accessToken");
    if (storedToken) {
      setProcessingCallback(true);
      fetchUserApi(storedToken).then((user) => {
        if (user) {
          setPendingAuth({ user, token: storedToken });
        } else {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("passport-token");
        }
        setProcessingCallback(false);
      });
    }
  }, []);

  useEffect(() => {
    if (!ready || !pendingAuth) return;

    const startGame = async () => {
      const { user, token } = pendingAuth;

      const passToken = sessionStorage.getItem("game_pass_token");
      if (passToken) {
        const status = await redeemPass(passToken);
        setPassStatus(status);
        if (!status.valid) {
          setPassExpired(true);
        }
      }

      const options = collectOptions();
      const scene = pickRandom(SCENES);
      let suspect = fGen();
      if (!suspect) {
        for (let i = 0; i < 5 && !suspect; i++) {
          suspect = fGen();
        }
        if (!suspect) return;
      }

      setState({
        ...initialGameState,
        screen: "scene_intro",
        user,
        accessToken: token,
        suspectFace: suspect,
        suspectSkin: skinLabelFromColor(suspect.body.color),
        suspectHasGlasses: !!(suspect.glasses && suspect.glasses.id && suspect.glasses.id !== "none"),
        suspectHasBeard: !!(suspect.facialHair && suspect.facialHair.id && suspect.facialHair.id !== "none"),
        currentScene: scene,
        opts: options,
        retryCount: 0,
      });

      setPendingAuth(null);
    };

    startGame();
  }, [ready, pendingAuth, fGen, collectOptions]);

  const startNewCrime = useCallback(
    (user: UserInfo, token: string, opts?: FeatureOptions) => {
      if (!ready) return;

      if (passExpired && !isGuest) {
        return;
      }

      const options = opts || collectOptions();
      const scene = pickRandom(SCENES);
      let suspect = fGen();
      if (!suspect) {
        for (let i = 0; i < 5 && !suspect; i++) {
          suspect = fGen();
        }
        if (!suspect) return;
      }

      setState({
        ...initialGameState,
        screen: "scene_intro",
        user,
        accessToken: token,
        suspectFace: suspect,
        suspectSkin: skinLabelFromColor(suspect.body.color),
        suspectHasGlasses: !!(suspect.glasses && suspect.glasses.id && suspect.glasses.id !== "none"),
        suspectHasBeard: !!(suspect.facialHair && suspect.facialHair.id && suspect.facialHair.id !== "none"),
        currentScene: scene,
        opts: options,
        retryCount: 0,
      });
    },
    [ready, fGen, collectOptions, passExpired, isGuest]
  );

  const handleLoginSuccess = useCallback(
    async (token: string, refreshToken: string) => {
      persistTokens(token, refreshToken);
      let user = await fetchUserApi(token);
      if (!user) {
        user = { displayName: "Detective" };
      }
      if (ready) {
        startNewCrime(user, token);
      } else {
        setPendingAuth({ user, token });
      }
    },
    [ready, startNewCrime]
  );

  const handleGuestPlay = useCallback(() => {
    setIsGuest(true);
    const guestUser: UserInfo = { displayName: "Guest Detective" };
    if (ready) {
      startNewCrime(guestUser, "guest");
    } else {
      setPendingAuth({ user: guestUser, token: "guest" });
    }
  }, [ready, startNewCrime]);

  const handleLogout = useCallback(async () => {
    const token = state.accessToken;
    if (token && token !== "guest") {
      try {
        await fetch(`${CONFIG.bedrockBaseUrl}/api/v1/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }

    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("passport-token");
    localStorage.removeItem("bedrock:accessToken");
    localStorage.removeItem("bedrock:refreshToken");
    sessionStorage.removeItem("bedrock:accessToken");
    sessionStorage.removeItem("bedrock:refreshToken");

    setIsGuest(false);
    setPassStatus(null);
    setPassExpired(false);
    setState({ ...initialGameState });
  }, [state.accessToken]);

  const handleFaceFlashComplete = useCallback(() => {
    setState((prev) => ({ ...prev, screen: "photofit_builder" }));
  }, []);

  const handlePhotofitSubmit = useCallback(
    (score: number, maxScore: number, builderFace: FaceObject) => {
      if (score === -1) {
        setState((prev) => {
          const newRetryCount = prev.retryCount + 1;
          if (newRetryCount >= 3) {
            return {
              ...prev,
              screen: "outcome",
              outcomeKey: "case_cold",
              verdictFace: prev.suspectFace,
              verdictIsReal: false,
              retryCount: newRetryCount,
            };
          }
          return {
            ...prev,
            screen: "face_flash",
            retryCount: newRetryCount,
          };
        });
        return;
      }

      const suspect = state.suspectFace!;
      const relatives: FaceObject[] = [];

      for (let i = 0; i < 7; i++) {
        const rel = fGen(undefined, { relative: suspect });
        if (rel) relatives.push(rel);
      }

      while (relatives.length < 7) {
        const f = fGen();
        if (f) relatives.push(f);
      }

      const allFaces = [...relatives, suspect];
      const shuffled = shuffle(allFaces);
      const suspectPos = shuffled.indexOf(suspect);

      setState((prev) => ({
        ...prev,
        screen: "lineup",
        lineupFaces: shuffled,
        suspectPos,
        selected: new Set(),
      }));
    },
    [state.suspectFace, fGen]
  );

  const handleLineupConfirm = useCallback(
    (selected: Set<number>, suspectInSel: boolean) => {
      const suspect = state.suspectFace!;

      let verdictFace: FaceObject;
      let verdictIsReal: boolean;

      if (suspectInSel) {
        if (Math.random() < 0.7) {
          verdictFace = suspect;
          verdictIsReal = true;
        } else {
          const decoy = fGen(undefined, { relative: suspect });
          verdictFace = decoy || suspect;
          verdictIsReal = false;
        }
      } else {
        const decoy = fGen(undefined, { relative: suspect });
        verdictFace = decoy || suspect;
        verdictIsReal = false;
      }

      setState((prev) => ({
        ...prev,
        screen: "courtroom",
        selected,
        suspectInSel,
        verdictFace,
        verdictIsReal,
      }));
    },
    [state.suspectFace, fGen]
  );

  const handleVerdict = useCallback(
    (saidYes: boolean) => {
      const { verdictIsReal, suspectInSel } = state;
      let outcomeKey: string;

      if (verdictIsReal && saidYes) {
        outcomeKey = "solved";
      } else if (!verdictIsReal && suspectInSel && saidYes) {
        outcomeKey = "warning";
      } else if (!verdictIsReal && !suspectInSel && saidYes) {
        outcomeKey = "wrongful";
      } else if (!verdictIsReal && !suspectInSel && !saidYes) {
        outcomeKey = "instinct_good";
      } else if (verdictIsReal && !saidYes) {
        outcomeKey = "unsolved";
      } else {
        outcomeKey = "instinct_aware";
      }

      setState((prev) => ({ ...prev, screen: "outcome", outcomeKey }));
    },
    [state.verdictIsReal, state.suspectInSel]
  );

  const handlePassExpired = useCallback(() => {
    setPassExpired(true);
  }, []);

  const handleNewCrime = useCallback(() => {
    if (passExpired && !isGuest) {
      return;
    }

    if (state.user && state.accessToken) {
      const passToken = sessionStorage.getItem("game_pass_token");
      if (passToken && !isGuest) {
        checkPassStatus(passToken).then((status) => {
          setPassStatus(status);
          if (status.valid) {
            startNewCrime(state.user!, state.accessToken!, state.opts);
          } else {
            setPassExpired(true);
          }
        });
      } else {
        startNewCrime(state.user, state.accessToken, state.opts);
      }
    }
  }, [state.user, state.accessToken, state.opts, startNewCrime, passExpired, isGuest]);

  if (processingCallback || (pendingAuth && !ready)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#111]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-[#F5C800] border-t-transparent rounded-full animate-spin" />
          <p className="font-oswald text-[#F5C800] text-sm tracking-[0.15em] uppercase">
            SIGNING IN...
          </p>
        </div>
      </div>
    );
  }

  if (!ready && state.screen !== "auth") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#111]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-3 border-[#F5C800] border-t-transparent rounded-full animate-spin" />
          <p className="font-oswald text-[#F5C800] text-sm tracking-[0.15em] uppercase">
            LOADING...
          </p>
        </div>
      </div>
    );
  }

  if (state.screen === "auth") {
    return (
      <AuthScreen
        onLoginSuccess={handleLoginSuccess}
        onGuestPlay={handleGuestPlay}
        hasPass={!!initialPassToken}
      />
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#111]">
      <div className="flex flex-col min-h-screen max-w-[500px] mx-auto w-full border-x-[4px] border-[#111] bg-[#F5F0E0] relative">
        <GameHeader
          user={state.user}
          onLogout={handleLogout}
          timerSlot={
            passStatus?.endsAt ? (
              <GamePassTimer endsAt={passStatus.endsAt} onExpired={handlePassExpired} />
            ) : null
          }
        />
        <StageBar screen={state.screen} />

        <div className="flex flex-col flex-1 overflow-hidden">
          {passExpired && !isGuest && state.screen === "outcome" && (
            <div className="bg-[#CC2200]/20 border-b border-[#CC2200] px-4 py-3 text-center">
              <p className="font-oswald text-[#CC2200] text-xs tracking-[0.1em] uppercase">
                GAME PASS EXPIRED
              </p>
              <a
                href={PURCHASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-oswald text-[#F5C800] text-xs tracking-[0.1em] uppercase underline mt-1 inline-block"
                data-testid="link-buy-pass"
              >
                GET ANOTHER PASS
              </a>
            </div>
          )}

          {state.screen === "scene_intro" && state.currentScene && state.suspectFace && (
            <Stage1Photofit
              scene={state.currentScene}
              suspectFace={state.suspectFace}
              displayFn={fDisp}
              retryCount={state.retryCount}
              onPhaseComplete={handleFaceFlashComplete}
            />
          )}

          {state.screen === "face_flash" && state.suspectFace && (
            <Stage1Photofit
              key="flash-retry"
              scene={state.currentScene!}
              suspectFace={state.suspectFace}
              displayFn={fDisp}
              retryCount={state.retryCount}
              onPhaseComplete={handleFaceFlashComplete}
              startAtFlash
            />
          )}

          {state.screen === "photofit_builder" && state.suspectFace && (
            <PhotofitBuilder
              suspectFace={state.suspectFace}
              opts={state.opts}
              initialIdx={state.idx}
              retryCount={state.retryCount}
              generateFn={fGen}
              displayFn={fDisp}
              onSubmit={handlePhotofitSubmit}
            />
          )}

          {state.screen === "lineup" && state.lineupFaces.length > 0 && (
            <Stage2Lineup
              lineupFaces={state.lineupFaces}
              suspectPos={state.suspectPos}
              displayFn={fDisp}
              onConfirm={handleLineupConfirm}
            />
          )}

          {state.screen === "courtroom" && state.verdictFace && (
            <Stage3Courtroom
              verdictFace={state.verdictFace}
              displayFn={fDisp}
              onVerdict={handleVerdict}
            />
          )}

          {state.screen === "outcome" &&
            state.outcomeKey &&
            state.verdictFace &&
            state.suspectFace && (
              <Stage4Outcome
                outcomeKey={state.outcomeKey}
                verdictFace={state.verdictFace}
                suspectFace={state.suspectFace}
                displayFn={fDisp}
                onNewCrime={handleNewCrime}
              />
            )}
        </div>
      </div>
      <Toaster />
    </div>
  );
}

export default App;
