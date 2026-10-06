"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { synthEngine } from "@/lib/audio/synthEngine";

interface AudioContextType {
  isReady: boolean;
  enableAudio: () => Promise<void>;
}

const AudioContext = createContext<AudioContextType>({
  isReady: false,
  enableAudio: async () => {},
});

export const useAudio = () => useContext(AudioContext);

export default function AudioContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isReady, setIsReady] = useState(false);

  const enableAudio = async () => {
    await synthEngine.init();
    await synthEngine.resume();
    setIsReady(true);
  };

  useEffect(() => {
    const handleFirstInteraction = async () => {
      await enableAudio();
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    window.addEventListener("click", handleFirstInteraction);
    window.addEventListener("keydown", handleFirstInteraction);

    return () => {
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, []);

  return (
    <AudioContext.Provider value={{ isReady, enableAudio }}>
      {children}
    </AudioContext.Provider>
  );
}
