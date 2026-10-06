export type NoteName =
  | "C"
  | "C#"
  | "D"
  | "D#"
  | "E"
  | "F"
  | "F#"
  | "G"
  | "G#"
  | "A"
  | "A#"
  | "B";

export interface MusicalNote {
  note: NoteName;
  octave: number;
  frequency: number;
  duration: number;
}

export interface Melody {
  id: string;
  name: string;
  notes: MusicalNote[];
  spiritId?: string;
  isLearned: boolean;
  effect?: MelodyEffect;
}

export interface MelodyEffect {
  type: "summon" | "calm" | "transform" | "weather";
  value: string;
}
