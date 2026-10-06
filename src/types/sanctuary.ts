export interface Decoration {
  id: string;
  name: string;
  type: "bench" | "flower" | "pond" | "musicPavilion" | "statue" | "tree";
  position: { x: number; y: number };
  unlockedAt: number;
  charm: number;
}

export interface Structure {
  id: string;
  name: string;
  type: "building" | "garden" | "music" | "memory";
  spirits: string[];
}

export interface Sanctuary {
  level: number;
  decorations: Decoration[];
  spiritVisitors: string[];
  structures: Structure[];
  charm: number;
}
