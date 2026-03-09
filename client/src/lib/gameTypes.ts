export type GameScreen =
  | "auth"
  | "scene_intro"
  | "face_flash"
  | "photofit_builder"
  | "lineup"
  | "courtroom"
  | "outcome";

export interface FaceFeature {
  id: number | string;
  [key: string]: any;
}

export interface FaceBody {
  color: string;
  gender: string;
  [key: string]: any;
}

export interface FaceObject {
  body: FaceBody;
  hair: FaceFeature;
  eye: FaceFeature;
  nose: FaceFeature;
  mouth: FaceFeature;
  eyebrow: FaceFeature;
  facialHair?: FaceFeature;
  glasses?: FaceFeature;
  fatness: number;
  [key: string]: any;
}

export interface FeatureOptions {
  hair: FaceFeature[];
  eye: FaceFeature[];
  nose: FaceFeature[];
  mouth: FaceFeature[];
  eyebrow: FaceFeature[];
  facialHair: FaceFeature[];
  glasses: FaceFeature[];
}

export interface FeatureIndices {
  hair: number;
  eye: number;
  nose: number;
  mouth: number;
  eyebrow: number;
  facialHair: number;
  glasses: number;
  fat: number;
}

export interface UserInfo {
  displayName: string;
  email?: string;
  picture?: string;
}

export interface GameState {
  screen: GameScreen;
  user: UserInfo | null;
  accessToken: string | null;

  suspectFace: FaceObject | null;
  suspectSkin: string;
  suspectHasGlasses: boolean;
  suspectHasBeard: boolean;

  opts: FeatureOptions;
  idx: FeatureIndices;

  lineupFaces: FaceObject[];
  suspectPos: number;
  selected: Set<number>;
  suspectInSel: boolean;

  verdictFace: FaceObject | null;
  verdictIsReal: boolean;

  currentScene: { imageKey: string; title: string; text: string } | null;

  outcomeKey: string | null;
  retryCount: number;
}

export const initialGameState: GameState = {
  screen: "auth",
  user: null,
  accessToken: null,

  suspectFace: null,
  suspectSkin: "WHITE",
  suspectHasGlasses: false,
  suspectHasBeard: false,

  opts: { hair: [], eye: [], nose: [], mouth: [], eyebrow: [], facialHair: [], glasses: [] },
  idx: { hair: 0, eye: 0, nose: 0, mouth: 0, eyebrow: 0, facialHair: 0, glasses: 0, fat: 2 },

  lineupFaces: [],
  suspectPos: -1,
  selected: new Set(),
  suspectInSel: false,

  verdictFace: null,
  verdictIsReal: false,

  currentScene: null,

  outcomeKey: null,
  retryCount: 0,
};
