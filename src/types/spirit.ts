export type Personality = "gentle" | "playful" | "melancholy" | "mysterious";
export type NeedType = "listening" | "gift" | "song" | "companion" | "memory";
export type TimeOfDay = "dawn" | "day" | "dusk" | "night";
export type Weather = "clear" | "rain" | "fog" | "storm" | "fullMoon";
export type GrowthStage = "seed" | "sprout" | "growing" | "flower" | "tree";

export interface StoryFragment {
  id: string;
  text: string;
  unlockedAt: number;
  memoryHint?: string;
  isUnlocked: boolean;
}

export interface Need {
  type: NeedType;
  requirement: string;
  completed: boolean;
}

export interface MemoryScene {
  id: string;
  title: string;
  description: string;
  worldChange: WorldChange;
  animationType: "lighthouse" | "garden" | "music" | "reunion";
  musicTheme: string;
}

export interface WorldChange {
  type: "addStructure" | "addNature" | "addLight" | "addColor";
  element: string;
  position?: { x: number; y: number };
  effect: string;
}

export interface Spirit {
  id: string;
  name: string;
  personality: Personality;
  storyFragments: StoryFragment[];
  favoriteTime: TimeOfDay[];
  favoriteWeather?: Weather[];
  melody: string[]; // Note names like ['C4', 'E4', 'G4']
  needs: Need;
  isCollected: boolean;
  isHelped: boolean;
  relationshipLevel: number;
  sanctuarySpot?: number;
  memoryScene?: MemoryScene;
  connections?: string[];
}
