import type { Drawing } from "@shared/schema";

// Pre-built drawings with SVG path data
export const drawings: Drawing[] = [
  {
    id: 1,
    answer: "sun",
    hints: ["sky", "bright", "yellow"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 200 m-60 0 a60 60 0 1 0 120 0 a60 60 0 1 0 -120 0 M200 100 L200 80 M200 300 L200 320 M100 200 L80 200 M300 200 L320 200 M130 130 L115 115 M270 130 L285 115 M130 270 L115 285 M270 270 L285 285"
  },
  {
    id: 2,
    answer: "house",
    hints: ["home", "building", "roof"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M100 250 L100 350 L300 350 L300 250 M80 250 L200 130 L320 250 M160 350 L160 290 L240 290 L240 350 M130 200 L130 180 L160 180 L160 220"
  },
  {
    id: 3,
    answer: "cat",
    hints: ["pet", "meow", "whiskers"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M150 250 Q150 150 200 150 Q250 150 250 250 Q250 300 200 320 Q150 300 150 250 M160 200 L140 150 M240 200 L260 150 M175 230 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M215 230 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M200 260 L200 280 M180 275 L160 270 M180 285 L160 290 M220 275 L240 270 M220 285 L240 290"
  },
  {
    id: 4,
    answer: "tree",
    hints: ["plant", "leaves", "forest"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 350 L200 250 M180 350 L180 280 M220 350 L220 280 M200 250 Q120 250 120 180 Q120 110 200 100 Q280 110 280 180 Q280 250 200 250 M160 180 Q140 180 140 150 Q140 120 180 120 M240 180 Q260 180 260 150 Q260 120 220 120"
  },
  {
    id: 5,
    answer: "star",
    hints: ["sky", "night", "twinkle"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 80 L220 160 L300 160 L235 210 L260 290 L200 245 L140 290 L165 210 L100 160 L180 160 Z"
  },
  {
    id: 6,
    answer: "fish",
    hints: ["water", "swim", "ocean"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M100 200 Q150 130 250 160 Q300 180 300 200 Q300 220 250 240 Q150 270 100 200 M280 200 L320 160 L320 240 Z M170 190 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M200 200 L200 160 M200 200 L200 240"
  },
  {
    id: 7,
    answer: "apple",
    hints: ["fruit", "red", "healthy"],
    category: "Food",
    difficulty: "easy",
    pathData: "M200 280 Q130 280 130 200 Q130 130 200 130 Q270 130 270 200 Q270 280 200 280 M200 130 L200 100 M210 105 Q230 95 250 100"
  },
  {
    id: 8,
    answer: "heart",
    hints: ["love", "valentine", "emotion"],
    category: "Symbols",
    difficulty: "easy",
    pathData: "M200 300 Q100 220 100 160 Q100 100 150 100 Q200 100 200 150 Q200 100 250 100 Q300 100 300 160 Q300 220 200 300"
  },
  {
    id: 9,
    answer: "moon",
    hints: ["night", "sky", "crescent"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M180 100 Q280 100 280 200 Q280 300 180 300 Q240 260 240 200 Q240 140 180 100"
  },
  {
    id: 10,
    answer: "flower",
    hints: ["plant", "garden", "petals"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 200 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M200 140 Q200 120 200 100 Q220 120 200 140 M200 260 Q200 280 200 300 Q180 280 200 260 M140 200 Q120 200 100 200 Q120 180 140 200 M260 200 Q280 200 300 200 Q280 220 260 200 M155 155 Q135 135 120 120 Q150 130 155 155 M245 155 Q265 135 280 120 Q250 130 245 155 M155 245 Q135 265 120 280 Q150 270 155 245 M245 245 Q265 265 280 280 Q250 270 245 245 M200 260 L200 350"
  },
  {
    id: 11,
    answer: "car",
    hints: ["vehicle", "drive", "wheels"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M80 220 L80 260 L320 260 L320 220 Q320 180 280 180 L240 180 L220 140 L140 140 L120 180 L120 180 Q80 180 80 220 M120 260 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M220 260 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0"
  },
  {
    id: 12,
    answer: "pizza",
    hints: ["food", "italian", "slice"],
    category: "Food",
    difficulty: "medium",
    pathData: "M200 100 L100 300 L300 300 Z M170 180 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M230 220 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M150 250 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M210 260 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0"
  },
  {
    id: 13,
    answer: "umbrella",
    hints: ["rain", "weather", "shade"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 100 Q100 100 100 180 L120 180 Q120 150 140 150 Q160 150 160 180 L180 180 Q180 150 200 150 Q220 150 220 180 L240 180 Q240 150 260 150 Q280 150 280 180 L300 180 Q300 100 200 100 M200 100 L200 320 Q200 340 180 340"
  },
  {
    id: 14,
    answer: "butterfly",
    hints: ["insect", "wings", "colorful"],
    category: "Animals",
    difficulty: "medium",
    pathData: "M200 150 L200 280 M200 180 Q120 120 100 180 Q80 260 160 240 Q200 220 200 180 M200 180 Q280 120 300 180 Q320 260 240 240 Q200 220 200 180 M190 160 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M180 140 L160 110 M220 140 L240 110"
  },
  {
    id: 15,
    answer: "snowman",
    hints: ["winter", "snow", "cold"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 320 m-50 0 a50 40 0 1 0 100 0 a50 40 0 1 0 -100 0 M200 240 m-35 0 a35 30 0 1 0 70 0 a35 30 0 1 0 -70 0 M200 170 m-25 0 a25 22 0 1 0 50 0 a25 22 0 1 0 -50 0 M185 165 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M205 165 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M190 180 L200 185 L210 180 M200 148 L200 120 L230 140"
  },
  {
    id: 16,
    answer: "guitar",
    hints: ["music", "instrument", "strings"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M220 100 L220 180 L260 180 L260 100 Z M240 180 L240 240 M200 300 Q160 300 160 260 Q160 220 200 220 Q240 220 280 220 Q320 220 320 260 Q320 300 280 300 Q240 300 200 300 M220 260 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0"
  },
  {
    id: 17,
    answer: "balloon",
    hints: ["party", "float", "air"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M200 100 Q140 100 140 170 Q140 240 200 260 Q260 240 260 170 Q260 100 200 100 M200 260 L200 280 Q195 290 200 300 Q205 310 200 320 Q195 330 200 340"
  },
  {
    id: 18,
    answer: "rainbow",
    hints: ["sky", "colors", "rain"],
    category: "Nature",
    difficulty: "medium",
    pathData: "M80 280 Q80 120 200 120 Q320 120 320 280 M100 280 Q100 160 200 160 Q300 160 300 280 M120 280 Q120 200 200 200 Q280 200 280 280"
  },
  {
    id: 19,
    answer: "bird",
    hints: ["fly", "wings", "feathers"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M150 200 Q200 160 250 200 Q300 200 320 180 M150 200 Q200 240 250 200 M200 200 Q200 220 200 240 L180 280 M200 240 L220 280 M175 185 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M130 200 L100 190"
  },
  {
    id: 20,
    answer: "cloud",
    hints: ["sky", "weather", "fluffy"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M150 220 Q100 220 100 180 Q100 140 150 140 Q160 100 210 100 Q280 100 280 150 Q320 150 320 190 Q320 220 280 220 Z"
  }
];

// Get random drawings for a game session
export function getRandomDrawings(count: number = 10): Drawing[] {
  const shuffled = [...drawings].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, drawings.length));
}

// Check if a guess matches the answer (case-insensitive, trimmed)
export function checkGuess(drawing: Drawing, guess: string): boolean {
  const normalizedGuess = guess.toLowerCase().trim();
  const normalizedAnswer = drawing.answer.toLowerCase().trim();
  
  // Exact match
  if (normalizedGuess === normalizedAnswer) return true;
  
  // Check if guess contains the answer or vice versa (for plural forms, etc.)
  if (normalizedGuess.includes(normalizedAnswer) || normalizedAnswer.includes(normalizedGuess)) {
    return true;
  }
  
  return false;
}
