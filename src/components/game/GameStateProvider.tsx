"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Decoration,
  GameState,
  Melody,
  Spirit,
  TimeOfDay,
  Weather,
  WorldChange,
} from "@/types";
import { SPIRITS } from "@/constants/spirits";
import { getTimeOfDay } from "@/lib/utils/formatTime";
import { deleteSave, loadGame, saveGame } from "@/lib/utils/saveManager";

export const createInitialGameState = (): GameState => ({
  spirits: SPIRITS.map((s) => ({
    ...s,
    storyFragments: s.storyFragments.map((f) => ({ ...f, isUnlocked: false })),
    needs: { ...s.needs, completed: false },
    isCollected: false,
    isHelped: false,
    relationshipLevel: 0,
  })),
  sanctuary: {
    level: 1,
    decorations: [],
    spiritVisitors: [],
    structures: [],
    charm: 0,
  },
  world: {
    timeOfDay: getTimeOfDay(),
    weather: "clear",
    dayCount: 1,
    season: "spring",
    worldChanges: [],
    isFullMoon: false,
  },
  collectedMelodies: [],
  completedQuests: [],
  totalPlayTime: 0,
  lastSaveTime: new Date(),
  hasSeenTutorial: false,
  playedMemoryScenes: [],
});

type GameStateContextValue = {
  gameState: GameState;
  isLoading: boolean;
  hasExistingSave: boolean;
  updateSpirit: (spiritId: string, updates: Partial<Spirit>) => void;
  unlockStoryFragment: (spiritId: string, fragmentId: string) => void;
  increaseRelationship: (spiritId: string, amount: number) => void;
  helpSpirit: (spiritId: string) => void;
  completeMemoryScene: (spiritId: string) => void;
  addWorldChange: (change: WorldChange) => void;
  unlockMelody: (melody: Melody) => void;
  addSanctuaryDecoration: (decoration: Decoration) => void;
  purchaseDecoration: (decoration: Decoration, cost: number) => boolean;
  upgradeSanctuary: () => boolean;
  addSpiritVisitor: (spiritId: string) => void;
  removeSpiritVisitor: (spiritId: string) => void;
  setWeather: (weather: Weather) => void;
  setTimeOfDay: (timeOfDay: TimeOfDay) => void;
  dismissTutorial: () => void;
  saveNow: () => void;
  resetGame: () => void;
  startNewGame: () => void;
};

const GameStateContext = createContext<GameStateContextValue | null>(null);

export function GameStateProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const [isLoading, setIsLoading] = useState(true);
  const [hasExistingSave, setHasExistingSave] = useState(false);

  useEffect(() => {
    const saved = loadGame();
    if (saved) {
      setGameState({
        ...createInitialGameState(),
        ...saved,
        hasSeenTutorial: saved.hasSeenTutorial ?? true,
        world: {
          ...createInitialGameState().world,
          ...saved.world,
          timeOfDay: saved.world?.timeOfDay ?? getTimeOfDay(),
        },
      });
      setHasExistingSave(true);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    const interval = setInterval(() => {
      saveGame(gameState);
      setHasExistingSave(true);
    }, 30000);
    return () => clearInterval(interval);
  }, [gameState, isLoading]);

  const updateSpirit = useCallback(
    (spiritId: string, updates: Partial<Spirit>) => {
      setGameState((prev) => ({
        ...prev,
        spirits: prev.spirits.map((spirit) =>
          spirit.id === spiritId ? { ...spirit, ...updates } : spirit,
        ),
      }));
    },
    [],
  );

  const unlockStoryFragment = useCallback(
    (spiritId: string, fragmentId: string) => {
      setGameState((prev) => ({
        ...prev,
        spirits: prev.spirits.map((spirit) => {
          if (spirit.id !== spiritId) return spirit;
          return {
            ...spirit,
            storyFragments: spirit.storyFragments.map((fragment) =>
              fragment.id === fragmentId
                ? { ...fragment, isUnlocked: true }
                : fragment,
            ),
          };
        }),
      }));
    },
    [],
  );

  const unlockFragmentsForRelationship = (
    spirit: Spirit,
    relationshipLevel: number,
  ): Spirit => ({
    ...spirit,
    storyFragments: spirit.storyFragments.map((fragment) =>
      fragment.unlockedAt <= relationshipLevel
        ? { ...fragment, isUnlocked: true }
        : fragment,
    ),
  });

  const increaseRelationship = useCallback(
    (spiritId: string, amount: number) => {
      setGameState((prev) => ({
        ...prev,
        spirits: prev.spirits.map((spirit) => {
          if (spirit.id !== spiritId) return spirit;
          const newLevel = Math.min(spirit.relationshipLevel + amount, 100);
          return unlockFragmentsForRelationship(
            { ...spirit, relationshipLevel: newLevel },
            newLevel,
          );
        }),
      }));
    },
    [],
  );

  const helpSpirit = useCallback((spiritId: string) => {
    setGameState((prev) => {
      const alreadyHelped = prev.spirits.find((s) => s.id === spiritId)?.isHelped;
      const visitors = alreadyHelped
        ? prev.sanctuary.spiritVisitors
        : prev.sanctuary.spiritVisitors.includes(spiritId)
          ? prev.sanctuary.spiritVisitors
          : [...prev.sanctuary.spiritVisitors, spiritId];

      return {
        ...prev,
        spirits: prev.spirits.map((spirit) => {
          if (spirit.id !== spiritId) return spirit;
          const newLevel = Math.min(
            spirit.relationshipLevel + (spirit.isHelped ? 25 : 35),
            100,
          );
          return unlockFragmentsForRelationship(
            {
              ...spirit,
              isCollected: true,
              isHelped: true,
              relationshipLevel: newLevel,
              needs: { ...spirit.needs, completed: true },
            },
            newLevel,
          );
        }),
        sanctuary: {
          ...prev.sanctuary,
          spiritVisitors: visitors,
          charm: alreadyHelped
            ? prev.sanctuary.charm
            : prev.sanctuary.charm + 15,
        },
      };
    });
  }, []);

  const completeMemoryScene = useCallback((spiritId: string) => {
    setGameState((prev) => {
      const spirit = prev.spirits.find((s) => s.id === spiritId);
      const scene = spirit?.memoryScene;
      if (!scene) return prev;
      const already = prev.playedMemoryScenes?.includes(scene.id);
      if (already) return prev;

      const hasChange = prev.world.worldChanges.some(
        (c) =>
          c.element === scene.worldChange.element &&
          c.type === scene.worldChange.type,
      );

      return {
        ...prev,
        playedMemoryScenes: [...(prev.playedMemoryScenes ?? []), scene.id],
        world: {
          ...prev.world,
          worldChanges: hasChange
            ? prev.world.worldChanges
            : [...prev.world.worldChanges, scene.worldChange],
        },
        sanctuary: {
          ...prev.sanctuary,
          charm: prev.sanctuary.charm + 50,
        },
      };
    });
  }, []);

  const addWorldChange = useCallback((change: WorldChange) => {
    setGameState((prev) => ({
      ...prev,
      world: {
        ...prev.world,
        worldChanges: [...prev.world.worldChanges, change],
      },
    }));
  }, []);

  const unlockMelody = useCallback((melody: Melody) => {
    setGameState((prev) => {
      if (prev.collectedMelodies.some((m) => m.id === melody.id)) return prev;
      return {
        ...prev,
        collectedMelodies: [
          ...prev.collectedMelodies,
          { ...melody, isLearned: true },
        ],
      };
    });
  }, []);

  const addSanctuaryDecoration = useCallback((decoration: Decoration) => {
    setGameState((prev) => {
      const occupied = prev.sanctuary.decorations.some(
        (d) =>
          d.position.x === decoration.position.x &&
          d.position.y === decoration.position.y,
      );
      if (occupied) return prev;
      return {
        ...prev,
        sanctuary: {
          ...prev.sanctuary,
          decorations: [...prev.sanctuary.decorations, decoration],
          charm: prev.sanctuary.charm + decoration.charm,
        },
      };
    });
  }, []);

  const purchaseDecoration = useCallback(
    (decoration: Decoration, cost: number) => {
      let success = false;
      setGameState((prev) => {
        if (prev.sanctuary.charm < cost) return prev;
        const nextSpot = findEmptyPlot(prev.sanctuary.decorations);
        if (!nextSpot) return prev;
        success = true;
        return {
          ...prev,
          sanctuary: {
            ...prev.sanctuary,
            charm: prev.sanctuary.charm - cost + decoration.charm,
            decorations: [
              ...prev.sanctuary.decorations,
              { ...decoration, position: nextSpot, id: `${decoration.id}-${Date.now()}` },
            ],
          },
        };
      });
      return success;
    },
    [],
  );

  const upgradeSanctuary = useCallback(() => {
    let success = false;
    setGameState((prev) => {
      const cost = prev.sanctuary.level * 50;
      if (prev.sanctuary.charm < cost) return prev;
      success = true;
      return {
        ...prev,
        sanctuary: {
          ...prev.sanctuary,
          level: prev.sanctuary.level + 1,
          charm: prev.sanctuary.charm - cost,
        },
      };
    });
    return success;
  }, []);

  const addSpiritVisitor = useCallback((spiritId: string) => {
    setGameState((prev) => {
      if (prev.sanctuary.spiritVisitors.includes(spiritId)) return prev;
      return {
        ...prev,
        sanctuary: {
          ...prev.sanctuary,
          spiritVisitors: [...prev.sanctuary.spiritVisitors, spiritId],
        },
      };
    });
  }, []);

  const removeSpiritVisitor = useCallback((spiritId: string) => {
    setGameState((prev) => ({
      ...prev,
      sanctuary: {
        ...prev.sanctuary,
        spiritVisitors: prev.sanctuary.spiritVisitors.filter(
          (id) => id !== spiritId,
        ),
      },
    }));
  }, []);

  const setWeather = useCallback((weather: Weather) => {
    setGameState((prev) => ({
      ...prev,
      world: {
        ...prev.world,
        weather,
        isFullMoon: weather === "fullMoon",
      },
    }));
  }, []);

  const setTimeOfDay = useCallback((timeOfDay: TimeOfDay) => {
    setGameState((prev) => ({
      ...prev,
      world: { ...prev.world, timeOfDay },
    }));
  }, []);

  const dismissTutorial = useCallback(() => {
    setGameState((prev) => ({ ...prev, hasSeenTutorial: true }));
  }, []);

  const saveNow = useCallback(() => {
    saveGame(gameState);
    setHasExistingSave(true);
  }, [gameState]);

  const resetGame = useCallback(() => {
    deleteSave();
    setGameState(createInitialGameState());
    setHasExistingSave(false);
  }, []);

  const startNewGame = useCallback(() => {
    deleteSave();
    const fresh = createInitialGameState();
    setGameState(fresh);
    saveGame(fresh);
    setHasExistingSave(true);
  }, []);

  const value = useMemo(
    () => ({
      gameState,
      isLoading,
      hasExistingSave,
      updateSpirit,
      unlockStoryFragment,
      increaseRelationship,
      helpSpirit,
      completeMemoryScene,
      addWorldChange,
      unlockMelody,
      addSanctuaryDecoration,
      purchaseDecoration,
      upgradeSanctuary,
      addSpiritVisitor,
      removeSpiritVisitor,
      setWeather,
      setTimeOfDay,
      dismissTutorial,
      saveNow,
      resetGame,
      startNewGame,
    }),
    [
      gameState,
      isLoading,
      hasExistingSave,
      updateSpirit,
      unlockStoryFragment,
      increaseRelationship,
      helpSpirit,
      completeMemoryScene,
      addWorldChange,
      unlockMelody,
      addSanctuaryDecoration,
      purchaseDecoration,
      upgradeSanctuary,
      addSpiritVisitor,
      removeSpiritVisitor,
      setWeather,
      setTimeOfDay,
      dismissTutorial,
      saveNow,
      resetGame,
      startNewGame,
    ],
  );

  return (
    <GameStateContext.Provider value={value}>
      {children}
    </GameStateContext.Provider>
  );
}

function findEmptyPlot(
  decorations: Decoration[],
): { x: number; y: number } | null {
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 4; x++) {
      const taken = decorations.some(
        (d) => d.position.x === x && d.position.y === y,
      );
      if (!taken) return { x, y };
    }
  }
  return null;
}

export function useGameState() {
  const ctx = useContext(GameStateContext);
  if (!ctx) {
    throw new Error("useGameState must be used within GameStateProvider");
  }
  return ctx;
}
