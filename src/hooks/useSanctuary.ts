"use client";

import { useState, useEffect, useCallback } from "react";
import { Decoration } from "@/types/sanctuary";
import { GameState } from "@/types";

export const useSanctuary = (gameState: GameState) => {
  const [unlockedDecorations, setUnlockedDecorations] = useState<Decoration[]>(
    [],
  );

  const sanctuary = gameState.sanctuary;
  const charm = sanctuary.charm;
  const nextLevelCost = sanctuary.level * 50;
  const canUpgrade = charm >= nextLevelCost;

  useEffect(() => {
    const available: Decoration[] = [];

    if (sanctuary.level >= 1) {
      available.push(
        {
          id: "bench-1",
          name: "Wooden Bench",
          type: "bench",
          position: { x: 0, y: 0 },
          unlockedAt: 1,
          charm: 5,
        },
        {
          id: "flowers-1",
          name: "Wildflowers",
          type: "flower",
          position: { x: 0, y: 0 },
          unlockedAt: 1,
          charm: 3,
        },
      );
    }

    if (sanctuary.level >= 2) {
      available.push(
        {
          id: "pond",
          name: "Koi Pond",
          type: "pond",
          position: { x: 0, y: 0 },
          unlockedAt: 2,
          charm: 10,
        },
        {
          id: "cherry-tree",
          name: "Cherry Tree",
          type: "tree",
          position: { x: 0, y: 0 },
          unlockedAt: 2,
          charm: 12,
        },
      );
    }

    if (sanctuary.level >= 3) {
      available.push(
        {
          id: "music-pavilion",
          name: "Music Pavilion",
          type: "musicPavilion",
          position: { x: 0, y: 0 },
          unlockedAt: 3,
          charm: 15,
        },
        {
          id: "wind-chimes",
          name: "Wind Chimes",
          type: "musicPavilion",
          position: { x: 0, y: 0 },
          unlockedAt: 3,
          charm: 6,
        },
      );
    }

    if (sanctuary.level >= 4) {
      available.push({
        id: "spirit-statue",
        name: "Spirit Statue",
        type: "statue",
        position: { x: 0, y: 0 },
        unlockedAt: 4,
        charm: 20,
      });
    }

    setUnlockedDecorations(available);
  }, [sanctuary.level]);

  const getCharmBonus = useCallback(() => {
    return sanctuary.decorations.reduce((sum, dec) => sum + dec.charm, 0);
  }, [sanctuary.decorations]);

  const getSpiritHappiness = useCallback(() => {
    const helpedSpirits = gameState.spirits.filter((s) => s.isHelped).length;
    const baseHappiness = 50;
    const charmBonus = getCharmBonus();
    const spiritBonus = helpedSpirits * 5;
    return Math.min(baseHappiness + charmBonus + spiritBonus, 100);
  }, [gameState.spirits, getCharmBonus]);

  return {
    sanctuary,
    unlockedDecorations,
    canUpgrade,
    nextLevelCost,
    charmBonus: getCharmBonus(),
    spiritHappiness: getSpiritHappiness(),
  };
};
