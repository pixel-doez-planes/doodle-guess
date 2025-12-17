import { db } from "../server/db";
import { userDrawings } from "../shared/schema";

interface GeneratedDrawing {
  answer: string;
  category: string;
  pathData: string;
}

const drawings: GeneratedDrawing[] = [];

function circle(cx: number, cy: number, r: number): string {
  return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy}`;
}

function rect(x: number, y: number, w: number, h: number): string {
  return `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
}

function triangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): string {
  return `M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} Z`;
}

function line(x1: number, y1: number, x2: number, y2: number): string {
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

const foodItems = [
  { name: "hamburger", gen: () => circle(150, 100, 40) + " " + rect(90, 130, 120, 20) + " " + rect(95, 150, 110, 15) + " " + rect(90, 165, 120, 20) + " " + circle(150, 200, 40) },
  { name: "hotdog", gen: () => `M 80 150 Q 80 120 120 120 L 180 120 Q 220 120 220 150 Q 220 180 180 180 L 120 180 Q 80 180 80 150` + " " + `M 90 140 Q 130 160 170 140 Q 210 120 220 150` },
  { name: "ice cream", gen: () => `M 120 180 L 150 250 L 180 180 Z` + " " + circle(150, 140, 50) + " " + circle(120, 110, 30) + " " + circle(180, 110, 30) },
  { name: "donut", gen: () => circle(150, 150, 60) + " " + circle(150, 150, 25) },
  { name: "cookie", gen: () => circle(150, 150, 70) + " " + circle(120, 130, 8) + " " + circle(170, 140, 8) + " " + circle(140, 170, 8) + " " + circle(175, 175, 8) },
  { name: "cupcake", gen: () => `M 100 160 L 110 220 L 190 220 L 200 160 Z` + " " + circle(150, 130, 50) + " " + circle(120, 110, 25) + " " + circle(180, 110, 25) },
  { name: "lollipop", gen: () => circle(150, 100, 50) + " " + rect(145, 150, 10, 100) },
  { name: "candy", gen: () => `M 100 150 Q 80 130 100 110 L 200 110 Q 220 130 200 150 Q 220 170 200 190 L 100 190 Q 80 170 100 150` },
  { name: "popcorn", gen: () => `M 100 140 L 80 240 L 220 240 L 200 140 Z` + " " + circle(120, 120, 25) + " " + circle(150, 100, 25) + " " + circle(180, 120, 25) + " " + circle(135, 135, 20) + " " + circle(165, 135, 20) },
  { name: "fries", gen: () => `M 100 130 L 90 240 L 210 240 L 200 130 Z` + " " + rect(110, 80, 15, 70) + " " + rect(130, 70, 15, 80) + " " + rect(150, 75, 15, 75) + " " + rect(170, 80, 15, 70) },
  { name: "sandwich", gen: () => triangle(150, 80, 80, 180, 220, 180) + " " + line(90, 130, 210, 130) + " " + line(95, 150, 205, 150) },
  { name: "taco", gen: () => `M 80 180 Q 150 100 220 180 Q 150 200 80 180` + " " + circle(120, 160, 15) + " " + circle(150, 150, 15) + " " + circle(180, 160, 15) },
  { name: "burrito", gen: () => `M 80 150 Q 80 100 150 100 Q 220 100 220 150 Q 220 200 150 200 Q 80 200 80 150` + " " + line(150, 100, 150, 200) },
  { name: "sushi", gen: () => rect(80, 120, 140, 60) + " " + circle(150, 150, 20) + " " + rect(90, 110, 120, 80) },
  { name: "egg", gen: () => `M 150 80 Q 200 100 200 160 Q 200 220 150 230 Q 100 220 100 160 Q 100 100 150 80` },
  { name: "bacon", gen: () => `M 80 100 Q 100 120 80 140 Q 100 160 80 180 Q 100 200 80 220` + " " + `M 100 100 Q 120 120 100 140 Q 120 160 100 180 Q 120 200 100 220` + " " + `M 120 100 Q 140 120 120 140 Q 140 160 120 180 Q 140 200 120 220` },
  { name: "cheese", gen: () => triangle(80, 200, 220, 200, 150, 80) + " " + circle(130, 150, 15) + " " + circle(170, 170, 12) + " " + circle(150, 180, 10) },
  { name: "bread", gen: () => `M 100 180 L 100 120 Q 150 80 200 120 L 200 180 Z` },
  { name: "pie", gen: () => `M 80 150 Q 80 200 150 200 Q 220 200 220 150 L 80 150` + " " + `M 80 150 L 150 100 L 220 150` + " " + `M 150 100 L 150 200` },
  { name: "watermelon", gen: () => `M 80 150 Q 80 80 150 80 Q 220 80 220 150 L 80 150` + " " + circle(120, 120, 5) + " " + circle(150, 130, 5) + " " + circle(180, 120, 5) + " " + circle(135, 140, 5) + " " + circle(165, 140, 5) },
  { name: "strawberry", gen: () => `M 150 80 Q 100 100 100 160 Q 100 220 150 230 Q 200 220 200 160 Q 200 100 150 80` + " " + circle(130, 130, 5) + " " + circle(170, 130, 5) + " " + circle(150, 160, 5) + " " + circle(130, 180, 5) + " " + circle(170, 180, 5) },
  { name: "grapes", gen: () => circle(120, 120, 20) + " " + circle(160, 120, 20) + " " + circle(140, 150, 20) + " " + circle(180, 150, 20) + " " + circle(100, 150, 20) + " " + circle(120, 180, 20) + " " + circle(160, 180, 20) + " " + line(140, 100, 140, 70) },
  { name: "orange", gen: () => circle(150, 150, 70) + " " + line(150, 80, 150, 65) + " " + `M 150 80 Q 170 70 175 85` },
  { name: "lemon", gen: () => `M 150 80 Q 200 100 210 150 Q 200 200 150 220 Q 100 200 90 150 Q 100 100 150 80` },
  { name: "pear", gen: () => circle(150, 180, 50) + " " + circle(150, 110, 30) + " " + line(150, 80, 150, 60) },
  { name: "cherry", gen: () => circle(120, 170, 35) + " " + circle(180, 170, 35) + " " + `M 120 135 Q 150 80 180 135` },
  { name: "carrot", gen: () => `M 150 80 L 100 230 L 200 230 Z` + " " + `M 140 80 Q 130 50 150 40 Q 170 50 160 80` },
  { name: "corn", gen: () => `M 150 60 Q 100 80 100 180 Q 100 230 150 240 Q 200 230 200 180 Q 200 80 150 60` + " " + line(100, 120, 200, 120) + " " + line(100, 160, 200, 160) + " " + line(100, 200, 200, 200) },
  { name: "broccoli", gen: () => rect(140, 180, 20, 60) + " " + circle(120, 150, 30) + " " + circle(150, 130, 35) + " " + circle(180, 150, 30) },
  { name: "pumpkin", gen: () => `M 150 80 Q 80 100 80 160 Q 80 220 150 230 Q 220 220 220 160 Q 220 100 150 80` + " " + line(150, 80, 150, 220) + " " + rect(140, 60, 20, 25) },
];

const animalItems = [
  { name: "ant", gen: () => circle(100, 150, 20) + " " + circle(140, 150, 25) + " " + circle(190, 150, 30) + " " + line(80, 140, 60, 110) + " " + line(80, 160, 60, 190) + " " + line(100, 175, 90, 200) + " " + line(140, 175, 130, 200) + " " + line(180, 175, 170, 200) + " " + line(200, 175, 210, 200) },
  { name: "bee", gen: () => circle(130, 150, 35) + " " + circle(190, 150, 25) + " " + `M 120 115 Q 80 80 100 115` + " " + `M 140 115 Q 100 80 120 115` + " " + line(100, 150, 195, 150) + " " + line(115, 150, 195, 150) + " " + line(130, 150, 195, 150) },
  { name: "ladybug", gen: () => circle(150, 150, 60) + " " + line(150, 90, 150, 210) + " " + circle(150, 100, 20) + " " + circle(120, 140, 8) + " " + circle(180, 140, 8) + " " + circle(130, 180, 8) + " " + circle(170, 180, 8) },
  { name: "snail", gen: () => `M 80 180 Q 120 160 160 180 Q 200 200 180 180` + " " + circle(200, 140, 40) + " " + circle(200, 140, 25) + " " + circle(200, 140, 12) + " " + line(170, 120, 150, 90) + " " + line(190, 110, 170, 80) },
  { name: "worm", gen: () => `M 80 150 Q 100 120 120 150 Q 140 180 160 150 Q 180 120 200 150 Q 220 180 240 150` + " " + circle(80, 150, 15) },
  { name: "crab", gen: () => circle(150, 160, 50) + " " + `M 100 140 L 60 100 L 70 80 L 90 100` + " " + `M 200 140 L 240 100 L 230 80 L 210 100` + " " + circle(130, 145, 8) + " " + circle(170, 145, 8) },
  { name: "octopus", gen: () => circle(150, 100, 50) + " " + `M 100 140 Q 80 200 100 220` + " " + `M 120 150 Q 100 210 120 230` + " " + `M 150 155 Q 150 220 150 240` + " " + `M 180 150 Q 200 210 180 230` + " " + `M 200 140 Q 220 200 200 220` },
  { name: "whale", gen: () => `M 80 150 Q 150 80 220 150 Q 150 220 80 150` + " " + `M 220 150 L 260 120 L 260 180 Z` + " " + circle(120, 140, 8) + " " + `M 150 80 Q 160 60 150 50` },
  { name: "dolphin", gen: () => `M 80 150 Q 150 100 220 150 Q 150 180 80 150` + " " + `M 220 150 L 260 130 L 250 150 L 260 170 L 220 150` + " " + triangle(150, 100, 140, 130, 160, 130) + " " + circle(100, 145, 6) },
  { name: "shark", gen: () => `M 60 150 Q 150 100 240 150 Q 150 180 60 150` + " " + triangle(150, 100, 140, 140, 160, 140) + " " + `M 240 150 L 280 130 L 270 150 L 280 170 L 240 150` + " " + circle(100, 145, 6) },
  { name: "jellyfish", gen: () => `M 80 120 Q 80 80 150 80 Q 220 80 220 120 Q 150 160 80 120` + " " + `M 100 140 Q 90 200 100 220` + " " + `M 130 150 Q 120 210 130 230` + " " + `M 170 150 Q 180 210 170 230` + " " + `M 200 140 Q 210 200 200 220` },
  { name: "starfish", gen: () => {
    const commands: string[] = [];
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const r = i % 2 === 0 ? 80 : 30;
      const x = 150 + r * Math.cos(angle);
      const y = 150 + r * Math.sin(angle);
      commands.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
    }
    commands.push("Z");
    return commands.join(" ");
  }},
  { name: "seahorse", gen: () => `M 150 60 Q 180 80 180 120 Q 180 160 150 180 Q 120 200 120 240 Q 130 260 150 250` + " " + circle(160, 100, 20) + " " + circle(165, 95, 5) },
  { name: "crocodile", gen: () => rect(60, 130, 180, 40) + " " + `M 60 130 L 40 140 L 40 160 L 60 170` + " " + `M 240 130 L 260 140 L 260 160 L 240 170` + " " + circle(80, 120, 10) + " " + circle(100, 120, 10) + " " + line(40, 145, 60, 145) + " " + line(40, 155, 60, 155) },
  { name: "giraffe", gen: () => circle(150, 180, 50) + " " + rect(145, 60, 10, 120) + " " + circle(150, 50, 25) + " " + circle(140, 45, 5) + " " + line(135, 30, 125, 15) + " " + line(165, 30, 175, 15) },
  { name: "zebra", gen: () => circle(150, 170, 50) + " " + rect(200, 150, 60, 20) + " " + circle(250, 140, 25) + " " + line(120, 170, 120, 230) + " " + line(180, 170, 180, 230) + " " + line(130, 150, 130, 190) + " " + line(150, 150, 150, 190) + " " + line(170, 150, 170, 190) },
  { name: "monkey", gen: () => circle(150, 150, 50) + " " + circle(100, 150, 25) + " " + circle(200, 150, 25) + " " + circle(130, 140, 8) + " " + circle(170, 140, 8) + " " + circle(150, 160, 15) },
  { name: "gorilla", gen: () => circle(150, 140, 60) + " " + circle(150, 100, 40) + " " + circle(120, 90, 8) + " " + circle(180, 90, 8) + " " + circle(150, 110, 20) },
  { name: "kangaroo", gen: () => circle(150, 150, 50) + " " + circle(150, 90, 30) + " " + line(100, 160, 60, 200) + " " + line(60, 200, 60, 230) + " " + line(200, 170, 230, 140) + " " + triangle(135, 70, 130, 90, 145, 85) + " " + triangle(165, 70, 155, 85, 170, 90) },
  { name: "koala", gen: () => circle(150, 150, 50) + " " + circle(100, 110, 30) + " " + circle(200, 110, 30) + " " + circle(130, 145, 8) + " " + circle(170, 145, 8) + " " + circle(150, 165, 20) },
  { name: "panda", gen: () => circle(150, 150, 60) + " " + circle(100, 110, 25) + " " + circle(200, 110, 25) + " " + circle(125, 140, 20) + " " + circle(175, 140, 20) + " " + circle(125, 140, 8) + " " + circle(175, 140, 8) + " " + circle(150, 175, 15) },
  { name: "fox", gen: () => triangle(150, 80, 80, 200, 220, 200) + " " + triangle(100, 100, 80, 140, 120, 140) + " " + triangle(200, 100, 180, 140, 220, 140) + " " + circle(120, 150, 8) + " " + circle(180, 150, 8) + " " + circle(150, 175, 10) },
  { name: "wolf", gen: () => circle(150, 150, 50) + " " + triangle(110, 100, 100, 140, 130, 130) + " " + triangle(190, 100, 170, 130, 200, 140) + " " + circle(130, 145, 6) + " " + circle(170, 145, 6) + " " + `M 130 175 L 150 185 L 170 175` },
  { name: "deer", gen: () => circle(150, 160, 45) + " " + rect(145, 100, 10, 60) + " " + circle(150, 90, 25) + " " + line(140, 70, 120, 40) + " " + line(120, 40, 100, 50) + " " + line(120, 40, 110, 20) + " " + line(160, 70, 180, 40) + " " + line(180, 40, 200, 50) + " " + line(180, 40, 190, 20) },
  { name: "moose", gen: () => circle(150, 170, 50) + " " + rect(145, 90, 10, 80) + " " + circle(150, 80, 30) + " " + `M 130 60 L 100 40 L 80 50 L 90 30 L 70 40 L 80 20` + " " + `M 170 60 L 200 40 L 220 50 L 210 30 L 230 40 L 220 20` },
  { name: "owl", gen: () => circle(150, 150, 60) + " " + circle(120, 130, 25) + " " + circle(180, 130, 25) + " " + circle(120, 130, 10) + " " + circle(180, 130, 10) + " " + triangle(150, 150, 140, 170, 160, 170) + " " + triangle(110, 90, 90, 100, 120, 110) + " " + triangle(190, 90, 180, 110, 210, 100) },
  { name: "eagle", gen: () => `M 100 150 Q 150 120 200 150 Q 150 170 100 150` + " " + circle(200, 140, 20) + " " + `M 220 140 L 250 135 L 245 145` + " " + `M 100 150 L 60 130` + " " + `M 200 150 L 240 180` },
  { name: "parrot", gen: () => circle(150, 120, 35) + " " + circle(150, 180, 45) + " " + `M 150 85 Q 120 70 130 90` + " " + `M 185 120 L 220 110 L 210 125` + " " + circle(165, 115, 6) + " " + `M 130 220 L 130 280` + " " + `M 170 220 L 170 280` },
  { name: "peacock", gen: () => circle(150, 180, 40) + " " + circle(150, 130, 25) + " " + `M 80 100 Q 150 40 220 100 Q 150 130 80 100` + " " + circle(110, 80, 10) + " " + circle(150, 60, 10) + " " + circle(190, 80, 10) },
  { name: "flamingo", gen: () => circle(150, 100, 25) + " " + `M 150 125 Q 140 180 120 200 Q 100 220 120 240` + " " + `M 175 100 L 210 95 L 200 105` + " " + circle(160, 95, 5) },
  { name: "swan", gen: () => circle(150, 180, 50) + " " + `M 150 130 Q 100 100 100 60 Q 110 50 120 60 Q 120 70 130 80` + " " + circle(105, 55, 10) },
  { name: "rooster", gen: () => circle(150, 150, 45) + " " + circle(200, 130, 30) + " " + `M 230 130 L 260 125 L 255 140` + " " + circle(210, 125, 5) + " " + `M 200 100 Q 190 70 200 80 Q 210 60 220 80 Q 230 70 220 100` + " " + `M 230 140 L 240 160 L 220 150` },
  { name: "chick", gen: () => circle(150, 150, 50) + " " + circle(150, 100, 30) + " " + circle(160, 95, 5) + " " + `M 180 100 L 210 95 L 200 110` + " " + `M 130 200 L 130 230` + " " + `M 170 200 L 170 230` },
  { name: "turkey", gen: () => circle(150, 160, 45) + " " + circle(150, 110, 25) + " " + `M 60 100 Q 150 40 240 100 Q 150 80 60 100` + " " + `M 175 110 L 200 105 L 195 120` + " " + `M 150 130 L 150 145 L 160 140` },
  { name: "dinosaur", gen: () => circle(150, 150, 50) + " " + rect(190, 130, 60, 30) + " " + circle(240, 120, 25) + " " + triangle(140, 100, 130, 130, 150, 130) + " " + triangle(160, 100, 150, 130, 170, 130) + " " + triangle(180, 100, 170, 130, 190, 130) + " " + `M 100 160 L 100 220` + " " + `M 130 170 L 130 220` + " " + `M 240 145 L 280 140 L 275 150` },
  { name: "dragon", gen: () => circle(150, 160, 50) + " " + rect(190, 140, 50, 30) + " " + circle(230, 130, 30) + " " + triangle(150, 110, 140, 140, 160, 140) + " " + `M 250 110 L 260 80` + " " + `M 260 110 L 270 80` + " " + `M 100 140 L 60 100 L 60 130` + " " + `M 100 180 L 60 200 L 60 170` + " " + `M 260 130 L 290 125 L 285 140` },
  { name: "unicorn", gen: () => circle(150, 160, 50) + " " + rect(190, 140, 50, 30) + " " + circle(230, 130, 30) + " " + triangle(230, 100, 220, 130, 240, 130) + " " + `M 100 170 L 100 230` + " " + `M 130 180 L 130 230` + " " + `M 180 180 L 180 230` + " " + `M 200 170 L 200 230` + " " + `M 230 100 L 230 60` },
];

const objectItems = [
  { name: "scissors", gen: () => circle(100, 120, 30) + " " + circle(200, 120, 30) + " " + `M 100 150 L 150 200 L 200 150` },
  { name: "ruler", gen: () => rect(50, 130, 200, 40) + " " + line(80, 130, 80, 145) + " " + line(110, 130, 110, 145) + " " + line(140, 130, 140, 145) + " " + line(170, 130, 170, 145) + " " + line(200, 130, 200, 145) },
  { name: "eraser", gen: () => rect(80, 120, 140, 60) },
  { name: "stapler", gen: () => rect(80, 140, 140, 40) + " " + `M 80 140 Q 150 100 220 140` },
  { name: "paperclip", gen: () => `M 120 80 L 120 200 Q 120 220 140 220 L 160 220 Q 180 220 180 200 L 180 100 Q 180 80 160 80 L 140 80 Q 120 80 120 100 L 120 180` },
  { name: "envelope", gen: () => rect(60, 100, 180, 120) + " " + `M 60 100 L 150 170 L 240 100` },
  { name: "mailbox", gen: () => `M 80 120 Q 80 80 150 80 Q 220 80 220 120 L 220 220 L 80 220 Z` + " " + rect(100, 220, 100, 30) },
  { name: "stamp", gen: () => rect(90, 90, 120, 120) + " " + circle(150, 150, 35) },
  { name: "calendar", gen: () => rect(70, 80, 160, 140) + " " + rect(70, 80, 160, 30) + " " + line(70, 130, 230, 130) + " " + line(70, 160, 230, 160) + " " + line(70, 190, 230, 190) + " " + line(110, 110, 110, 220) + " " + line(150, 110, 150, 220) + " " + line(190, 110, 190, 220) },
  { name: "notebook", gen: () => rect(80, 60, 140, 180) + " " + line(100, 60, 100, 240) + " " + line(80, 100, 220, 100) + " " + line(80, 140, 220, 140) + " " + line(80, 180, 220, 180) },
  { name: "backpack", gen: () => rect(80, 80, 140, 160) + " " + `M 80 80 Q 150 40 220 80` + " " + rect(100, 140, 100, 60) },
  { name: "suitcase", gen: () => rect(70, 100, 160, 120) + " " + rect(120, 80, 60, 25) + " " + rect(140, 60, 20, 25) },
  { name: "wallet", gen: () => rect(80, 100, 140, 100) + " " + rect(90, 110, 50, 30) },
  { name: "purse", gen: () => rect(80, 120, 140, 100) + " " + `M 100 120 Q 150 60 200 120` },
  { name: "basket", gen: () => `M 60 140 L 80 220 L 220 220 L 240 140 Z` + " " + `M 80 140 Q 150 80 220 140` + " " + line(80, 160, 220, 160) + " " + line(80, 190, 220, 190) },
  { name: "bucket", gen: () => `M 80 100 L 70 220 L 230 220 L 220 100 Z` + " " + `M 80 100 Q 150 80 220 100` },
  { name: "broom", gen: () => rect(145, 60, 10, 120) + " " + `M 120 180 L 100 250 M 150 180 L 150 260 M 180 180 L 200 250` + " " + rect(110, 175, 80, 20) },
  { name: "mop", gen: () => rect(145, 60, 10, 120) + " " + `M 100 180 Q 90 220 100 260 M 130 180 Q 120 220 130 260 M 160 180 Q 170 220 160 260 M 190 180 Q 200 220 190 260` },
  { name: "dustpan", gen: () => `M 80 120 L 80 200 L 220 200 L 220 120 Q 150 160 80 120` + " " + rect(135, 60, 30, 70) },
  { name: "vacuum", gen: () => circle(150, 180, 50) + " " + rect(145, 80, 10, 100) + " " + `M 155 80 L 200 60 L 210 70` },
  { name: "iron", gen: () => `M 60 150 L 120 200 L 240 200 L 240 130 L 120 130 Z` + " " + rect(160, 100, 60, 35) },
  { name: "washer", gen: () => rect(70, 70, 160, 160) + " " + circle(150, 160, 50) + " " + rect(80, 80, 140, 30) },
  { name: "dryer", gen: () => rect(70, 70, 160, 160) + " " + circle(150, 160, 50) + " " + circle(150, 160, 30) + " " + rect(80, 80, 140, 30) },
  { name: "fridge", gen: () => rect(80, 50, 140, 200) + " " + line(80, 130, 220, 130) + " " + rect(200, 80, 15, 30) + " " + rect(200, 160, 15, 50) },
  { name: "oven", gen: () => rect(70, 80, 160, 140) + " " + rect(80, 90, 140, 80) + " " + circle(100, 200, 15) + " " + circle(150, 200, 15) + " " + circle(200, 200, 15) },
  { name: "microwave", gen: () => rect(70, 100, 160, 100) + " " + rect(80, 110, 100, 80) + " " + circle(200, 130, 10) + " " + circle(200, 160, 10) },
  { name: "toaster", gen: () => rect(80, 100, 140, 100) + " " + rect(100, 80, 30, 30) + " " + rect(170, 80, 30, 30) },
  { name: "blender", gen: () => `M 100 100 L 80 220 L 220 220 L 200 100 Z` + " " + rect(90, 60, 120, 45) },
  { name: "kettle", gen: () => circle(150, 150, 60) + " " + `M 210 140 Q 250 140 250 160 Q 250 180 210 180` + " " + rect(140, 80, 20, 30) },
  { name: "pot", gen: () => rect(80, 120, 140, 100) + " " + `M 60 140 Q 50 160 60 180` + " " + `M 240 140 Q 250 160 240 180` + " " + rect(130, 100, 40, 25) },
  { name: "pan", gen: () => circle(150, 150, 60) + " " + rect(200, 140, 80, 20) },
  { name: "bowl", gen: () => `M 60 120 Q 60 200 150 200 Q 240 200 240 120 L 60 120` },
  { name: "plate", gen: () => circle(150, 150, 70) + " " + circle(150, 150, 50) },
  { name: "spoon", gen: () => circle(150, 100, 35) + " " + rect(145, 130, 10, 100) },
  { name: "fork", gen: () => rect(145, 150, 10, 80) + " " + rect(125, 80, 10, 80) + " " + rect(145, 80, 10, 80) + " " + rect(165, 80, 10, 80) },
  { name: "knife", gen: () => rect(145, 150, 10, 80) + " " + `M 150 60 L 160 150 L 140 150 Z` },
  { name: "chopsticks", gen: () => `M 120 80 L 130 240` + " " + `M 170 80 L 180 240` },
  { name: "bottle", gen: () => rect(120, 100, 60, 130) + " " + rect(135, 60, 30, 45) },
  { name: "jar", gen: () => rect(100, 100, 100, 130) + " " + rect(110, 80, 80, 25) },
  { name: "can", gen: () => rect(100, 80, 100, 140) + " " + `M 100 80 Q 150 60 200 80` + " " + `M 100 220 Q 150 240 200 220` },
  { name: "box", gen: () => rect(80, 100, 140, 120) + " " + `M 80 100 L 100 70 L 240 70 L 220 100` + " " + line(220, 100, 240, 70) },
  { name: "package", gen: () => rect(80, 100, 140, 120) + " " + line(80, 160, 220, 160) + " " + line(150, 100, 150, 220) },
  { name: "shopping bag", gen: () => rect(80, 100, 140, 140) + " " + `M 110 100 Q 110 60 150 60 Q 190 60 190 100` },
];

const vehicleItems = [
  { name: "bicycle", gen: () => circle(100, 180, 45) + " " + circle(200, 180, 45) + " " + `M 100 180 L 150 120 L 200 180` + " " + `M 150 120 L 150 90 L 170 90` + " " + `M 100 180 L 130 180` },
  { name: "motorcycle", gen: () => circle(80, 180, 40) + " " + circle(220, 180, 40) + " " + rect(100, 130, 100, 40) + " " + `M 100 130 L 80 100 L 120 100 L 110 130` },
  { name: "bus", gen: () => rect(40, 100, 220, 100) + " " + `M 40 100 Q 150 70 260 100` + " " + rect(60, 120, 40, 40) + " " + rect(120, 120, 40, 40) + " " + rect(180, 120, 40, 40) + " " + circle(80, 200, 25) + " " + circle(220, 200, 25) },
  { name: "truck", gen: () => rect(40, 120, 120, 80) + " " + rect(160, 100, 80, 100) + " " + circle(80, 200, 25) + " " + circle(200, 200, 25) + " " + rect(170, 120, 50, 40) },
  { name: "train", gen: () => rect(40, 100, 200, 100) + " " + rect(50, 120, 50, 40) + " " + rect(120, 120, 50, 40) + " " + circle(80, 200, 25) + " " + circle(160, 200, 25) + " " + rect(200, 80, 40, 120) + " " + circle(220, 70, 15) },
  { name: "helicopter", gen: () => circle(150, 150, 50) + " " + `M 200 150 L 260 160 L 260 170 L 200 160` + " " + line(100, 100, 200, 100) + " " + line(150, 100, 150, 80) + " " + line(120, 200, 120, 220) + " " + line(180, 200, 180, 220) + " " + line(100, 220, 200, 220) },
  { name: "submarine", gen: () => `M 60 150 Q 60 100 150 100 Q 240 100 240 150 Q 240 200 150 200 Q 60 200 60 150` + " " + rect(140, 70, 20, 35) + " " + circle(100, 150, 15) + " " + circle(150, 150, 15) + " " + circle(200, 150, 15) },
  { name: "tractor", gen: () => rect(80, 120, 100, 60) + " " + circle(100, 180, 35) + " " + circle(180, 180, 50) + " " + rect(80, 100, 40, 30) },
  { name: "ambulance", gen: () => rect(50, 110, 180, 90) + " " + `M 230 150 Q 260 150 260 180 L 260 200 L 230 200` + " " + circle(100, 200, 25) + " " + circle(200, 200, 25) + " " + cross(150, 150, 40, 12) },
  { name: "fire truck", gen: () => rect(40, 120, 180, 80) + " " + rect(220, 140, 40, 60) + " " + circle(80, 200, 25) + " " + circle(160, 200, 25) + " " + circle(240, 200, 20) + " " + rect(60, 90, 140, 35) },
  { name: "police car", gen: () => rect(50, 130, 200, 70) + " " + `M 80 130 L 100 100 L 200 100 L 220 130` + " " + circle(100, 200, 25) + " " + circle(200, 200, 25) + " " + rect(130, 80, 40, 25) },
  { name: "taxi", gen: () => rect(50, 130, 200, 70) + " " + `M 80 130 L 100 100 L 200 100 L 220 130` + " " + circle(100, 200, 25) + " " + circle(200, 200, 25) + " " + rect(130, 85, 40, 20) },
  { name: "scooter", gen: () => circle(80, 200, 30) + " " + circle(220, 200, 30) + " " + `M 80 170 L 120 120 L 180 120 L 220 170` + " " + rect(170, 80, 10, 50) + " " + rect(160, 70, 30, 15) },
  { name: "skateboard", gen: () => rect(60, 140, 180, 20) + " " + circle(100, 180, 20) + " " + circle(200, 180, 20) },
  { name: "surfboard", gen: () => `M 150 40 Q 100 100 100 200 Q 100 260 150 270 Q 200 260 200 200 Q 200 100 150 40` },
  { name: "kayak", gen: () => `M 40 150 Q 150 120 260 150 Q 150 180 40 150` + " " + line(130, 100, 170, 200) },
  { name: "sailboat", gen: () => `M 60 180 L 100 220 L 200 220 L 240 180 Z` + " " + line(150, 80, 150, 180) + " " + triangle(150, 80, 150, 170, 220, 170) },
  { name: "canoe", gen: () => `M 40 150 Q 150 180 260 150 Q 150 200 40 150` },
  { name: "hot air balloon", gen: () => circle(150, 100, 70) + " " + `M 100 160 L 120 220 L 180 220 L 200 160` + " " + rect(110, 220, 80, 40) },
  { name: "parachute", gen: () => `M 60 100 Q 150 50 240 100 Q 200 150 150 200 Q 100 150 60 100` + " " + line(70, 110, 150, 250) + " " + line(230, 110, 150, 250) + " " + circle(150, 260, 20) },
  { name: "spaceship", gen: () => `M 150 50 Q 100 100 100 200 L 200 200 Q 200 100 150 50` + " " + triangle(100, 200, 80, 250, 120, 220) + " " + triangle(200, 200, 180, 220, 220, 250) + " " + circle(150, 120, 20) },
  { name: "ufo", gen: () => `M 80 150 Q 150 120 220 150 Q 150 180 80 150` + " " + circle(150, 130, 30) + " " + circle(110, 160, 8) + " " + circle(150, 165, 8) + " " + circle(190, 160, 8) },
];

function cross(cx: number, cy: number, size: number, thickness: number): string {
  const t = thickness / 2;
  const s = size / 2;
  return `M ${cx - t} ${cy - s} L ${cx + t} ${cy - s} L ${cx + t} ${cy - t} L ${cx + s} ${cy - t} L ${cx + s} ${cy + t} L ${cx + t} ${cy + t} L ${cx + t} ${cy + s} L ${cx - t} ${cy + s} L ${cx - t} ${cy + t} L ${cx - s} ${cy + t} L ${cx - s} ${cy - t} L ${cx - t} ${cy - t} Z`;
}

for (const item of foodItems) {
  drawings.push({ answer: item.name, category: "Food", pathData: item.gen() });
}

for (const item of animalItems) {
  drawings.push({ answer: item.name, category: "Animals", pathData: item.gen() });
}

for (const item of objectItems) {
  drawings.push({ answer: item.name, category: "Objects", pathData: item.gen() });
}

for (const item of vehicleItems) {
  drawings.push({ answer: item.name, category: "Vehicles", pathData: item.gen() });
}

const moreWords = [
  { name: "piano", category: "Music", gen: () => rect(60, 100, 180, 100) + " " + rect(80, 100, 15, 60) + " " + rect(110, 100, 15, 60) + " " + rect(155, 100, 15, 60) + " " + rect(185, 100, 15, 60) + " " + rect(215, 100, 15, 60) },
  { name: "violin", category: "Music", gen: () => circle(150, 180, 50) + " " + circle(150, 100, 35) + " " + rect(145, 50, 10, 130) + " " + circle(150, 140, 8) + " " + circle(150, 140, 20) },
  { name: "trumpet", category: "Music", gen: () => `M 60 150 L 180 150 L 180 130 L 240 100 L 240 200 L 180 170 L 180 150` + " " + circle(60, 150, 20) + " " + circle(100, 130, 10) + " " + circle(130, 130, 10) + " " + circle(160, 130, 10) },
  { name: "flute", category: "Music", gen: () => rect(40, 140, 220, 20) + " " + circle(80, 150, 8) + " " + circle(120, 150, 8) + " " + circle(160, 150, 8) + " " + circle(200, 150, 8) },
  { name: "headphones", category: "Music", gen: () => `M 80 150 Q 80 80 150 80 Q 220 80 220 150` + " " + circle(80, 170, 25) + " " + circle(220, 170, 25) },
  { name: "microphone", category: "Music", gen: () => circle(150, 100, 40) + " " + rect(140, 140, 20, 80) + " " + `M 100 230 L 200 230` + " " + `M 150 220 L 150 230` },
  { name: "speaker", category: "Music", gen: () => rect(80, 60, 140, 180) + " " + circle(150, 180, 45) + " " + circle(150, 100, 25) },
  { name: "radio", category: "Music", gen: () => rect(70, 90, 160, 120) + " " + circle(130, 160, 35) + " " + rect(180, 110, 40, 80) + " " + line(200, 60, 220, 90) },
  { name: "television", category: "Electronics", gen: () => rect(60, 80, 180, 120) + " " + rect(70, 90, 160, 100) + " " + rect(140, 200, 20, 30) + " " + rect(110, 225, 80, 15) },
  { name: "computer", category: "Electronics", gen: () => rect(70, 60, 160, 120) + " " + rect(130, 180, 40, 30) + " " + rect(100, 205, 100, 15) },
  { name: "laptop", category: "Electronics", gen: () => rect(70, 100, 160, 100) + " " + `M 50 200 L 70 200 L 70 100` + " " + `M 250 200 L 230 200 L 230 100` + " " + rect(50, 200, 200, 15) },
  { name: "keyboard", category: "Electronics", gen: () => rect(40, 120, 220, 60) + " " + line(60, 140, 240, 140) + " " + line(60, 160, 240, 160) },
  { name: "mouse", category: "Electronics", gen: () => `M 150 80 Q 100 80 100 150 Q 100 220 150 220 Q 200 220 200 150 Q 200 80 150 80` + " " + line(150, 80, 150, 130) + " " + circle(150, 100, 15) },
  { name: "printer", category: "Electronics", gen: () => rect(60, 100, 180, 100) + " " + rect(80, 80, 140, 30) + " " + rect(100, 190, 100, 30) },
  { name: "router", category: "Electronics", gen: () => rect(80, 140, 140, 60) + " " + line(100, 140, 100, 100) + " " + line(150, 140, 150, 80) + " " + line(200, 140, 200, 100) },
  { name: "flashlight", category: "Objects", gen: () => rect(100, 100, 60, 120) + " " + `M 100 100 L 80 60 L 180 60 L 160 100` },
  { name: "candle", category: "Objects", gen: () => rect(130, 120, 40, 120) + " " + line(150, 120, 150, 100) + " " + `M 150 100 Q 140 80 150 60 Q 160 80 150 100` },
  { name: "match", category: "Objects", gen: () => rect(145, 100, 10, 140) + " " + circle(150, 90, 15) },
  { name: "lighter", category: "Objects", gen: () => rect(120, 100, 60, 120) + " " + `M 150 100 Q 140 80 150 60 Q 160 80 150 100` },
  { name: "battery", category: "Electronics", gen: () => rect(100, 100, 100, 100) + " " + rect(180, 130, 20, 40) },
  { name: "magnet", category: "Objects", gen: () => `M 100 100 L 100 200 Q 100 230 130 230 L 170 230 Q 200 230 200 200 L 200 100` + " " + `M 120 100 L 120 190 Q 120 210 150 210 Q 180 210 180 190 L 180 100` },
  { name: "compass", category: "Objects", gen: () => circle(150, 150, 70) + " " + triangle(150, 90, 140, 150, 160, 150) + " " + triangle(150, 210, 140, 150, 160, 150) },
  { name: "globe", category: "Objects", gen: () => circle(150, 150, 70) + " " + `M 80 150 Q 150 100 220 150` + " " + `M 80 150 Q 150 200 220 150` + " " + line(150, 80, 150, 220) },
  { name: "map", category: "Objects", gen: () => rect(60, 80, 180, 140) + " " + `M 100 100 L 120 140 L 100 180` + " " + `M 180 100 L 160 150 L 200 200` },
  { name: "telescope", category: "Objects", gen: () => `M 80 200 L 150 100 L 220 200` + " " + rect(120, 60, 60, 50) },
  { name: "binoculars", category: "Objects", gen: () => rect(70, 100, 60, 100) + " " + rect(170, 100, 60, 100) + " " + rect(130, 130, 40, 40) + " " + circle(100, 100, 30) + " " + circle(200, 100, 30) },
  { name: "microscope", category: "Objects", gen: () => rect(130, 200, 40, 40) + " " + rect(145, 100, 10, 100) + " " + circle(150, 90, 30) + " " + `M 130, 200 L 100 150 L 100 100` },
  { name: "thermometer", category: "Objects", gen: () => rect(140, 60, 20, 150) + " " + circle(150, 220, 30) },
  { name: "stethoscope", category: "Objects", gen: () => circle(150, 220, 30) + " " + `M 120 220 Q 80 180 80 120 Q 80 60 120 60` + " " + `M 180 220 Q 220 180 220 120 Q 220 60 180 60` + " " + circle(120, 55, 15) + " " + circle(180, 55, 15) },
  { name: "syringe", category: "Objects", gen: () => rect(100, 140, 100, 20) + " " + `M 200 140 L 240 150 L 200 160` + " " + rect(80, 145, 25, 10) },
  { name: "bandage", category: "Objects", gen: () => rect(60, 130, 180, 40) + " " + circle(110, 150, 5) + " " + circle(130, 150, 5) + " " + circle(150, 150, 5) + " " + circle(170, 150, 5) + " " + circle(190, 150, 5) },
  { name: "pill", category: "Objects", gen: () => `M 100 150 Q 100 120 130 120 L 170 120 Q 200 120 200 150 Q 200 180 170 180 L 130 180 Q 100 180 100 150` + " " + line(150, 120, 150, 180) },
  { name: "wheelchair", category: "Objects", gen: () => circle(120, 200, 40) + " " + circle(200, 200, 25) + " " + `M 140 80 L 140 160 L 200 160` + " " + `M 140 120 L 100 120` },
  { name: "crutch", category: "Objects", gen: () => `M 120 60 L 180 60 L 150 80 L 150 240` + " " + `M 130 240 L 170 240` + " " + `M 130 120 L 170 120` },
  { name: "medal", category: "Objects", gen: () => circle(150, 170, 50) + " " + `M 120 120 L 100 60 L 150 90 L 200 60 L 180 120` },
  { name: "trophy", category: "Objects", gen: () => `M 100 80 Q 100 160 150 180 Q 200 160 200 80 L 100 80` + " " + rect(140, 180, 20, 40) + " " + rect(120, 215, 60, 15) + " " + `M 100 100 Q 60 100 60 130 Q 60 160 100 160` + " " + `M 200 100 Q 240 100 240 130 Q 240 160 200 160` },
  { name: "ribbon", category: "Objects", gen: () => `M 120 80 L 150 140 L 180 80 L 160 80 L 150 100 L 140 80 Z` + " " + `M 130 140 L 110 200` + " " + `M 170 140 L 190 200` },
  { name: "certificate", category: "Objects", gen: () => rect(60, 80, 180, 140) + " " + circle(150, 200, 25) + " " + line(80, 120, 220, 120) + " " + line(80, 150, 220, 150) },
  { name: "dice", category: "Games", gen: () => rect(80, 80, 140, 140) + " " + circle(120, 120, 10) + " " + circle(180, 120, 10) + " " + circle(150, 150, 10) + " " + circle(120, 180, 10) + " " + circle(180, 180, 10) },
  { name: "puzzle", category: "Games", gen: () => rect(80, 80, 70, 70) + " " + rect(150, 80, 70, 70) + " " + rect(80, 150, 70, 70) + " " + rect(150, 150, 70, 70) + " " + circle(150, 115, 15) + " " + circle(115, 150, 15) },
  { name: "kite", category: "Toys", gen: () => `M 150 60 L 220 150 L 150 240 L 80 150 Z` + " " + line(150, 240, 150, 280) + " " + `M 150 260 L 130 270 L 150 280 L 170 270 L 150 260` },
  { name: "yo-yo", category: "Toys", gen: () => circle(150, 150, 50) + " " + circle(150, 150, 20) + " " + line(150, 100, 150, 60) },
  { name: "top", category: "Toys", gen: () => `M 100 120 L 150 240 L 200 120 Q 150 80 100 120` },
  { name: "teddy bear", category: "Toys", gen: () => circle(150, 150, 50) + " " + circle(110, 110, 25) + " " + circle(190, 110, 25) + " " + circle(130, 145, 8) + " " + circle(170, 145, 8) + " " + circle(150, 165, 12) + " " + circle(110, 200, 25) + " " + circle(190, 200, 25) },
  { name: "doll", category: "Toys", gen: () => circle(150, 80, 30) + " " + rect(130, 110, 40, 80) + " " + rect(115, 115, 20, 50) + " " + rect(165, 115, 20, 50) + " " + rect(130, 190, 15, 50) + " " + rect(155, 190, 15, 50) },
  { name: "robot", category: "Toys", gen: () => rect(110, 80, 80, 60) + " " + rect(100, 140, 100, 80) + " " + rect(80, 150, 25, 50) + " " + rect(195, 150, 25, 50) + " " + rect(115, 220, 30, 40) + " " + rect(155, 220, 30, 40) + " " + circle(130, 105, 10) + " " + circle(170, 105, 10) },
  { name: "castle", category: "Buildings", gen: () => rect(80, 120, 140, 120) + " " + rect(70, 80, 40, 50) + " " + rect(130, 80, 40, 50) + " " + rect(190, 80, 40, 50) + " " + rect(130, 180, 40, 60) },
  { name: "lighthouse", category: "Buildings", gen: () => `M 120 240 L 100 100 L 200 100 L 180 240 Z` + " " + `M 90 100 L 90 70 L 210 70 L 210 100` + " " + rect(130, 140, 40, 50) + " " + circle(150, 85, 20) },
  { name: "windmill", category: "Buildings", gen: () => `M 120 240 L 110 120 L 190 120 L 180 240 Z` + " " + circle(150, 100, 25) + " " + `M 150 100 L 150 40` + " " + `M 150 100 L 200 140` + " " + `M 150 100 L 100 140` + " " + `M 150 100 L 150 160` },
  { name: "tent", category: "Camping", gen: () => triangle(150, 60, 50, 220, 250, 220) + " " + rect(130, 160, 40, 60) },
  { name: "campfire", category: "Camping", gen: () => `M 100 200 L 80 240 L 120 230 L 100 250 L 150 230 L 140 250 L 180 240 L 200 200` + " " + `M 130 200 Q 150 140 170 200` + " " + `M 140 190 Q 150 160 160 190` + " " + line(80, 230, 220, 230) },
  { name: "sleeping bag", category: "Camping", gen: () => `M 100 100 Q 80 150 100 200 L 200 200 Q 220 150 200 100 Q 150 80 100 100` },
  { name: "compass", category: "Camping", gen: () => circle(150, 150, 60) + " " + circle(150, 150, 50) + " " + triangle(150, 100, 140, 150, 160, 150) + " " + triangle(150, 200, 140, 150, 160, 150) },
  { name: "backpack", category: "Camping", gen: () => rect(90, 80, 120, 140) + " " + `M 90 80 Q 150 50 210 80` + " " + rect(110, 150, 80, 50) },
  { name: "lantern", category: "Camping", gen: () => rect(120, 100, 60, 100) + " " + rect(130, 80, 40, 25) + " " + `M 150 80 L 150 60 Q 140 50 150 40` + " " + circle(150, 150, 25) },
  { name: "fishing rod", category: "Camping", gen: () => `M 80 220 L 220 80` + " " + `M 220 80 Q 240 90 230 100` + " " + `M 220 80 L 180 120` },
  { name: "axe", category: "Tools", gen: () => `M 100 60 L 100 240` + " " + `M 60 80 L 140 80 L 140 120 L 100 140 L 60 120 Z` },
  { name: "saw", category: "Tools", gen: () => rect(60, 140, 180, 20) + " " + `M 60 140 L 75 125 L 90 140 L 105 125 L 120 140 L 135 125 L 150 140 L 165 125 L 180 140 L 195 125 L 210 140 L 225 125 L 240 140` },
  { name: "screwdriver", category: "Tools", gen: () => rect(140, 80, 20, 120) + " " + `M 140 200 L 150 240 L 160 200` },
  { name: "wrench", category: "Tools", gen: () => `M 100 100 L 80 80 L 100 60 L 120 80 L 120 200 L 100 200 L 100 100` + " " + `M 100 200 L 80 220 L 100 240 L 120 220 L 120 200` },
  { name: "hammer", category: "Tools", gen: () => rect(145, 120, 10, 120) + " " + rect(110, 90, 80, 35) },
  { name: "drill", category: "Tools", gen: () => rect(100, 120, 80, 60) + " " + `M 180 130 L 240 145 L 240 155 L 180 170` + " " + rect(80, 130, 25, 40) },
  { name: "pliers", category: "Tools", gen: () => `M 120 80 L 140 150 L 160 150 L 180 80` + " " + `M 140 150 L 100 220` + " " + `M 160 150 L 200 220` },
  { name: "tape measure", category: "Tools", gen: () => circle(150, 150, 60) + " " + `M 210 150 L 270 150` },
  { name: "level", category: "Tools", gen: () => rect(50, 130, 200, 40) + " " + rect(120, 140, 60, 20) + " " + circle(150, 150, 8) },
  { name: "paintbrush", category: "Art", gen: () => rect(140, 60, 20, 100) + " " + `M 130 160 L 120 220 L 180 220 L 170 160 Z` },
  { name: "palette", category: "Art", gen: () => `M 80 150 Q 80 80 150 80 Q 220 80 220 150 Q 220 220 150 220 Q 80 220 80 150` + " " + circle(200, 130, 10) + " " + circle(120, 110, 15) + " " + circle(160, 180, 12) + " " + circle(100, 170, 12) },
  { name: "easel", category: "Art", gen: () => `M 80 60 L 150 200` + " " + `M 220 60 L 150 200` + " " + `M 150 200 L 150 260` + " " + rect(90, 80, 120, 90) },
  { name: "canvas", category: "Art", gen: () => rect(80, 80, 140, 140) + " " + rect(70, 70, 160, 160) },
  { name: "crayon", category: "Art", gen: () => rect(130, 100, 40, 120) + " " + triangle(150, 70, 130, 100, 170, 100) },
  { name: "marker", category: "Art", gen: () => rect(130, 80, 40, 100) + " " + `M 130 180 L 150 220 L 170 180` + " " + rect(125, 80, 50, 20) },
  { name: "spray can", category: "Art", gen: () => rect(120, 100, 60, 140) + " " + rect(140, 70, 20, 35) + " " + circle(150, 60, 15) },
  { name: "globe", category: "Geography", gen: () => circle(150, 150, 70) + " " + line(80, 150, 220, 150) + " " + `M 150 80 Q 100 150 150 220` + " " + `M 150 80 Q 200 150 150 220` },
  { name: "earth", category: "Space", gen: () => circle(150, 150, 70) + " " + `M 100 120 Q 150 100 180 130 Q 200 160 170 180 Q 140 200 110 170 Q 90 140 100 120` },
  { name: "saturn", category: "Space", gen: () => circle(150, 150, 50) + " " + `M 60 150 Q 150 110 240 150 Q 150 190 60 150` },
  { name: "rocket ship", category: "Space", gen: () => `M 150 50 Q 110 100 110 200 L 190 200 Q 190 100 150 50` + " " + triangle(110, 200, 80, 250, 120, 200) + " " + triangle(190, 200, 180, 200, 220, 250) + " " + circle(150, 130, 20) },
  { name: "astronaut", category: "Space", gen: () => circle(150, 100, 40) + " " + rect(120, 140, 60, 80) + " " + rect(100, 150, 25, 50) + " " + rect(175, 150, 25, 50) + " " + rect(125, 220, 20, 40) + " " + rect(155, 220, 20, 40) + " " + circle(150, 100, 30) },
  { name: "meteor", category: "Space", gen: () => circle(180, 150, 40) + " " + `M 140 130 L 60 80` + " " + `M 140 150 L 50 140` + " " + `M 140 170 L 60 200` },
  { name: "comet", category: "Space", gen: () => circle(200, 150, 30) + " " + `M 170 140 Q 100 130 60 150 Q 100 170 170 160` },
  { name: "alien", category: "Space", gen: () => `M 150 60 Q 80 80 80 140 Q 80 200 150 220 Q 220 200 220 140 Q 220 80 150 60` + " " + circle(120, 120, 25) + " " + circle(180, 120, 25) + " " + circle(120, 120, 10) + " " + circle(180, 120, 10) },
];

for (const item of moreWords) {
  drawings.push({ answer: item.name, category: item.category, pathData: item.gen() });
}

async function main() {
  console.log(`Inserting ${drawings.length} more procedural drawings...`);
  
  let inserted = 0;
  for (const drawing of drawings) {
    try {
      await db.insert(userDrawings).values({
        answer: drawing.answer,
        category: drawing.category,
        pathData: drawing.pathData,
        authorName: "Procedural Generator",
        status: "approved",
      });
      inserted++;
      if (inserted % 100 === 0) {
        console.log(`Inserted ${inserted}/${drawings.length} drawings...`);
      }
    } catch (error) {
      console.error(`Failed to insert drawing "${drawing.answer}":`, error);
    }
  }
  
  console.log(`Successfully inserted ${inserted} more procedural drawings!`);
  process.exit(0);
}

main().catch(console.error);
