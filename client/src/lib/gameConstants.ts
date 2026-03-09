import { SCENE_IMAGES, LINEUP_BG_IMAGES, COURTROOM_BG_IMAGES } from "./images";

export const CONFIG = {
  bedrockBaseUrl: "https://api.bedrockpassport.com",
  tenantId: import.meta.env.VITE_BEDROCK_TENANT_ID || "",
  subscriptionKey: import.meta.env.VITE_BEDROCK_SUBSCRIPTION_KEY || "",
  authCallbackUrl: typeof window !== "undefined" ? window.location.origin : "",
};

export const SKIN_TONES: Record<string, string> = {
  WHITE: "#FDDBB4",
  ASIAN: "#F0C27F",
  BROWN: "#8D5524",
  BLACK: "#3B1A08",
};

export const SKIN_LABELS = ["WHITE", "ASIAN", "BROWN", "BLACK"] as const;
export type SkinLabel = (typeof SKIN_LABELS)[number];

export const FATNESS_MAP: Record<string, number> = {
  NARROW: 0.1,
  SLIM: 0.3,
  MEDIUM: 0.5,
  WIDE: 0.7,
  ROUND: 0.9,
};

export const FATNESS_LABELS = ["NARROW", "SLIM", "MEDIUM", "WIDE", "ROUND"] as const;

export interface Scene {
  imageKey: string;
  title: string;
  text: string;
}

export const SCENES: Scene[] = [
  { imageKey: "s1-1", title: "Bank Robbery", text: "You were on your morning jog when something caught your eye through the bank window. A figure inside was threatening the teller. As they turned to leave, you got a clear look at their face through the glass." },
  { imageKey: "s1-2", title: "Hit and Run", text: "It was late at night. You were walking home when a car sped through a red light and struck a pedestrian. The driver stopped briefly, looked around in panic, and you saw their face illuminated by the streetlight before they fled." },
  { imageKey: "s1-3", title: "Pharmacy Heist", text: "You were waiting for your prescription at the pharmacy when a masked figure burst in demanding drugs. In the struggle, their mask slipped for just a moment — long enough for you to see their face." },
  { imageKey: "s1-4", title: "Park Mugging", text: "You were sitting on a park bench enjoying the afternoon when you heard a scream. A person snatched a jogger's phone and ran past you. You got a clear look at their face as they sprinted by." },
  { imageKey: "s1-5", title: "Store Burglary", text: "Walking home late, you heard glass shattering. A figure climbed out of a shop window carrying electronics. They looked directly at you under the streetlight before disappearing into the alley." },
  { imageKey: "s1-6", title: "Bag Snatch", text: "You were sitting at an outdoor café when someone rushed past and snatched a woman's handbag from her chair. You looked up just in time to see their face clearly before they vanished into the crowd." },
  { imageKey: "s1-7", title: "Car Theft", text: "You were walking to your car in the parking garage when you heard glass breaking. Someone was breaking into a vehicle two rows away. They looked up, startled, and you saw their face before they ran." },
  { imageKey: "s1-8", title: "Hotel Robbery", text: "You were in your hotel room when you heard shouting from next door. Peering through the peephole, you saw a figure leaving the adjacent room with a bag of valuables. Their face was clearly visible." },
  { imageKey: "s1-9", title: "Warehouse Arson", text: "Walking home through the industrial district, you smelled smoke. A figure ran from a warehouse that was starting to burn. The flames lit up their face as they passed under a security light." },
  { imageKey: "s1-10", title: "Tram Pickpocket", text: "You were on a crowded tram when you noticed someone's hand slip into another passenger's coat pocket. When they pulled out a wallet, they caught your eye. You got a good look at them before the next stop." },
  { imageKey: "s1-11", title: "Jewellery Raid", text: "You were passing a jewellery store when the alarm went off. A figure smashed through the door carrying a display case. They paused to check the street and you locked eyes for a brief moment." },
  { imageKey: "s1-12", title: "Highway Robbery", text: "Stuck in traffic on the highway, you watched as someone forced the truck ahead to stop. The hijacker jumped out, threatened the driver, and you saw their face through your windshield." },
  { imageKey: "s1-13", title: "ATM Attack", text: "You were waiting to use the ATM when someone attacked the person ahead of you, grabbing their cash. The attacker turned and ran past you — their face just inches from yours." },
  { imageKey: "s1-14", title: "Hit and Run", text: "A car ran a red light and struck a pedestrian on the crossing. The driver got out briefly to look, and under the traffic lights you saw their face clearly before they drove off." },
  { imageKey: "s1-15", title: "Corridor Suspect", text: "Returning to your hotel room late at night, someone walked briskly past you in the narrow corridor. They were carrying items that clearly weren't theirs. You saw their face under the hallway lights." },
];

export function getSceneImage(key: string): string | undefined {
  return SCENE_IMAGES[key];
}

export const LINEUP_BACKGROUNDS = LINEUP_BG_IMAGES;

export const COURTROOM_BACKGROUNDS = COURTROOM_BG_IMAGES;

export type OutcomeType = "solved" | "warning" | "wrongful" | "instinct" | "unsolved";

export interface OutcomeInfo {
  banner: string;
  color: string;
  text: string;
  showRealSuspect: boolean;
}

export const OUTCOMES: Record<string, OutcomeInfo> = {
  solved: {
    banner: "CASE SOLVED",
    color: "#1a6b1a",
    text: "Your memory was the key witness we needed.",
    showRealSuspect: false,
  },
  warning: {
    banner: "CLOSE CALL",
    color: "#CC7700",
    text: "You almost convicted an innocent person.",
    showRealSuspect: true,
  },
  wrongful: {
    banner: "WRONG IDENTIFICATION",
    color: "#CC2200",
    text: "Your identification in the lineup was incorrect.",
    showRealSuspect: true,
  },
  instinct_good: {
    banner: "GOOD INSTINCT",
    color: "#1a3a8b",
    text: "Your lineup selection was incorrect.",
    showRealSuspect: true,
  },
  unsolved: {
    banner: "SUSPECT RELEASED",
    color: "#111111",
    text: "They almost walked free — right in front of your eyes.",
    showRealSuspect: false,
  },
  instinct_aware: {
    banner: "GOOD INSTINCT",
    color: "#1a3a8b",
    text: "The real suspect is still out there.",
    showRealSuspect: true,
  },
  case_cold: {
    banner: "CASE GONE COLD",
    color: "#333333",
    text: "After three attempts, your description was not close enough. The suspect remains unidentified.",
    showRealSuspect: true,
  },
};

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
