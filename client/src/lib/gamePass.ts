const PASS_API_BASE = "https://app.orangeweb3.com/api/games/passes";
const TENANT_CODE = import.meta.env.VITE_ORANGE_TENANT_CODE || "orangeid-vrl0Pajht2";

export interface PassStatus {
  valid: boolean;
  secondsRemaining: number;
  endsAt: string | null;
  isGuest: boolean;
}

export function capturePassToken(): string | null {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("pass_token");

  if (token) {
    sessionStorage.setItem("game_pass_token", token);
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete("pass_token");
    window.history.replaceState({}, "", newUrl.pathname + newUrl.search);
    return token;
  }

  return sessionStorage.getItem("game_pass_token");
}

export async function redeemPass(token: string): Promise<PassStatus> {
  try {
    const response = await fetch(`${PASS_API_BASE}/redeem`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tenant_code: TENANT_CODE }),
    });

    if (!response.ok) {
      return { valid: false, secondsRemaining: 0, endsAt: null, isGuest: false };
    }

    const data = await response.json();
    return {
      valid: data.status === "ACTIVE" && data.seconds_remaining > 0,
      secondsRemaining: data.seconds_remaining || 0,
      endsAt: data.ends_at || null,
      isGuest: false,
    };
  } catch {
    return { valid: false, secondsRemaining: 0, endsAt: null, isGuest: false };
  }
}

export async function checkPassStatus(token: string): Promise<PassStatus> {
  try {
    const response = await fetch(
      `${PASS_API_BASE}/status?tenant_code=${TENANT_CODE}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!response.ok) {
      return { valid: false, secondsRemaining: 0, endsAt: null, isGuest: false };
    }

    const data = await response.json();
    return {
      valid: data.status === "ACTIVE" && data.seconds_remaining > 0,
      secondsRemaining: data.seconds_remaining || 0,
      endsAt: data.ends_at || null,
      isGuest: false,
    };
  } catch {
    return { valid: false, secondsRemaining: 0, endsAt: null, isGuest: false };
  }
}

export function computeRemainingSeconds(endsAt: string): number {
  const end = new Date(endsAt).getTime();
  return Math.max(0, Math.floor((end - Date.now()) / 1000));
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function clearPassToken() {
  sessionStorage.removeItem("game_pass_token");
}

export const PURCHASE_URL = `https://app.orangeweb3.com/projects/${TENANT_CODE}`;
