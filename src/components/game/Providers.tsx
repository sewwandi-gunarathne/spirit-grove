"use client";

import { GameStateProvider } from "@/components/game/GameStateProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <GameStateProvider>{children}</GameStateProvider>;
}
