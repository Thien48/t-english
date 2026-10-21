export type SoundCategory = "VOWEL" | "CONSONANT";
export interface IpaSound {
  id: number;
  symbol: string;
  category: SoundCategory;
  examples: string[];
  instructions: { en: string; vi: string; es: string };
}
