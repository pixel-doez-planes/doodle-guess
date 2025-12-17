import type { Drawing } from "@shared/schema";
import { proceduralDrawings } from "./procedural-drawings";

// Pre-built drawings with SVG path data
const baseDrawings: Drawing[] = [
  // EASY - Nature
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
    answer: "moon",
    hints: ["night", "sky", "crescent"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M180 100 Q280 100 280 200 Q280 300 180 300 Q240 260 240 200 Q240 140 180 100"
  },
  {
    id: 3,
    answer: "star",
    hints: ["sky", "night", "twinkle"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 80 L220 160 L300 160 L235 210 L260 290 L200 245 L140 290 L165 210 L100 160 L180 160 Z"
  },
  {
    id: 4,
    answer: "cloud",
    hints: ["sky", "weather", "fluffy"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M150 220 Q100 220 100 180 Q100 140 150 140 Q160 100 210 100 Q280 100 280 150 Q320 150 320 190 Q320 220 280 220 Z"
  },
  {
    id: 5,
    answer: "tree",
    hints: ["plant", "leaves", "forest"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 350 L200 250 M180 350 L180 280 M220 350 L220 280 M200 250 Q120 250 120 180 Q120 110 200 100 Q280 110 280 180 Q280 250 200 250 M160 180 Q140 180 140 150 Q140 120 180 120 M240 180 Q260 180 260 150 Q260 120 220 120"
  },
  {
    id: 6,
    answer: "flower",
    hints: ["plant", "garden", "petals"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 200 m-20 0 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M200 140 Q200 120 200 100 Q220 120 200 140 M200 260 Q200 280 200 300 Q180 280 200 260 M140 200 Q120 200 100 200 Q120 180 140 200 M260 200 Q280 200 300 200 Q280 220 260 200 M155 155 Q135 135 120 120 Q150 130 155 155 M245 155 Q265 135 280 120 Q250 130 245 155 M155 245 Q135 265 120 280 Q150 270 155 245 M245 245 Q265 265 280 280 Q250 270 245 245 M200 260 L200 350"
  },
  {
    id: 7,
    answer: "rainbow",
    hints: ["sky", "colors", "rain"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M80 280 Q80 120 200 120 Q320 120 320 280 M100 280 Q100 160 200 160 Q300 160 300 280 M120 280 Q120 200 200 200 Q280 200 280 280"
  },
  {
    id: 8,
    answer: "mountain",
    hints: ["nature", "hiking", "peak"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M80 300 L200 100 L320 300 Z M150 300 L200 220 L250 300 M200 100 L200 80"
  },
  {
    id: 9,
    answer: "lightning",
    hints: ["storm", "thunder", "electric"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 80 L160 180 L200 180 L150 320 L220 200 L180 200 L220 80 Z"
  },
  {
    id: 10,
    answer: "snowflake",
    hints: ["winter", "cold", "ice"],
    category: "Nature",
    difficulty: "easy",
    pathData: "M200 100 L200 300 M120 150 L280 250 M120 250 L280 150 M200 130 L180 110 M200 130 L220 110 M200 270 L180 290 M200 270 L220 290 M150 170 L130 150 M150 170 L130 190 M250 230 L270 210 M250 230 L270 250"
  },

  // EASY - Animals
  {
    id: 11,
    answer: "cat",
    hints: ["pet", "meow", "whiskers"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M150 250 Q150 150 200 150 Q250 150 250 250 Q250 300 200 320 Q150 300 150 250 M160 200 L140 150 M240 200 L260 150 M175 230 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M215 230 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M200 260 L200 280 M180 275 L160 270 M180 285 L160 290 M220 275 L240 270 M220 285 L240 290"
  },
  {
    id: 12,
    answer: "dog",
    hints: ["pet", "bark", "loyal"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M150 200 Q150 150 200 150 Q250 150 250 200 Q250 280 200 300 Q150 280 150 200 M150 180 L120 140 L130 180 M250 180 L280 140 L270 180 M175 190 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M215 190 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M190 230 a15 10 0 1 0 30 0 M200 300 L200 340 M170 300 L150 340 M230 300 L250 340"
  },
  {
    id: 13,
    answer: "fish",
    hints: ["water", "swim", "ocean"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M100 200 Q150 130 250 160 Q300 180 300 200 Q300 220 250 240 Q150 270 100 200 M280 200 L320 160 L320 240 Z M170 190 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M200 200 L200 160 M200 200 L200 240"
  },
  {
    id: 14,
    answer: "bird",
    hints: ["fly", "wings", "feathers"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M150 200 Q200 160 250 200 Q300 200 320 180 M150 200 Q200 240 250 200 M200 200 Q200 220 200 240 L180 280 M200 240 L220 280 M175 185 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M130 200 L100 190"
  },
  {
    id: 15,
    answer: "butterfly",
    hints: ["insect", "wings", "colorful"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M200 150 L200 280 M200 180 Q120 120 100 180 Q80 260 160 240 Q200 220 200 180 M200 180 Q280 120 300 180 Q320 260 240 240 Q200 220 200 180 M190 160 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M180 140 L160 110 M220 140 L240 110"
  },
  {
    id: 16,
    answer: "snake",
    hints: ["reptile", "slither", "hiss"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M100 200 Q150 150 200 200 Q250 250 300 200 Q350 150 320 120 M310 130 L330 110 M310 130 L330 140"
  },
  {
    id: 17,
    answer: "pig",
    hints: ["farm", "oink", "pink"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M150 200 Q150 140 200 140 Q250 140 250 200 Q250 260 200 280 Q150 260 150 200 M170 180 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M220 180 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M185 210 Q185 200 200 200 Q215 200 215 210 Q215 225 200 225 Q185 225 185 210 M190 210 a5 5 0 1 0 10 0 M195 215 a5 5 0 1 0 10 0 M145 160 Q130 140 140 130 M255 160 Q270 140 260 130 M250 250 Q270 260 275 250"
  },
  {
    id: 18,
    answer: "rabbit",
    hints: ["bunny", "hop", "ears"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M170 220 Q150 200 150 180 Q150 130 175 100 Q200 80 200 100 Q200 80 225 100 Q250 130 250 180 Q250 200 230 220 Q250 280 200 300 Q150 280 170 220 M175 180 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M210 180 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M195 200 a10 8 0 1 0 20 0"
  },
  {
    id: 19,
    answer: "elephant",
    hints: ["big", "trunk", "ears"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M140 200 Q140 140 200 140 Q260 140 260 200 Q260 260 200 280 Q140 260 140 200 M260 180 L300 180 Q310 200 300 220 L280 220 M260 200 L290 200 M140 160 L110 130 L120 180 M260 160 L290 130 L280 180 M160 190 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M220 190 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M170 280 L160 320 M230 280 L240 320"
  },
  {
    id: 20,
    answer: "spider",
    hints: ["web", "eight legs", "creepy"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M180 190 a30 25 0 1 0 60 0 a30 25 0 1 0 -60 0 M180 200 L140 160 L120 120 M180 200 L130 200 L90 180 M180 200 L140 240 L120 280 M180 200 L130 220 L90 240 M240 200 L280 160 L300 120 M240 200 L290 200 L330 180 M240 200 L280 240 L300 280 M240 200 L290 220 L330 240 M195 185 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M213 185 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0"
  },
  {
    id: 21,
    answer: "turtle",
    hints: ["shell", "slow", "reptile"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M140 220 Q140 160 200 160 Q260 160 260 220 Q260 260 200 260 Q140 260 140 220 M160 180 Q180 140 200 140 Q220 140 240 180 M200 180 L200 220 M160 200 L200 200 L240 200 M130 220 L100 200 L90 220 M270 220 L290 200 L300 210 M160 260 L150 290 M240 260 L250 290"
  },
  {
    id: 22,
    answer: "penguin",
    hints: ["bird", "cold", "tuxedo"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M170 140 Q170 100 200 100 Q230 100 230 140 Q250 160 250 200 Q250 280 200 300 Q150 280 150 200 Q150 160 170 140 M175 130 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M210 130 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M195 150 L205 160 L195 160 M180 180 Q200 220 220 180 M150 200 L120 230 M250 200 L280 230 M180 300 L170 330 M220 300 L230 330"
  },
  {
    id: 23,
    answer: "shark",
    hints: ["ocean", "teeth", "fin"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M100 200 Q140 160 200 170 Q280 180 320 200 Q280 220 200 230 Q140 240 100 200 M200 170 L200 120 L220 160 M110 200 L80 180 M110 200 L80 220 M270 195 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M140 200 L150 190 L160 200 L170 190 L180 200"
  },
  {
    id: 24,
    answer: "frog",
    hints: ["hop", "ribbit", "green"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M150 200 Q150 160 200 160 Q250 160 250 200 Q250 250 200 270 Q150 250 150 200 M160 170 Q150 150 160 140 Q180 130 180 150 M240 170 Q250 150 240 140 Q220 130 220 150 M165 155 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M220 155 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M180 200 Q200 220 220 200 M150 250 L120 280 L140 290 M250 250 L280 280 L260 290"
  },
  {
    id: 25,
    answer: "bee",
    hints: ["honey", "buzz", "sting"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M170 200 Q170 160 210 160 Q250 160 250 200 Q250 240 210 240 Q170 240 170 200 M180 180 L180 200 M200 180 L200 200 M220 180 L220 200 M170 190 L140 170 M170 210 L140 230 M250 200 L280 200 M195 210 a8 6 0 1 0 16 0 M150 160 L160 140 L170 160 M150 160 L140 140 L150 160"
  },
  {
    id: 26,
    answer: "crab",
    hints: ["beach", "claws", "sideways"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M160 200 Q160 170 200 170 Q240 170 240 200 Q240 240 200 250 Q160 240 160 200 M160 190 L120 160 L100 180 L120 190 M240 190 L280 160 L300 180 L280 190 M175 190 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M210 190 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M190 215 Q200 225 210 215 M160 220 L140 250 M180 240 L170 270 M220 240 L230 270 M240 220 L260 250"
  },
  {
    id: 27,
    answer: "owl",
    hints: ["bird", "night", "wise"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M160 180 Q160 120 200 120 Q240 120 240 180 Q240 260 200 280 Q160 260 160 180 M165 160 a25 25 0 1 0 30 0 M205 160 a25 25 0 1 0 30 0 M175 165 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M210 165 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M195 195 L200 210 L205 195 M160 150 L140 120 M240 150 L260 120 M160 220 L130 240 M240 220 L270 240"
  },
  {
    id: 28,
    answer: "duck",
    hints: ["bird", "quack", "pond"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M140 200 Q100 200 100 230 Q100 280 180 280 Q260 280 300 240 Q340 200 300 180 Q260 160 220 180 Q200 160 180 160 Q140 160 140 200 M150 200 Q130 200 130 180 Q130 160 150 160 M145 175 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M120 185 L100 180"
  },
  {
    id: 29,
    answer: "whale",
    hints: ["ocean", "big", "spray"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M100 200 Q120 150 200 150 Q300 150 320 200 Q340 250 280 280 Q180 300 120 260 Q80 230 100 200 M320 200 L350 170 L350 230 M140 190 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M280 170 L280 140 Q290 120 280 100 Q270 120 280 140"
  },
  {
    id: 30,
    answer: "monkey",
    hints: ["jungle", "banana", "climb"],
    category: "Animals",
    difficulty: "easy",
    pathData: "M170 160 Q170 120 200 120 Q230 120 230 160 Q240 180 240 200 Q240 240 200 260 Q160 240 160 200 Q160 180 170 160 M155 160 Q140 150 140 170 Q140 190 155 180 M245 160 Q260 150 260 170 Q260 190 245 180 M180 170 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M210 170 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M190 195 a15 10 0 1 0 30 0 M180 260 L160 300 Q180 310 190 300 M220 260 L240 300 Q220 310 210 300"
  },

  // EASY - Food
  {
    id: 31,
    answer: "apple",
    hints: ["fruit", "red", "healthy"],
    category: "Food",
    difficulty: "easy",
    pathData: "M200 280 Q130 280 130 200 Q130 130 200 130 Q270 130 270 200 Q270 280 200 280 M200 130 L200 100 M210 105 Q230 95 250 100"
  },
  {
    id: 32,
    answer: "banana",
    hints: ["fruit", "yellow", "monkey"],
    category: "Food",
    difficulty: "easy",
    pathData: "M140 280 Q100 200 140 140 Q180 100 220 100 Q260 100 260 120 Q240 130 220 140 Q180 180 180 240 Q180 280 140 280"
  },
  {
    id: 33,
    answer: "pizza",
    hints: ["food", "italian", "slice"],
    category: "Food",
    difficulty: "easy",
    pathData: "M200 100 L100 300 L300 300 Z M170 180 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M230 220 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M150 250 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M210 260 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0"
  },
  {
    id: 34,
    answer: "ice cream",
    hints: ["cold", "sweet", "cone"],
    category: "Food",
    difficulty: "easy",
    pathData: "M160 200 L200 320 L240 200 M160 200 Q160 140 200 140 Q240 140 240 200 Q240 160 200 160 Q160 160 160 200 M170 180 Q180 200 200 180 Q220 200 230 180"
  },
  {
    id: 35,
    answer: "hamburger",
    hints: ["fast food", "bun", "beef"],
    category: "Food",
    difficulty: "easy",
    pathData: "M120 180 Q120 140 200 140 Q280 140 280 180 Q280 200 200 200 Q120 200 120 180 M130 210 L270 210 M130 230 L270 230 M130 250 L270 250 M120 260 Q120 290 200 290 Q280 290 280 260 Q280 250 200 250 Q120 250 120 260 M150 170 a8 8 0 1 0 16 0 M200 175 a8 8 0 1 0 16 0 M240 165 a8 8 0 1 0 16 0"
  },
  {
    id: 36,
    answer: "donut",
    hints: ["sweet", "round", "hole"],
    category: "Food",
    difficulty: "easy",
    pathData: "M200 120 Q280 120 300 200 Q280 280 200 280 Q120 280 100 200 Q120 120 200 120 M200 160 Q240 160 250 200 Q240 240 200 240 Q160 240 150 200 Q160 160 200 160 M140 150 a8 8 0 1 0 16 0 M220 140 a8 8 0 1 0 16 0 M260 180 a8 8 0 1 0 16 0 M130 200 a8 8 0 1 0 16 0"
  },
  {
    id: 37,
    answer: "cake",
    hints: ["birthday", "sweet", "candles"],
    category: "Food",
    difficulty: "easy",
    pathData: "M120 200 L120 280 L280 280 L280 200 Q280 160 200 160 Q120 160 120 200 M120 220 L280 220 M120 250 L280 250 M160 160 L160 130 M160 120 a10 15 0 1 0 1 0 M200 160 L200 130 M200 120 a10 15 0 1 0 1 0 M240 160 L240 130 M240 120 a10 15 0 1 0 1 0"
  },
  {
    id: 38,
    answer: "cookie",
    hints: ["sweet", "baked", "chocolate chip"],
    category: "Food",
    difficulty: "easy",
    pathData: "M200 120 Q280 120 300 200 Q280 280 200 280 Q120 280 100 200 Q120 120 200 120 M160 160 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M220 180 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M180 230 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M140 200 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M240 240 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0"
  },
  {
    id: 39,
    answer: "watermelon",
    hints: ["fruit", "summer", "seeds"],
    category: "Food",
    difficulty: "easy",
    pathData: "M100 220 Q100 140 200 140 Q300 140 300 220 Z M130 190 a6 10 0 1 0 1 0 M170 200 a6 10 0 1 0 1 0 M210 190 a6 10 0 1 0 1 0 M250 200 a6 10 0 1 0 1 0 M150 170 a4 6 0 1 0 1 0 M230 170 a4 6 0 1 0 1 0"
  },
  {
    id: 40,
    answer: "hotdog",
    hints: ["fast food", "bun", "sausage"],
    category: "Food",
    difficulty: "easy",
    pathData: "M120 200 Q100 200 100 220 Q100 250 140 250 Q260 250 300 250 Q340 250 340 220 Q340 200 320 200 Q280 200 200 200 Q140 200 120 200 M140 220 Q200 200 260 220 Q200 240 140 220 M160 200 Q200 180 240 200"
  },
  {
    id: 41,
    answer: "cupcake",
    hints: ["sweet", "frosting", "baked"],
    category: "Food",
    difficulty: "easy",
    pathData: "M150 220 L140 280 L260 280 L250 220 M150 220 Q150 180 170 180 Q180 160 200 160 Q220 160 230 180 Q250 180 250 220 M180 200 Q200 180 220 200 M195 160 L195 140 M195 130 a8 12 0 1 0 1 0"
  },
  {
    id: 42,
    answer: "egg",
    hints: ["breakfast", "chicken", "oval"],
    category: "Food",
    difficulty: "easy",
    pathData: "M200 100 Q260 140 260 200 Q260 280 200 300 Q140 280 140 200 Q140 140 200 100"
  },
  {
    id: 43,
    answer: "cheese",
    hints: ["dairy", "yellow", "mouse"],
    category: "Food",
    difficulty: "easy",
    pathData: "M100 280 L200 100 L300 280 Z M150 220 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M220 250 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M200 180 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0"
  },
  {
    id: 44,
    answer: "bread",
    hints: ["baked", "toast", "loaf"],
    category: "Food",
    difficulty: "easy",
    pathData: "M120 180 Q120 140 160 140 Q180 120 200 120 Q220 120 240 140 Q280 140 280 180 L280 280 L120 280 Z"
  },
  {
    id: 45,
    answer: "popcorn",
    hints: ["movie", "snack", "corn"],
    category: "Food",
    difficulty: "easy",
    pathData: "M150 320 L130 200 L140 200 Q140 160 160 160 Q160 140 180 140 Q180 120 200 120 Q220 120 220 140 Q240 140 240 160 Q260 160 260 200 L270 200 L250 320 Z M160 180 a15 15 0 1 0 1 0 M200 160 a15 15 0 1 0 1 0 M230 180 a15 15 0 1 0 1 0 M180 200 a12 12 0 1 0 1 0 M215 200 a12 12 0 1 0 1 0"
  },

  // EASY - Objects
  {
    id: 46,
    answer: "house",
    hints: ["home", "building", "roof"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M100 250 L100 350 L300 350 L300 250 M80 250 L200 130 L320 250 M160 350 L160 290 L240 290 L240 350 M130 200 L130 180 L160 180 L160 220"
  },
  {
    id: 47,
    answer: "car",
    hints: ["vehicle", "drive", "wheels"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M80 220 L80 260 L320 260 L320 220 Q320 180 280 180 L240 180 L220 140 L140 140 L120 180 L120 180 Q80 180 80 220 M120 260 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M220 260 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0"
  },
  {
    id: 48,
    answer: "book",
    hints: ["read", "pages", "story"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M120 120 L120 280 L280 280 L280 120 Z M140 120 L140 280 M160 150 L260 150 M160 180 L260 180 M160 210 L260 210 M160 240 L220 240"
  },
  {
    id: 49,
    answer: "phone",
    hints: ["call", "mobile", "screen"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M150 100 Q140 100 140 110 L140 290 Q140 300 150 300 L250 300 Q260 300 260 290 L260 110 Q260 100 250 100 Z M160 120 L240 120 L240 250 L160 250 Z M195 275 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0"
  },
  {
    id: 50,
    answer: "umbrella",
    hints: ["rain", "weather", "shade"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M200 100 Q100 100 100 180 L120 180 Q120 150 140 150 Q160 150 160 180 L180 180 Q180 150 200 150 Q220 150 220 180 L240 180 Q240 150 260 150 Q280 150 280 180 L300 180 Q300 100 200 100 M200 100 L200 320 Q200 340 180 340"
  },
  {
    id: 51,
    answer: "balloon",
    hints: ["party", "float", "air"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M200 100 Q140 100 140 170 Q140 240 200 260 Q260 240 260 170 Q260 100 200 100 M200 260 L200 280 Q195 290 200 300 Q205 310 200 320 Q195 330 200 340"
  },
  {
    id: 52,
    answer: "guitar",
    hints: ["music", "instrument", "strings"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M220 100 L220 180 L260 180 L260 100 Z M240 180 L240 240 M200 300 Q160 300 160 260 Q160 220 200 220 Q240 220 280 220 Q320 220 320 260 Q320 300 280 300 Q240 300 200 300 M220 260 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0"
  },
  {
    id: 53,
    answer: "snowman",
    hints: ["winter", "snow", "cold"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M200 320 m-50 0 a50 40 0 1 0 100 0 a50 40 0 1 0 -100 0 M200 240 m-35 0 a35 30 0 1 0 70 0 a35 30 0 1 0 -70 0 M200 170 m-25 0 a25 22 0 1 0 50 0 a25 22 0 1 0 -50 0 M185 165 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M205 165 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M190 180 L200 185 L210 180 M200 148 L200 120 L230 140"
  },
  {
    id: 54,
    answer: "heart",
    hints: ["love", "valentine", "emotion"],
    category: "Symbols",
    difficulty: "easy",
    pathData: "M200 300 Q100 220 100 160 Q100 100 150 100 Q200 100 200 150 Q200 100 250 100 Q300 100 300 160 Q300 220 200 300"
  },
  {
    id: 55,
    answer: "key",
    hints: ["lock", "door", "unlock"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M160 200 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0 M240 200 L320 200 L320 220 L300 220 L300 200 M280 200 L280 230"
  },
  {
    id: 56,
    answer: "clock",
    hints: ["time", "watch", "hours"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M200 80 Q320 80 320 200 Q320 320 200 320 Q80 320 80 200 Q80 80 200 80 M200 100 L200 110 M200 290 L200 300 M100 200 L110 200 M290 200 L300 200 M200 200 L200 140 M200 200 L250 200"
  },
  {
    id: 57,
    answer: "lamp",
    hints: ["light", "bulb", "bright"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M140 180 L200 100 L260 180 L260 220 L140 220 Z M180 220 L180 280 L220 280 L220 220 M160 280 L240 280 L250 300 L150 300 Z"
  },
  {
    id: 58,
    answer: "cup",
    hints: ["drink", "coffee", "mug"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M140 140 L140 280 L260 280 L260 140 Z M260 160 Q300 160 300 200 Q300 240 260 240"
  },
  {
    id: 59,
    answer: "hat",
    hints: ["head", "wear", "cap"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M100 220 L300 220 M140 220 L140 160 Q140 120 200 120 Q260 120 260 160 L260 220 M120 220 L120 240 Q120 260 200 260 Q280 260 280 240 L280 220"
  },
  {
    id: 60,
    answer: "glasses",
    hints: ["eyes", "see", "wear"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M100 200 Q100 160 140 160 Q180 160 180 200 Q180 240 140 240 Q100 240 100 200 M220 200 Q220 160 260 160 Q300 160 300 200 Q300 240 260 240 Q220 240 220 200 M180 200 L220 200 M100 180 L80 170 M300 180 L320 170"
  },
  {
    id: 61,
    answer: "pencil",
    hints: ["write", "draw", "school"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M140 300 L120 280 L280 120 L300 140 Z M120 280 L100 320 L140 300 M260 140 L280 160"
  },
  {
    id: 62,
    answer: "scissors",
    hints: ["cut", "paper", "sharp"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M160 160 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M160 240 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M220 170 L280 200 L220 230 M200 180 L260 200 M200 220 L260 200"
  },
  {
    id: 63,
    answer: "camera",
    hints: ["photo", "picture", "lens"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M100 160 L100 280 L300 280 L300 160 L240 160 L220 130 L180 130 L160 160 Z M200 220 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0 M200 220 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M120 180 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0"
  },
  {
    id: 64,
    answer: "television",
    hints: ["watch", "screen", "show"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M100 120 L100 280 L300 280 L300 120 Z M120 140 L280 140 L280 240 L120 240 Z M160 280 L160 320 M240 280 L240 320 M140 320 L260 320"
  },
  {
    id: 65,
    answer: "candle",
    hints: ["light", "fire", "wax"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M180 180 L180 320 L220 320 L220 180 Z M200 180 L200 160 M195 140 Q200 100 205 140 Q215 160 200 160 Q185 160 195 140"
  },
  {
    id: 66,
    answer: "gift",
    hints: ["present", "birthday", "ribbon"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M120 180 L120 300 L280 300 L280 180 Z M120 180 L280 180 L280 150 L120 150 Z M200 150 L200 300 M120 165 L280 165 M180 150 Q180 120 200 120 Q180 100 200 100 M220 150 Q220 120 200 120 Q220 100 200 100"
  },
  {
    id: 67,
    answer: "bell",
    hints: ["ring", "sound", "christmas"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M200 100 L200 120 M160 140 Q140 160 140 220 L140 240 L120 260 L280 260 L260 240 L260 220 Q260 160 240 140 Q220 120 200 120 Q180 120 160 140 M185 260 Q185 290 200 290 Q215 290 215 260"
  },
  {
    id: 68,
    answer: "tent",
    hints: ["camping", "outdoor", "sleep"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M80 280 L200 100 L320 280 Z M200 100 L200 280 M170 200 L170 280"
  },
  {
    id: 69,
    answer: "kite",
    hints: ["fly", "wind", "string"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M200 80 L280 200 L200 280 L120 200 Z M200 80 L200 280 M120 200 L280 200 M200 280 L200 320 Q190 340 200 360 Q210 380 200 400"
  },
  {
    id: 70,
    answer: "ladder",
    hints: ["climb", "steps", "tall"],
    category: "Objects",
    difficulty: "easy",
    pathData: "M160 80 L160 320 M240 80 L240 320 M160 120 L240 120 M160 160 L240 160 M160 200 L240 200 M160 240 L240 240 M160 280 L240 280"
  },

  // Medium difficulty
  {
    id: 71,
    answer: "airplane",
    hints: ["fly", "travel", "sky"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M100 200 L280 200 L300 180 L320 180 L300 200 L300 220 L320 220 L300 220 L280 200 M180 200 L180 160 L200 140 L220 160 L220 200 M180 200 L160 240 L240 240 L220 200"
  },
  {
    id: 72,
    answer: "rocket",
    hints: ["space", "launch", "astronaut"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 80 Q220 100 220 160 L220 260 L240 280 L240 320 L220 300 L220 320 L200 300 L180 320 L180 300 L160 320 L160 280 L180 260 L180 160 Q180 100 200 80 M190 180 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M175 260 L180 300 L200 280 L220 300 L225 260"
  },
  {
    id: 73,
    answer: "bicycle",
    hints: ["ride", "wheels", "pedal"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M120 240 a50 50 0 1 0 100 0 a50 50 0 1 0 -100 0 M200 240 a50 50 0 1 0 100 0 a50 50 0 1 0 -100 0 M170 240 L200 180 L250 180 L250 240 M200 180 L180 140 L200 140 M230 180 L210 160"
  },
  {
    id: 74,
    answer: "train",
    hints: ["tracks", "travel", "choo choo"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M100 180 L100 260 L180 260 L180 180 L140 160 L100 180 M180 180 L180 260 L280 260 L280 180 Z M100 260 L100 280 L280 280 L280 260 M120 260 a20 20 0 1 0 40 0 M200 260 a20 20 0 1 0 40 0 M120 180 L120 200 L160 200 L160 180 M140 130 L140 160 M130 120 Q140 100 150 120 Q160 140 140 140 Q120 140 130 120"
  },
  {
    id: 75,
    answer: "boat",
    hints: ["water", "sail", "ocean"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M100 240 Q100 280 200 280 Q300 280 300 240 L260 240 L260 180 L200 100 L200 240 Z M200 180 L260 180"
  },
  {
    id: 76,
    answer: "helicopter",
    hints: ["fly", "blades", "hover"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M140 180 Q140 160 200 160 Q260 160 260 180 Q260 220 200 240 Q140 220 140 180 M200 160 L200 120 M120 120 L280 120 M260 200 L300 200 L320 180 L320 220 L300 200 M160 240 L160 260 L240 260 L240 240"
  },
  {
    id: 77,
    answer: "castle",
    hints: ["king", "medieval", "tower"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M120 300 L120 180 L100 180 L100 140 L120 140 L120 120 L140 120 L140 140 L160 140 L160 180 L120 180 M280 300 L280 180 L300 180 L300 140 L280 140 L280 120 L260 120 L260 140 L240 140 L240 180 L280 180 M160 300 L160 200 L240 200 L240 300 M185 300 L185 250 L215 250 L215 300 M180 230 a10 10 0 1 0 20 0 M200 230 a10 10 0 1 0 20 0"
  },
  {
    id: 78,
    answer: "robot",
    hints: ["machine", "metal", "ai"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M150 150 L150 220 L250 220 L250 150 Z M180 120 L180 150 M220 120 L220 150 M195 120 Q200 100 205 120 Q210 140 200 140 Q190 140 195 120 M165 175 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M205 175 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M185 200 L215 200 M150 220 L150 300 L180 300 L180 260 L150 260 M250 220 L250 300 L220 300 L220 260 L250 260 M120 180 L150 180 L150 200 L120 200 M280 180 L250 180 L250 200 L280 200"
  },
  {
    id: 79,
    answer: "dinosaur",
    hints: ["extinct", "prehistoric", "roar"],
    category: "Animals",
    difficulty: "medium",
    pathData: "M120 180 L140 120 L160 160 L200 100 L200 160 L240 160 L280 180 L320 180 L320 200 L280 200 L280 280 L260 280 L260 220 L240 280 L220 280 L220 200 L180 200 L180 280 L160 280 L160 200 L120 200 Z M225 170 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M260 180 L280 170"
  },
  {
    id: 80,
    answer: "dragon",
    hints: ["fire", "wings", "mythical"],
    category: "Animals",
    difficulty: "medium",
    pathData: "M100 200 Q100 160 150 160 Q180 160 180 190 Q180 220 150 240 L100 280 M180 190 Q200 170 220 180 L260 160 Q300 140 320 180 L300 200 L280 180 M250 180 L280 220 M180 190 L200 250 L180 280 M200 250 L220 280 M130 175 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M100 200 L80 180 M100 210 L70 200 M100 220 L80 230"
  },
  {
    id: 81,
    answer: "unicorn",
    hints: ["horn", "magic", "horse"],
    category: "Animals",
    difficulty: "medium",
    pathData: "M120 200 Q120 160 160 160 Q200 160 200 200 Q200 240 160 260 L120 280 M200 200 L260 200 Q300 200 300 240 L300 300 M260 200 L260 300 M160 160 L180 100 M150 180 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M120 180 L100 160 L95 180 M200 180 L220 160 L225 180 M180 220 L180 240"
  },
  {
    id: 82,
    answer: "mermaid",
    hints: ["ocean", "fish tail", "mythical"],
    category: "Animals",
    difficulty: "medium",
    pathData: "M200 120 Q220 120 220 140 Q220 160 200 160 Q180 160 180 140 Q180 120 200 120 M185 135 a5 5 0 1 0 10 0 M205 135 a5 5 0 1 0 10 0 M190 150 Q200 155 210 150 M180 160 Q160 180 170 200 L170 240 Q170 280 200 300 Q230 280 230 240 L230 200 Q240 180 220 160 M200 300 L180 320 L160 300 M200 300 L220 320 L240 300 M160 180 L140 160 M240 180 L260 160"
  },
  {
    id: 83,
    answer: "pirate",
    hints: ["ship", "treasure", "eyepatch"],
    category: "People",
    difficulty: "medium",
    pathData: "M200 100 Q240 100 240 140 Q240 180 200 180 Q160 180 160 140 Q160 100 200 100 M175 130 a8 8 0 1 0 16 0 M205 125 L230 125 L230 145 L205 145 Z M190 155 Q200 165 210 155 M160 100 L280 100 L280 90 L160 90 Z M160 90 Q160 70 200 70 Q240 70 240 90 M180 180 Q160 200 160 240 L240 240 Q240 200 220 180"
  },
  {
    id: 84,
    answer: "wizard",
    hints: ["magic", "wand", "hat"],
    category: "People",
    difficulty: "medium",
    pathData: "M200 140 Q230 140 230 170 Q230 200 200 200 Q170 200 170 170 Q170 140 200 140 M180 160 a6 6 0 1 0 12 0 M208 160 a6 6 0 1 0 12 0 M190 180 Q200 190 210 180 M170 140 L200 60 L230 140 M185 100 a5 5 0 1 0 10 0 M205 110 a5 5 0 1 0 10 0 M180 200 Q150 220 150 280 L250 280 Q250 220 220 200 M260 220 L320 180"
  },
  {
    id: 85,
    answer: "ninja",
    hints: ["stealth", "sword", "mask"],
    category: "People",
    difficulty: "medium",
    pathData: "M200 100 Q240 100 240 140 Q240 180 200 180 Q160 180 160 140 Q160 100 200 100 M170 130 L230 130 L230 145 L170 145 M180 140 a5 5 0 1 0 10 0 M210 140 a5 5 0 1 0 10 0 M180 180 L160 280 L240 280 L220 180 M240 130 L280 120 L320 130 L280 140 Z"
  },
  {
    id: 86,
    answer: "superhero",
    hints: ["cape", "powers", "mask"],
    category: "People",
    difficulty: "medium",
    pathData: "M200 100 Q230 100 230 130 Q230 160 200 160 Q170 160 170 130 Q170 100 200 100 M175 120 L195 120 L195 135 L175 135 M205 120 L225 120 L225 135 L205 135 M190 145 Q200 155 210 145 M170 160 L140 220 L160 220 L160 280 L240 280 L240 220 L260 220 L230 160 M230 160 L260 180 L280 280 L240 220 M170 160 L140 180 L120 280 L160 220"
  },
  {
    id: 87,
    answer: "alien",
    hints: ["space", "green", "ufo"],
    category: "People",
    difficulty: "medium",
    pathData: "M200 80 Q280 80 280 160 Q280 220 200 240 Q120 220 120 160 Q120 80 200 80 M150 140 Q150 120 170 120 Q190 120 190 140 Q190 170 170 170 Q150 170 150 140 M210 140 Q210 120 230 120 Q250 120 250 140 Q250 170 230 170 Q210 170 210 140 M165 145 a10 10 0 1 0 20 0 M215 145 a10 10 0 1 0 20 0 M190 200 L210 200"
  },
  {
    id: 88,
    answer: "ghost",
    hints: ["spooky", "halloween", "boo"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 100 Q280 100 280 180 L280 280 Q260 260 240 280 Q220 260 200 280 Q180 260 160 280 Q140 260 120 280 L120 180 Q120 100 200 100 M165 160 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M205 160 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0 M180 200 Q200 220 220 200"
  },
  {
    id: 89,
    answer: "pumpkin",
    hints: ["halloween", "orange", "jack"],
    category: "Food",
    difficulty: "medium",
    pathData: "M200 100 Q280 100 300 180 Q300 280 200 300 Q100 280 100 180 Q120 100 200 100 M200 100 L200 80 M210 85 Q230 75 250 80 M200 100 Q200 180 200 300 M150 180 L170 200 L150 220 M250 180 L230 200 L250 220 M170 250 L180 240 L200 260 L220 240 L230 250"
  },
  {
    id: 90,
    answer: "skull",
    hints: ["bone", "skeleton", "head"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 100 Q280 100 280 180 Q280 260 200 280 Q120 260 120 180 Q120 100 200 100 M155 160 a25 25 0 1 0 50 0 a25 25 0 1 0 -50 0 M195 160 a25 25 0 1 0 50 0 a25 25 0 1 0 -50 0 M185 220 L185 260 M200 220 L200 260 M215 220 L215 260 M175 230 L225 230"
  },
  {
    id: 91,
    answer: "crown",
    hints: ["king", "queen", "royal"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M120 280 L120 180 L160 220 L200 140 L240 220 L280 180 L280 280 Z M135 180 a10 10 0 1 0 20 0 M185 160 a10 10 0 1 0 20 0 M245 180 a10 10 0 1 0 20 0"
  },
  {
    id: 92,
    answer: "sword",
    hints: ["weapon", "knight", "blade"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 80 L200 240 M180 240 L220 240 M190 250 L190 300 L210 300 L210 250 M160 240 L180 220 L180 240 M240 240 L220 220 L220 240"
  },
  {
    id: 93,
    answer: "shield",
    hints: ["protect", "knight", "defense"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M120 120 L120 220 Q120 300 200 320 Q280 300 280 220 L280 120 Z M200 140 L200 280 M140 180 L260 180"
  },
  {
    id: 94,
    answer: "treasure",
    hints: ["gold", "chest", "pirate"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M120 180 L120 280 L280 280 L280 180 Z M120 180 Q120 140 200 140 Q280 140 280 180 M195 200 a20 15 0 1 0 40 0 M195 200 L195 230 L235 230 L235 200"
  },
  {
    id: 95,
    answer: "trophy",
    hints: ["winner", "gold", "prize"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M160 120 L160 200 Q160 240 200 260 Q240 240 240 200 L240 120 Z M160 140 Q120 140 120 180 Q120 200 160 200 M240 140 Q280 140 280 180 Q280 200 240 200 M200 260 L200 290 M160 290 L240 290 L250 310 L150 310 Z"
  },
  {
    id: 96,
    answer: "diamond",
    hints: ["gem", "sparkle", "precious"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M140 160 L200 100 L260 160 L200 300 Z M140 160 L260 160 M170 160 L200 100 L230 160 M140 160 L200 200 L260 160"
  },
  {
    id: 97,
    answer: "anchor",
    hints: ["ship", "ocean", "heavy"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 100 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M200 120 L200 280 M160 160 L240 160 M120 280 Q120 220 200 220 Q280 220 280 280 M120 280 L140 260 M280 280 L260 260"
  },
  {
    id: 98,
    answer: "compass",
    hints: ["direction", "north", "navigate"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M200 80 Q320 80 320 200 Q320 320 200 320 Q80 320 80 200 Q80 80 200 80 M200 100 L200 120 M200 280 L200 300 M100 200 L120 200 M280 200 L300 200 M200 200 L160 140 L200 160 L240 140 L200 200 L240 260 L200 240 L160 260 Z"
  },
  {
    id: 99,
    answer: "hourglass",
    hints: ["time", "sand", "wait"],
    category: "Objects",
    difficulty: "medium",
    pathData: "M140 100 L260 100 M140 100 L140 120 Q140 180 200 200 Q140 220 140 280 L140 300 M260 100 L260 120 Q260 180 200 200 Q260 220 260 280 L260 300 M140 300 L260 300 M160 120 L160 140 Q160 180 200 200 M240 120 L240 140 Q240 180 200 200"
  },
  {
    id: 100,
    answer: "volcano",
    hints: ["lava", "erupt", "mountain"],
    category: "Nature",
    difficulty: "medium",
    pathData: "M80 300 L160 140 L180 160 L200 120 L220 160 L240 140 L320 300 Z M180 120 L180 80 Q200 60 220 80 M200 120 L200 90 Q210 80 220 90 M165 140 Q180 120 195 140 M205 140 Q220 120 235 140"
  }
];

// Combine base drawings with procedural drawings for production
export const drawings: Drawing[] = [...baseDrawings, ...proceduralDrawings];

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
