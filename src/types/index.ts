export type {
  Personality,
  NeedType,
  TimeOfDay,
  Weather,
  GrowthStage,
  StoryFragment,
  Need,
  MemoryScene,
  WorldChange,
  Spirit,
} from "./spirit";

export type {
  NoteName,
  MusicalNote,
  Melody,
  MelodyEffect,
} from "./music";

export type { Decoration, Structure, Sanctuary } from "./sanctuary";

import type { Spirit, TimeOfDay, Weather, WorldChange } from "./spirit";
import type { Sanctuary } from "./sanctuary";
import type { Melody } from "./music";

export interface WorldState {
  timeOfDay: TimeOfDay;
  weather: Weather;
  dayCount: number;
  season: "spring" | "summer" | "fall" | "winter";
  worldChanges: WorldChange[];
  isFullMoon: boolean;
}

export interface GameState {
  spirits: Spirit[];
  sanctuary: Sanctuary;
  world: WorldState;
  collectedMelodies: Melody[];
  completedQuests: string[];
  totalPlayTime: number;
  lastSaveTime: Date;
  hasSeenTutorial?: boolean;
  /** Memory scene ids the player has already watched */
  playedMemoryScenes?: string[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (state: GameState) => boolean;
  unlocked: boolean;
}
