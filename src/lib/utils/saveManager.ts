import { GameState } from "@/types";

const SAVE_KEY = "spirit-grove-save";

export const saveGame = (state: GameState): void => {
  try {
    const saveData = {
      ...state,
      lastSaveTime: new Date(),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch (error) {
    console.error("Failed to save game:", error);
  }
};

export const loadGame = (): GameState | null => {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) {
      return JSON.parse(saved, (key, value) => {
        if (
          key === "lastSaveTime" ||
          key === "plantedAt" ||
          key === "unlockedAt"
        ) {
          return new Date(value);
        }
        return value;
      });
    }
  } catch (error) {
    console.error("Failed to load game:", error);
  }
  return null;
};

export const deleteSave = (): void => {
  localStorage.removeItem(SAVE_KEY);
};

export const hasSave = (): boolean => {
  return localStorage.getItem(SAVE_KEY) !== null;
};
