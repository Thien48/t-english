import type { IpaSound } from "@/features/ipa/types";

// Synthetic, public educational content shared by unit and browser tests.
export const sounds: IpaSound[] = [
  {
    id: 101, symbol: "/iː/", category: "VOWEL", examples: ["see", "green", "tea"],
    instructions: { en: "Keep your tongue high and hold the vowel.", vi: "Nâng lưỡi và giữ âm dài.", es: "Eleva la lengua y prolonga la vocal." },
  },
  {
    id: 102, symbol: "/θ/", category: "CONSONANT", examples: ["think", "three", "bath"],
    instructions: { en: "Place your tongue gently between your teeth.", vi: "Đặt nhẹ lưỡi giữa hai hàm răng.", es: "Coloca la lengua suavemente entre los dientes." },
  },
];
