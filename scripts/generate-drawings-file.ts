import * as fs from "fs";

interface Drawing {
  id: number;
  answer: string;
  hints: string[];
  category: string;
  difficulty: string;
  pathData: string;
}

function circle(cx: number, cy: number, r: number): string {
  return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy}`;
}

function rect(x: number, y: number, w: number, h: number): string {
  return `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
}

function line(x1: number, y1: number, x2: number, y2: number): string {
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

function triangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): string {
  return `M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} Z`;
}

const drawings: Drawing[] = [];
let nextId = 200;

function addDrawing(answer: string, hints: string[], category: string, difficulty: string, pathData: string) {
  drawings.push({ id: nextId++, answer, hints, category, difficulty, pathData });
}

// Basic shapes
const shapes = [
  { name: "circle", path: circle(150, 150, 70) },
  { name: "square", path: rect(80, 80, 140, 140) },
  { name: "triangle", path: triangle(150, 60, 60, 240, 240, 240) },
  { name: "rectangle", path: rect(70, 100, 160, 100) },
  { name: "oval", path: `M 80 150 A 70 50 0 1 0 220 150 A 70 50 0 1 0 80 150` },
  { name: "diamond", path: `M 150 70 L 210 150 L 150 230 L 90 150 Z` },
  { name: "pentagon", path: (() => { let p = ""; for (let i = 0; i < 5; i++) { const a = (Math.PI * 2 / 5) * i - Math.PI/2; const x = 150 + 80 * Math.cos(a); const y = 150 + 80 * Math.sin(a); p += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`; } return p + " Z"; })() },
  { name: "hexagon", path: (() => { let p = ""; for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; const x = 150 + 80 * Math.cos(a); const y = 150 + 80 * Math.sin(a); p += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`; } return p + " Z"; })() },
  { name: "octagon", path: (() => { let p = ""; for (let i = 0; i < 8; i++) { const a = (Math.PI * 2 / 8) * i - Math.PI/8; const x = 150 + 80 * Math.cos(a); const y = 150 + 80 * Math.sin(a); p += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`; } return p + " Z"; })() },
  { name: "star", path: (() => { let p = ""; for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI/2; const r = i % 2 === 0 ? 80 : 35; const x = 150 + r * Math.cos(a); const y = 150 + r * Math.sin(a); p += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`; } return p + " Z"; })() },
  { name: "heart", path: `M 150 100 Q 100 50 100 120 Q 100 180 150 230 Q 200 180 200 120 Q 200 50 150 100` },
  { name: "crescent", path: `M 150 70 A 80 80 0 1 1 150 230 A 56 56 0 1 0 150 70` },
  { name: "arrow", path: `M 150 60 L 220 130 L 180 130 L 180 240 L 120 240 L 120 130 L 80 130 Z` },
  { name: "cross", path: `M 130 70 L 170 70 L 170 130 L 230 130 L 230 170 L 170 170 L 170 230 L 130 230 L 130 170 L 70 170 L 70 130 L 130 130 Z` },
  { name: "plus", path: `M 130 70 L 170 70 L 170 130 L 230 130 L 230 170 L 170 170 L 170 230 L 130 230 L 130 170 L 70 170 L 70 130 L 130 130 Z` },
];

for (const shape of shapes) {
  addDrawing(shape.name, ["shapes"], "Shapes", "medium", shape.path);
}

// Numbers
for (let i = 0; i <= 9; i++) {
  const numberPaths: Record<number, string> = {
    0: `M 120 80 Q 80 80 80 150 Q 80 220 120 220 L 180 220 Q 220 220 220 150 Q 220 80 180 80 Z M 120 100 Q 100 100 100 150 Q 100 200 120 200 L 180 200 Q 200 200 200 150 Q 200 100 180 100 Z`,
    1: `M 150 80 L 150 220 M 130 100 L 150 80`,
    2: `M 100 100 Q 100 80 150 80 Q 200 80 200 120 Q 200 160 150 180 L 100 220 L 200 220`,
    3: `M 100 80 L 200 80 L 150 140 Q 200 150 200 180 Q 200 220 150 220 Q 100 220 100 200`,
    4: `M 180 220 L 180 80 L 100 160 L 220 160`,
    5: `M 200 80 L 100 80 L 100 140 Q 150 130 180 150 Q 200 180 150 220 Q 100 220 100 200`,
    6: `M 180 80 Q 100 100 100 160 Q 100 220 150 220 Q 200 220 200 180 Q 200 140 150 140 Q 100 140 100 160`,
    7: `M 100 80 L 200 80 L 140 220`,
    8: `M 150 80 Q 100 80 100 120 Q 100 150 150 150 Q 200 150 200 120 Q 200 80 150 80 M 150 150 Q 100 150 100 190 Q 100 220 150 220 Q 200 220 200 190 Q 200 150 150 150`,
    9: `M 120 220 Q 200 200 200 140 Q 200 80 150 80 Q 100 80 100 120 Q 100 160 150 160 Q 200 160 200 140`,
  };
  addDrawing(`number ${i}`, ["numbers"], "Numbers", "easy", numberPaths[i] || circle(150, 150, 60));
}

// Letters
const letterPaths: Record<string, string> = {
  A: `M 150 60 L 80 240 M 150 60 L 220 240 M 105 170 L 195 170`,
  B: `M 80 60 L 80 240 M 80 60 L 160 60 Q 200 60 200 100 Q 200 150 160 150 L 80 150 M 80 150 L 170 150 Q 220 150 220 195 Q 220 240 170 240 L 80 240`,
  C: `M 220 100 Q 180 60 150 60 Q 80 60 80 150 Q 80 240 150 240 Q 180 240 220 200`,
  D: `M 80 60 L 80 240 M 80 60 L 150 60 Q 220 60 220 150 Q 220 240 150 240 L 80 240`,
  E: `M 200 60 L 80 60 L 80 240 L 200 240 M 80 150 L 170 150`,
  F: `M 200 60 L 80 60 L 80 240 M 80 150 L 160 150`,
  G: `M 200 100 Q 150 60 100 100 Q 80 140 80 150 Q 80 240 150 240 Q 200 240 200 200 L 200 150 L 160 150`,
  H: `M 80 60 L 80 240 M 220 60 L 220 240 M 80 150 L 220 150`,
  I: `M 100 60 L 200 60 M 150 60 L 150 240 M 100 240 L 200 240`,
  J: `M 100 60 L 200 60 M 170 60 L 170 200 Q 170 240 130 240 Q 90 240 90 210`,
  K: `M 80 60 L 80 240 M 200 60 L 80 150 L 200 240`,
  L: `M 80 60 L 80 240 L 200 240`,
  M: `M 80 240 L 80 60 L 150 150 L 220 60 L 220 240`,
  N: `M 80 240 L 80 60 L 220 240 L 220 60`,
  O: `M 150 60 Q 80 60 80 150 Q 80 240 150 240 Q 220 240 220 150 Q 220 60 150 60`,
  P: `M 80 60 L 80 240 M 80 60 L 160 60 Q 200 60 200 110 Q 200 160 160 160 L 80 160`,
  Q: `M 150 60 Q 80 60 80 150 Q 80 240 150 240 Q 220 240 220 150 Q 220 60 150 60 M 180 200 L 230 250`,
  R: `M 80 60 L 80 240 M 80 60 L 160 60 Q 200 60 200 110 Q 200 160 160 160 L 80 160 M 140 160 L 200 240`,
  S: `M 200 100 Q 200 60 150 60 Q 80 60 80 110 Q 80 150 150 150 Q 220 150 220 190 Q 220 240 150 240 Q 80 240 80 200`,
  T: `M 80 60 L 220 60 M 150 60 L 150 240`,
  U: `M 80 60 L 80 200 Q 80 240 150 240 Q 220 240 220 200 L 220 60`,
  V: `M 80 60 L 150 240 L 220 60`,
  W: `M 60 60 L 100 240 L 150 120 L 200 240 L 240 60`,
  X: `M 80 60 L 220 240 M 220 60 L 80 240`,
  Y: `M 80 60 L 150 150 L 220 60 M 150 150 L 150 240`,
  Z: `M 80 60 L 220 60 L 80 240 L 220 240`,
};

for (const [letter, path] of Object.entries(letterPaths)) {
  addDrawing(`letter ${letter}`, ["letters"], "Letters", "medium", path);
}

// Food items
const foodItems = [
  { name: "apple", path: circle(150, 160, 60) + " " + rect(145, 90, 10, 30) + " " + `M 155 100 Q 180 80 190 90` },
  { name: "banana", path: `M 100 200 Q 80 150 120 100 Q 160 60 200 80 Q 240 100 220 150 Q 200 200 150 220 Q 100 230 100 200` },
  { name: "grape", path: circle(120, 120, 25) + " " + circle(160, 120, 25) + " " + circle(100, 160, 25) + " " + circle(140, 160, 25) + " " + circle(180, 160, 25) + " " + circle(120, 200, 25) + " " + circle(160, 200, 25) },
  { name: "orange", path: circle(150, 150, 65) + " " + line(150, 85, 150, 70) + " " + `M 150 85 Q 170 75 175 90` },
  { name: "watermelon", path: `M 60 200 Q 150 80 240 200 Z` + " " + circle(120, 160, 5) + " " + circle(150, 140, 5) + " " + circle(180, 160, 5) + " " + circle(135, 175, 5) + " " + circle(165, 175, 5) },
  { name: "strawberry", path: `M 150 70 Q 100 100 100 160 Q 100 220 150 230 Q 200 220 200 160 Q 200 100 150 70` + " " + circle(130, 140, 5) + " " + circle(170, 140, 5) + " " + circle(150, 170, 5) + " " + circle(130, 195, 5) + " " + circle(170, 195, 5) },
  { name: "cherry", path: circle(120, 180, 35) + " " + circle(180, 180, 35) + " " + `M 120 145 Q 150 80 180 145` },
  { name: "pear", path: circle(150, 190, 55) + " " + circle(150, 120, 35) + " " + line(150, 85, 150, 60) },
  { name: "lemon", path: `M 150 70 Q 200 90 210 150 Q 200 210 150 230 Q 100 210 90 150 Q 100 90 150 70` },
  { name: "pizza", path: triangle(150, 60, 60, 260, 240, 260) + " " + circle(130, 150, 15) + " " + circle(170, 150, 15) + " " + circle(150, 200, 15) },
  { name: "hamburger", path: `M 80 100 Q 150 70 220 100` + " " + rect(75, 100, 150, 25) + " " + rect(80, 125, 140, 20) + " " + rect(75, 145, 150, 25) + " " + `M 80 200 Q 150 230 220 200` },
  { name: "hotdog", path: `M 80 150 Q 80 110 130 110 L 170 110 Q 220 110 220 150 Q 220 190 170 190 L 130 190 Q 80 190 80 150` + " " + `M 90 140 Q 130 160 170 140 Q 210 120 220 150` },
  { name: "donut", path: circle(150, 150, 65) + " " + circle(150, 150, 25) },
  { name: "cookie", path: circle(150, 150, 70) + " " + circle(120, 130, 10) + " " + circle(175, 135, 10) + " " + circle(140, 175, 10) + " " + circle(180, 180, 10) },
  { name: "cake", path: rect(80, 150, 140, 80) + " " + `M 80 150 Q 150 110 220 150` + " " + line(150, 100, 150, 150) + " " + circle(150, 90, 10) },
  { name: "ice cream", path: triangle(120, 170, 150, 260, 180, 170) + " " + circle(150, 140, 45) + " " + circle(120, 115, 30) + " " + circle(180, 115, 30) },
  { name: "cupcake", path: `M 100 170 L 115 250 L 185 250 L 200 170 Z` + " " + circle(150, 140, 45) + " " + circle(120, 120, 25) + " " + circle(180, 120, 25) },
  { name: "bread", path: `M 100 200 L 100 140 Q 150 90 200 140 L 200 200 Z` },
  { name: "egg", path: `M 150 70 Q 200 90 200 160 Q 200 230 150 240 Q 100 230 100 160 Q 100 90 150 70` },
  { name: "cheese", path: triangle(80, 220, 220, 220, 150, 80) + " " + circle(130, 160, 15) + " " + circle(175, 180, 12) + " " + circle(150, 195, 10) },
];

for (const item of foodItems) {
  addDrawing(item.name, ["food"], "Food", "easy", item.path);
}

// Animals
const animalItems = [
  { name: "ant", path: circle(100, 150, 18) + " " + circle(140, 150, 22) + " " + circle(185, 150, 28) + " " + line(82, 140, 65, 115) + " " + line(82, 160, 65, 185) + " " + line(100, 170, 90, 200) + " " + line(140, 170, 130, 200) + " " + line(170, 170, 165, 200) + " " + line(195, 170, 205, 200) },
  { name: "bee", path: circle(125, 150, 35) + " " + circle(185, 150, 25) + " " + `M 115 115 Q 80 80 100 115` + " " + `M 135 115 Q 105 80 125 115` },
  { name: "ladybug", path: circle(150, 150, 60) + " " + line(150, 90, 150, 210) + " " + circle(150, 100, 20) + " " + circle(120, 140, 10) + " " + circle(180, 140, 10) + " " + circle(130, 185, 10) + " " + circle(170, 185, 10) },
  { name: "snail", path: `M 80 190 Q 130 160 180 190 Q 220 210 200 185` + " " + circle(200, 140, 45) + " " + circle(200, 140, 28) + " " + circle(200, 140, 14) + " " + line(170, 115, 150, 85) + " " + line(195, 100, 175, 70) },
  { name: "crab", path: circle(150, 165, 50) + " " + `M 100 145 L 60 100 L 75 80 L 95 100` + " " + `M 200 145 L 240 100 L 225 80 L 205 100` + " " + circle(130, 150, 10) + " " + circle(170, 150, 10) },
  { name: "octopus", path: circle(150, 105, 50) + " " + `M 100 145 Q 80 210 100 230` + " " + `M 125 155 Q 105 220 125 240` + " " + `M 150 160 Q 150 230 150 250` + " " + `M 175 155 Q 195 220 175 240` + " " + `M 200 145 Q 220 210 200 230` },
  { name: "whale", path: `M 70 150 Q 150 80 230 150 Q 150 220 70 150` + " " + `M 230 150 L 270 120 L 270 180 Z` + " " + circle(115, 140, 10) + " " + `M 150 80 Q 160 60 150 50` },
  { name: "dolphin", path: `M 70 150 Q 150 100 230 150 Q 150 180 70 150` + " " + `M 230 150 L 270 130 L 260 150 L 270 170 L 230 150` + " " + triangle(150, 100, 140, 135, 160, 135) + " " + circle(95, 145, 8) },
  { name: "shark", path: `M 50 150 Q 150 100 250 150 Q 150 180 50 150` + " " + triangle(150, 100, 140, 140, 160, 140) + " " + `M 250 150 L 290 130 L 280 150 L 290 170 L 250 150` + " " + circle(95, 145, 8) },
  { name: "starfish", path: (() => { let p = ""; for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI/2; const r = i % 2 === 0 ? 80 : 30; const x = 150 + r * Math.cos(a); const y = 150 + r * Math.sin(a); p += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`; } return p + " Z"; })() },
  { name: "jellyfish", path: `M 80 125 Q 80 85 150 85 Q 220 85 220 125 Q 150 165 80 125` + " " + `M 100 145 Q 90 210 100 230` + " " + `M 135 155 Q 125 220 135 240` + " " + `M 170 155 Q 180 220 170 240` + " " + `M 200 145 Q 210 210 200 230` },
  { name: "turtle", path: circle(150, 150, 60) + " " + circle(230, 150, 25) + " " + circle(90, 200, 20) + " " + circle(210, 200, 20) + " " + circle(90, 120, 20) + " " + circle(210, 120, 20) },
  { name: "frog", path: circle(150, 160, 55) + " " + circle(110, 110, 30) + " " + circle(190, 110, 30) + " " + circle(110, 105, 10) + " " + circle(190, 105, 10) },
  { name: "penguin", path: `M 150 60 Q 100 80 100 160 Q 100 240 150 250 Q 200 240 200 160 Q 200 80 150 60` + " " + circle(150, 110, 35) + " " + circle(135, 100, 8) + " " + circle(165, 100, 8) + " " + triangle(150, 115, 140, 135, 160, 135) },
  { name: "owl", path: circle(150, 150, 60) + " " + circle(120, 130, 28) + " " + circle(180, 130, 28) + " " + circle(120, 130, 12) + " " + circle(180, 130, 12) + " " + triangle(150, 155, 140, 175, 160, 175) + " " + triangle(105, 90, 85, 100, 115, 110) + " " + triangle(195, 90, 185, 110, 215, 100) },
  { name: "parrot", path: circle(150, 115, 35) + " " + circle(150, 180, 50) + " " + `M 150, 85 Q 120 70 130 90` + " " + `M 185 120 L 220 110 L 210 125` + " " + circle(165, 110, 8) + " " + `M 130 230 L 130 280` + " " + `M 170 230 L 170 280` },
  { name: "flamingo", path: circle(150, 95, 28) + " " + `M 150 123 Q 140 185 115 210 Q 95 230 115 255` + " " + `M 178 100 L 215 92 L 205 105` + " " + circle(162, 90, 7) },
];

for (const item of animalItems) {
  addDrawing(item.name, ["animals"], "Animals", "medium", item.path);
}

// Objects
const objectItems = [
  { name: "house", path: rect(80, 160, 140, 100) + " " + triangle(150, 80, 60, 160, 240, 160) + " " + rect(130, 200, 40, 60) + " " + rect(100, 180, 30, 30) + " " + rect(170, 180, 30, 30) },
  { name: "car", path: rect(60, 140, 180, 70) + " " + `M 100 140 L 120 100 L 180 100 L 200 140` + " " + circle(100, 210, 25) + " " + circle(200, 210, 25) },
  { name: "airplane", path: `M 150 60 L 120 240 L 60 200 L 120 240 L 180 240 L 240 200 L 180 240 L 150 60` + " " + `M 80 140 L 220 140` },
  { name: "boat", path: `M 60 180 L 100 230 L 200 230 L 240 180 Z` + " " + line(150, 80, 150, 180) + " " + triangle(150, 80, 150, 170, 220, 170) },
  { name: "rocket", path: `M 150 50 Q 100 100 100 200 L 200 200 Q 200 100 150 50` + " " + triangle(100, 200, 70, 260, 120, 210) + " " + triangle(200, 200, 180, 210, 230, 260) + " " + circle(150, 130, 25) },
  { name: "bicycle", path: circle(100, 180, 45) + " " + circle(200, 180, 45) + " " + `M 100 180 L 150 120 L 200 180` + " " + `M 150 120 L 150 90 L 175 90` },
  { name: "umbrella", path: `M 70 150 Q 70 80 150 80 Q 230 80 230 150` + " " + line(150, 80, 150, 240) + " " + `M 150 240 Q 130 250 130 230` },
  { name: "key", path: circle(100, 120, 35) + " " + rect(130, 110, 100, 20) + " " + rect(190, 130, 20, 30) + " " + rect(215, 130, 20, 30) },
  { name: "clock", path: circle(150, 150, 80) + " " + circle(150, 150, 70) + " " + line(150, 150, 150, 100) + " " + line(150, 150, 190, 150) + " " + circle(150, 80, 5) + " " + circle(150, 220, 5) + " " + circle(80, 150, 5) + " " + circle(220, 150, 5) },
  { name: "lamp", path: `M 100 80 Q 100 50 150 50 Q 200 50 200 80 L 180 160 L 120 160 Z` + " " + rect(140, 160, 20, 60) + " " + rect(120, 220, 60, 15) },
  { name: "book", path: rect(80, 80, 140, 160) + " " + line(150, 80, 150, 240) },
  { name: "pencil", path: rect(110, 80, 80, 140) + " " + triangle(150, 250, 110, 220, 190, 220) + " " + rect(110, 60, 80, 25) },
  { name: "scissors", path: circle(100, 120, 30) + " " + circle(200, 120, 30) + " " + `M 100 150 L 150 200 L 200 150` },
  { name: "phone", path: rect(100, 60, 100, 180) + " " + rect(110, 80, 80, 130) + " " + circle(150, 225, 12) },
  { name: "camera", path: rect(70, 100, 160, 120) + " " + circle(150, 160, 40) + " " + circle(150, 160, 25) + " " + rect(180, 80, 40, 25) },
  { name: "television", path: rect(60, 80, 180, 130) + " " + rect(75, 95, 150, 100) + " " + rect(135, 210, 30, 30) + " " + rect(100, 235, 100, 15) },
  { name: "computer", path: rect(70, 60, 160, 120) + " " + rect(130, 180, 40, 35) + " " + rect(95, 210, 110, 20) },
  { name: "guitar", path: circle(150, 200, 55) + " " + rect(145, 60, 10, 145) + " " + rect(130, 45, 40, 20) + " " + circle(150, 200, 20) },
  { name: "drum", path: `M 80 120 Q 80 100 150 100 Q 220 100 220 120` + " " + rect(80, 120, 140, 100) + " " + `M 80 220 Q 80 240 150 240 Q 220 240 220 220` },
  { name: "piano", path: rect(60, 100, 180, 100) + " " + rect(85, 100, 15, 60) + " " + rect(120, 100, 15, 60) + " " + rect(165, 100, 15, 60) + " " + rect(200, 100, 15, 60) },
];

for (const item of objectItems) {
  addDrawing(item.name, ["objects"], "Objects", "medium", item.path);
}

// Nature patterns
const natureItems = [
  { name: "sun", path: circle(150, 150, 45) + " " + line(150, 60, 150, 80) + " " + line(150, 220, 150, 240) + " " + line(60, 150, 80, 150) + " " + line(220, 150, 240, 150) + " " + line(85, 85, 100, 100) + " " + line(200, 100, 215, 85) + " " + line(85, 215, 100, 200) + " " + line(200, 200, 215, 215) },
  { name: "moon", path: `M 150 70 A 80 80 0 1 1 150 230 A 55 55 0 1 0 150 70` },
  { name: "cloud", path: circle(120, 150, 40) + " " + circle(160, 130, 45) + " " + circle(200, 150, 40) + " " + circle(160, 170, 35) },
  { name: "rain", path: circle(120, 100, 35) + " " + circle(160, 85, 40) + " " + circle(195, 100, 35) + " " + line(120, 160, 110, 200) + " " + line(150, 160, 140, 200) + " " + line(180, 160, 170, 200) + " " + line(135, 180, 125, 220) + " " + line(165, 180, 155, 220) },
  { name: "snow", path: line(150, 80, 150, 220) + " " + line(80, 150, 220, 150) + " " + line(100, 100, 200, 200) + " " + line(200, 100, 100, 200) + " " + circle(150, 150, 8) },
  { name: "lightning", path: `M 175 60 L 135 140 L 165 140 L 120 240 L 175 150 L 145 150 Z` },
  { name: "rainbow", path: `M 60 200 Q 60 100 150 100 Q 240 100 240 200` + " " + `M 80 200 Q 80 130 150 130 Q 220 130 220 200` + " " + `M 100 200 Q 100 155 150 155 Q 200 155 200 200` },
  { name: "mountain", path: triangle(150, 60, 50, 240, 250, 240) + " " + triangle(150, 60, 120, 110, 180, 110) },
  { name: "tree", path: rect(135, 200, 30, 60) + " " + triangle(150, 60, 70, 200, 230, 200) },
  { name: "flower", path: circle(150, 150, 20) + " " + circle(150, 100, 25) + " " + circle(150, 200, 25) + " " + circle(100, 150, 25) + " " + circle(200, 150, 25) + " " + circle(115, 115, 22) + " " + circle(185, 115, 22) + " " + circle(115, 185, 22) + " " + circle(185, 185, 22) + " " + rect(145, 195, 10, 60) },
  { name: "leaf", path: `M 150 60 Q 80 120 80 180 Q 80 240 150 250 Q 220 240 220 180 Q 220 120 150 60` + " " + line(150, 60, 150, 250) },
  { name: "wave", path: `M 60 150 Q 100 100 140 150 Q 180 200 220 150 Q 260 100 280 150` },
];

for (const item of natureItems) {
  addDrawing(item.name, ["nature"], "Nature", "easy", item.path);
}

// Abstract patterns
const patternItems = [
  { name: "spiral", path: (() => { let p = `M 150 150`; for (let t = 0; t <= 6 * Math.PI; t += 0.2) { const r = 5 + t * 5; const x = 150 + r * Math.cos(t); const y = 150 + r * Math.sin(t); p += ` L ${x} ${y}`; } return p; })() },
  { name: "zigzag", path: `M 60 130 L 100 170 L 140 130 L 180 170 L 220 130 L 260 170` },
  { name: "circles", path: circle(100, 120, 35) + " " + circle(180, 140, 40) + " " + circle(140, 200, 35) },
  { name: "squares", path: rect(80, 80, 60, 60) + " " + rect(160, 80, 60, 60) + " " + rect(80, 160, 60, 60) + " " + rect(160, 160, 60, 60) },
  { name: "triangles", path: triangle(150, 60, 90, 140, 210, 140) + " " + triangle(110, 150, 60, 230, 160, 230) + " " + triangle(190, 150, 140, 230, 240, 230) },
  { name: "lines", path: line(80, 100, 220, 100) + " " + line(80, 140, 220, 140) + " " + line(80, 180, 220, 180) + " " + line(80, 220, 220, 220) },
  { name: "dots", path: circle(100, 100, 15) + " " + circle(150, 100, 15) + " " + circle(200, 100, 15) + " " + circle(100, 150, 15) + " " + circle(150, 150, 15) + " " + circle(200, 150, 15) + " " + circle(100, 200, 15) + " " + circle(150, 200, 15) + " " + circle(200, 200, 15) },
  { name: "grid", path: line(60, 100, 240, 100) + " " + line(60, 150, 240, 150) + " " + line(60, 200, 240, 200) + " " + line(100, 60, 100, 240) + " " + line(150, 60, 150, 240) + " " + line(200, 60, 200, 240) },
  { name: "rings", path: circle(150, 150, 30) + " " + circle(150, 150, 50) + " " + circle(150, 150, 70) + " " + circle(150, 150, 90) },
  { name: "waves", path: `M 60 120 Q 100 80 140 120 Q 180 160 220 120` + " " + `M 60 160 Q 100 120 140 160 Q 180 200 220 160` + " " + `M 60 200 Q 100 160 140 200 Q 180 240 220 200` },
];

for (const item of patternItems) {
  addDrawing(item.name, ["patterns"], "Patterns", "medium", item.path);
}

// More common words with simple drawings
const commonWords = [
  { name: "ball", path: circle(150, 150, 70) },
  { name: "box", path: rect(80, 80, 140, 140) },
  { name: "cup", path: `M 100 100 L 90 220 L 210 220 L 200 100 Z` + " " + `M 200 140 Q 240 140 240 170 Q 240 200 200 200` },
  { name: "hat", path: `M 60 200 L 240 200 L 200 170 L 100 170 Z` + " " + rect(110, 100, 80, 70) },
  { name: "bed", path: rect(60, 140, 180, 80) + " " + rect(50, 140, 20, 90) + " " + rect(230, 140, 20, 90) + " " + rect(60, 110, 60, 35) },
  { name: "door", path: rect(90, 80, 120, 170) + " " + circle(180, 170, 10) },
  { name: "window", path: rect(80, 80, 140, 140) + " " + line(150, 80, 150, 220) + " " + line(80, 150, 220, 150) },
  { name: "table", path: rect(60, 140, 180, 20) + " " + rect(80, 160, 15, 70) + " " + rect(205, 160, 15, 70) },
  { name: "chair", path: rect(100, 100, 100, 100) + " " + rect(100, 200, 15, 50) + " " + rect(185, 200, 15, 50) + " " + rect(100, 80, 100, 25) },
  { name: "flag", path: rect(80, 80, 15, 170) + " " + rect(95, 80, 120, 80) },
  { name: "bell", path: `M 100 200 Q 100 120 150 100 Q 200 120 200 200 Z` + " " + circle(150, 210, 15) + " " + line(150, 80, 150, 100) + " " + circle(150, 75, 8) },
  { name: "crown", path: `M 80 200 L 80 140 L 120 170 L 150 100 L 180 170 L 220 140 L 220 200 Z` },
  { name: "ring", path: circle(150, 150, 60) + " " + circle(150, 150, 40) + " " + circle(150, 90, 15) },
  { name: "gift", path: rect(80, 120, 140, 120) + " " + rect(70, 100, 160, 25) + " " + line(150, 100, 150, 240) + " " + `M 150 100 Q 120 60 150 60 Q 180 60 150 100` },
  { name: "mail", path: rect(60, 100, 180, 120) + " " + `M 60 100 L 150 170 L 240 100` },
  { name: "bottle", path: rect(115, 100, 70, 130) + " " + rect(130, 60, 40, 45) },
  { name: "jar", path: rect(95, 100, 110, 140) + " " + rect(105, 75, 90, 30) },
  { name: "bag", path: rect(80, 120, 140, 120) + " " + `M 110 120 Q 110 70 150 70 Q 190 70 190 120` },
  { name: "shoe", path: `M 60 180 L 80 140 L 180 140 Q 240 140 240 180 L 60 180` + " " + rect(80, 100, 80, 45) },
  { name: "sock", path: `M 120 60 L 120 180 Q 120 220 160 220 L 220 220 Q 240 220 240 200 L 240 180 L 180 180 L 180 60 Z` },
  { name: "glove", path: rect(100, 140, 80, 100) + " " + rect(100, 100, 20, 50) + " " + rect(120, 80, 20, 70) + " " + rect(140, 80, 20, 70) + " " + rect(160, 100, 20, 50) },
  { name: "glasses", path: circle(100, 150, 40) + " " + circle(200, 150, 40) + " " + line(140, 150, 160, 150) + " " + line(60, 150, 60, 120) + " " + line(240, 150, 240, 120) },
  { name: "watch", path: circle(150, 150, 60) + " " + circle(150, 150, 50) + " " + line(150, 150, 150, 115) + " " + line(150, 150, 175, 150) + " " + rect(145, 80, 10, 20) + " " + rect(145, 200, 10, 20) },
  { name: "tooth", path: `M 120 80 Q 100 120 120 180 Q 130 220 120 260 M 180 80 Q 200 120 180 180 Q 170 220 180 260 M 120 80 Q 150 60 180 80 Q 200 100 200 140 L 100 140 Q 100 100 120 80` },
  { name: "bone", path: circle(90, 140, 25) + " " + circle(90, 160, 25) + " " + circle(210, 140, 25) + " " + circle(210, 160, 25) + " " + rect(100, 140, 100, 20) },
  { name: "paw", path: circle(150, 180, 40) + " " + circle(110, 130, 20) + " " + circle(150, 110, 20) + " " + circle(190, 130, 20) },
  { name: "feather", path: `M 150 60 Q 100 150 100 250 Q 150 200 150 60 Q 200 200 200 250 Q 200 150 150 60` + " " + line(150, 60, 150, 250) },
  { name: "shell", path: `M 150 220 Q 80 200 80 140 Q 80 80 150 80 Q 220 80 220 140 Q 220 200 150 220` + " " + `M 150 80 Q 130 150 150 220` + " " + `M 150 80 Q 170 150 150 220` },
];

for (const item of commonWords) {
  addDrawing(item.name, ["common"], "Common", "easy", item.path);
}

// Sports items
const sportsItems = [
  { name: "basketball", path: circle(150, 150, 70) + " " + line(80, 150, 220, 150) + " " + `M 150 80 Q 120 150 150 220` + " " + `M 150 80 Q 180 150 150 220` },
  { name: "football", path: `M 150 70 Q 80 100 80 150 Q 80 200 150 230 Q 220 200 220 150 Q 220 100 150 70` + " " + line(115, 110, 185, 190) },
  { name: "soccer ball", path: circle(150, 150, 70) + " " + (() => { let p = ""; for (let i = 0; i < 5; i++) { const a = (Math.PI * 2 / 5) * i - Math.PI/2; const x = 150 + 35 * Math.cos(a); const y = 150 + 35 * Math.sin(a); p += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`; } return p + " Z"; })() },
  { name: "tennis ball", path: circle(150, 150, 70) + " " + `M 80 140 Q 150 100 220 140` + " " + `M 80 160 Q 150 200 220 160` },
  { name: "baseball", path: circle(150, 150, 70) + " " + `M 100 100 Q 80 150 100 200` + " " + `M 200 100 Q 220 150 200 200` },
  { name: "golf ball", path: circle(150, 150, 60) + " " + circle(130, 130, 5) + " " + circle(150, 120, 5) + " " + circle(170, 130, 5) + " " + circle(120, 150, 5) + " " + circle(150, 145, 5) + " " + circle(180, 150, 5) + " " + circle(130, 170, 5) + " " + circle(150, 170, 5) + " " + circle(170, 170, 5) },
  { name: "bowling ball", path: circle(150, 150, 70) + " " + circle(130, 120, 12) + " " + circle(165, 115, 12) + " " + circle(150, 150, 12) },
  { name: "tennis racket", path: circle(150, 110, 55) + " " + rect(145, 160, 10, 90) + " " + line(100, 90, 200, 130) + " " + line(100, 130, 200, 90) + " " + line(130, 65, 130, 155) + " " + line(170, 65, 170, 155) },
  { name: "bat", path: `M 150 60 Q 100 100 100 180 L 200 180 Q 200 100 150 60` + " " + rect(140, 180, 20, 80) },
  { name: "hockey stick", path: `M 200 60 L 140 220 L 60 220 L 60 200 L 120 200 L 180 60 Z` },
  { name: "goal", path: rect(60, 80, 180, 140) + " " + line(60, 80, 150, 150) + " " + line(240, 80, 150, 150) },
  { name: "trophy", path: `M 100 80 Q 100 160 150 180 Q 200 160 200 80 Z` + " " + rect(140, 180, 20, 40) + " " + rect(120, 215, 60, 15) + " " + `M 100 100 Q 60 100 60 130 Q 60 160 100 160` + " " + `M 200 100 Q 240 100 240 130 Q 240 160 200 160` },
  { name: "medal", path: circle(150, 175, 50) + " " + `M 120 125 L 100 60 L 150 95 L 200 60 L 180 125` },
];

for (const item of sportsItems) {
  addDrawing(item.name, ["sports"], "Sports", "medium", item.path);
}

// Generate the TypeScript file content
let fileContent = `import type { Drawing } from "@shared/schema";

// Procedural drawings generated for production
export const proceduralDrawings: Drawing[] = [\n`;

for (const drawing of drawings) {
  fileContent += `  {
    id: ${drawing.id},
    answer: "${drawing.answer}",
    hints: ${JSON.stringify(drawing.hints)},
    category: "${drawing.category}",
    difficulty: "${drawing.difficulty}",
    pathData: "${drawing.pathData.replace(/"/g, '\\"')}"
  },\n`;
}

fileContent += `];\n`;

fs.writeFileSync("server/procedural-drawings.ts", fileContent);
console.log(`Generated ${drawings.length} procedural drawings to server/procedural-drawings.ts`);
