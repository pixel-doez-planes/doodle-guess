import { db } from "../server/db";
import { userDrawings } from "../shared/schema";

interface GeneratedDrawing {
  answer: string;
  category: string;
  pathData: string;
}

const drawings: GeneratedDrawing[] = [];

function createPath(commands: string[]): string {
  return commands.join(" ");
}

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

function star(cx: number, cy: number, outerR: number, innerR: number, points: number): string {
  const commands: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    commands.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
  }
  commands.push("Z");
  return commands.join(" ");
}

function heart(cx: number, cy: number, size: number): string {
  const s = size;
  return `M ${cx} ${cy + s * 0.3} C ${cx} ${cy - s * 0.3} ${cx - s * 0.5} ${cy - s * 0.5} ${cx - s * 0.5} ${cy - s * 0.1} C ${cx - s * 0.5} ${cy + s * 0.2} ${cx} ${cy + s * 0.5} ${cx} ${cy + s * 0.7} C ${cx} ${cy + s * 0.5} ${cx + s * 0.5} ${cy + s * 0.2} ${cx + s * 0.5} ${cy - s * 0.1} C ${cx + s * 0.5} ${cy - s * 0.5} ${cx} ${cy - s * 0.3} ${cx} ${cy + s * 0.3}`;
}

function diamond(cx: number, cy: number, w: number, h: number): string {
  return `M ${cx} ${cy - h / 2} L ${cx + w / 2} ${cy} L ${cx} ${cy + h / 2} L ${cx - w / 2} ${cy} Z`;
}

function hexagon(cx: number, cy: number, r: number): string {
  const commands: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    commands.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
  }
  commands.push("Z");
  return commands.join(" ");
}

function arrow(x: number, y: number, length: number, direction: "up" | "down" | "left" | "right"): string {
  const headSize = length * 0.3;
  switch (direction) {
    case "up":
      return `M ${x} ${y + length} L ${x} ${y + headSize} L ${x - headSize} ${y + headSize} L ${x} ${y} L ${x + headSize} ${y + headSize} L ${x} ${y + headSize}`;
    case "down":
      return `M ${x} ${y} L ${x} ${y + length - headSize} L ${x - headSize} ${y + length - headSize} L ${x} ${y + length} L ${x + headSize} ${y + length - headSize} L ${x} ${y + length - headSize}`;
    case "left":
      return `M ${x + length} ${y} L ${x + headSize} ${y} L ${x + headSize} ${y - headSize} L ${x} ${y} L ${x + headSize} ${y + headSize} L ${x + headSize} ${y}`;
    case "right":
      return `M ${x} ${y} L ${x + length - headSize} ${y} L ${x + length - headSize} ${y - headSize} L ${x + length} ${y} L ${x + length - headSize} ${y + headSize} L ${x + length - headSize} ${y}`;
  }
}

function cross(cx: number, cy: number, size: number, thickness: number): string {
  const t = thickness / 2;
  const s = size / 2;
  return `M ${cx - t} ${cy - s} L ${cx + t} ${cy - s} L ${cx + t} ${cy - t} L ${cx + s} ${cy - t} L ${cx + s} ${cy + t} L ${cx + t} ${cy + t} L ${cx + t} ${cy + s} L ${cx - t} ${cy + s} L ${cx - t} ${cy + t} L ${cx - s} ${cy + t} L ${cx - s} ${cy - t} L ${cx - t} ${cy - t} Z`;
}

function crescent(cx: number, cy: number, r: number): string {
  const innerR = r * 0.7;
  const offset = r * 0.3;
  return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${innerR} ${innerR} 0 1 0 ${cx} ${cy - r}`;
}

const shapes: { name: string; category: string; generator: () => string }[] = [
  { name: "circle", category: "Shapes", generator: () => circle(150, 150, 80) },
  { name: "square", category: "Shapes", generator: () => rect(70, 70, 160, 160) },
  { name: "rectangle", category: "Shapes", generator: () => rect(50, 90, 200, 120) },
  { name: "triangle", category: "Shapes", generator: () => triangle(150, 50, 250, 250, 50, 250) },
  { name: "star", category: "Shapes", generator: () => star(150, 150, 100, 40, 5) },
  { name: "heart", category: "Shapes", generator: () => heart(150, 150, 120) },
  { name: "diamond", category: "Shapes", generator: () => diamond(150, 150, 120, 160) },
  { name: "hexagon", category: "Shapes", generator: () => hexagon(150, 150, 80) },
  { name: "pentagon", category: "Shapes", generator: () => {
    const commands: string[] = [];
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 / 5) * i - Math.PI / 2;
      const x = 150 + 80 * Math.cos(angle);
      const y = 150 + 80 * Math.sin(angle);
      commands.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
    }
    commands.push("Z");
    return commands.join(" ");
  }},
  { name: "octagon", category: "Shapes", generator: () => {
    const commands: string[] = [];
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 8;
      const x = 150 + 80 * Math.cos(angle);
      const y = 150 + 80 * Math.sin(angle);
      commands.push(i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
    }
    commands.push("Z");
    return commands.join(" ");
  }},
  { name: "oval", category: "Shapes", generator: () => `M 70 150 A 80 50 0 1 0 230 150 A 80 50 0 1 0 70 150` },
  { name: "arrow", category: "Shapes", generator: () => arrow(150, 50, 200, "down") },
  { name: "cross", category: "Shapes", generator: () => cross(150, 150, 160, 40) },
  { name: "crescent", category: "Shapes", generator: () => crescent(150, 150, 80) },
  { name: "parallelogram", category: "Shapes", generator: () => `M 80 80 L 250 80 L 220 220 L 50 220 Z` },
  { name: "trapezoid", category: "Shapes", generator: () => `M 100 80 L 200 80 L 250 220 L 50 220 Z` },
  { name: "rhombus", category: "Shapes", generator: () => diamond(150, 150, 160, 160) },
];

const objects: { name: string; category: string; generator: () => string }[] = [
  { name: "sun", category: "Nature", generator: () => {
    let path = circle(150, 150, 50);
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI / 6) * i;
      const x1 = 150 + 60 * Math.cos(angle);
      const y1 = 150 + 60 * Math.sin(angle);
      const x2 = 150 + 90 * Math.cos(angle);
      const y2 = 150 + 90 * Math.sin(angle);
      path += " " + line(x1, y1, x2, y2);
    }
    return path;
  }},
  { name: "moon", category: "Nature", generator: () => crescent(150, 150, 80) },
  { name: "cloud", category: "Nature", generator: () => {
    return circle(120, 150, 40) + " " + circle(160, 130, 50) + " " + circle(200, 150, 40);
  }},
  { name: "tree", category: "Nature", generator: () => {
    return rect(135, 180, 30, 70) + " " + triangle(150, 50, 230, 180, 70, 180);
  }},
  { name: "house", category: "Buildings", generator: () => {
    return rect(70, 140, 160, 110) + " " + triangle(150, 60, 250, 140, 50, 140) + " " + rect(130, 180, 40, 70);
  }},
  { name: "car", category: "Vehicles", generator: () => {
    return rect(50, 130, 200, 60) + " " + `M 80 130 L 100 90 L 200 90 L 220 130` + " " + circle(100, 190, 25) + " " + circle(200, 190, 25);
  }},
  { name: "boat", category: "Vehicles", generator: () => {
    return `M 50 180 L 80 220 L 220 220 L 250 180 Z` + " " + rect(140, 100, 10, 80) + " " + triangle(150, 100, 150, 160, 220, 160);
  }},
  { name: "plane", category: "Vehicles", generator: () => {
    return `M 50 150 L 250 150 L 230 140 L 230 160 L 250 150` + " " + `M 130 150 L 150 100 L 170 150` + " " + `M 70 150 L 90 130 L 110 150`;
  }},
  { name: "rocket", category: "Vehicles", generator: () => {
    return `M 150 50 C 120 80 120 200 150 230 C 180 200 180 80 150 50` + " " + triangle(120, 200, 100, 250, 140, 200) + " " + triangle(180, 200, 200, 250, 160, 200);
  }},
  { name: "flower", category: "Nature", generator: () => {
    let path = circle(150, 150, 20);
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const cx = 150 + 40 * Math.cos(angle);
      const cy = 150 + 40 * Math.sin(angle);
      path += " " + circle(cx, cy, 25);
    }
    path += " " + rect(145, 170, 10, 80);
    return path;
  }},
  { name: "apple", category: "Food", generator: () => {
    return circle(150, 160, 70) + " " + rect(145, 80, 10, 30) + " " + `M 155 95 Q 180 80 170 110`;
  }},
  { name: "banana", category: "Food", generator: () => {
    return `M 80 200 Q 100 100 180 80 Q 200 100 190 120 Q 120 140 100 200 Q 90 210 80 200`;
  }},
  { name: "pizza", category: "Food", generator: () => {
    return `M 150 80 L 80 220 A 80 80 0 0 0 220 220 Z` + " " + circle(130, 150, 10) + " " + circle(170, 170, 10) + " " + circle(150, 190, 10);
  }},
  { name: "cake", category: "Food", generator: () => {
    return rect(70, 150, 160, 80) + " " + rect(90, 120, 120, 30) + " " + rect(145, 80, 10, 40);
  }},
  { name: "cup", category: "Objects", generator: () => {
    return rect(90, 100, 100, 120) + " " + `M 190 130 Q 230 150 190 190`;
  }},
  { name: "book", category: "Objects", generator: () => {
    return rect(80, 80, 140, 140) + " " + line(150, 80, 150, 220);
  }},
  { name: "pencil", category: "Objects", generator: () => {
    return rect(100, 80, 30, 140) + " " + triangle(115, 220, 100, 220, 130, 220) + " " + `M 100 240 L 115 270 L 130 240`;
  }},
  { name: "key", category: "Objects", generator: () => {
    return circle(100, 120, 40) + " " + rect(130, 110, 100, 20) + " " + rect(200, 130, 20, 30) + " " + rect(220, 130, 20, 20);
  }},
  { name: "clock", category: "Objects", generator: () => {
    return circle(150, 150, 80) + " " + line(150, 150, 150, 90) + " " + line(150, 150, 190, 150);
  }},
  { name: "umbrella", category: "Objects", generator: () => {
    return `M 50 150 Q 150 50 250 150` + " " + line(150, 150, 150, 250) + " " + `M 150 250 Q 140 260 130 250`;
  }},
  { name: "balloon", category: "Objects", generator: () => {
    return `M 150 80 Q 80 100 80 160 Q 80 220 150 230 Q 220 220 220 160 Q 220 100 150 80` + " " + line(150, 230, 150, 280);
  }},
  { name: "gift", category: "Objects", generator: () => {
    return rect(70, 120, 160, 110) + " " + rect(140, 120, 20, 110) + " " + rect(60, 100, 180, 30) + " " + `M 150 100 Q 120 60 100 80 M 150 100 Q 180 60 200 80`;
  }},
  { name: "bell", category: "Objects", generator: () => {
    return `M 100 180 Q 100 100 150 80 Q 200 100 200 180 L 100 180` + " " + circle(150, 200, 15);
  }},
  { name: "lamp", category: "Objects", generator: () => {
    return `M 100 80 L 80 180 L 220 180 L 200 80 Z` + " " + rect(130, 180, 40, 60);
  }},
  { name: "phone", category: "Objects", generator: () => {
    return rect(100, 60, 100, 180) + " " + rect(110, 80, 80, 120) + " " + circle(150, 220, 10);
  }},
  { name: "camera", category: "Objects", generator: () => {
    return rect(60, 100, 180, 120) + " " + circle(150, 160, 40) + " " + rect(180, 80, 40, 30);
  }},
  { name: "guitar", category: "Objects", generator: () => {
    return circle(150, 200, 60) + " " + circle(150, 180, 15) + " " + rect(145, 60, 10, 140);
  }},
  { name: "drum", category: "Objects", generator: () => {
    return `M 70 120 L 70 200 A 80 30 0 0 0 230 200 L 230 120 A 80 30 0 0 0 70 120 A 80 30 0 0 1 230 120`;
  }},
  { name: "flag", category: "Objects", generator: () => {
    return line(80, 50, 80, 250) + " " + rect(80, 60, 120, 80);
  }},
  { name: "anchor", category: "Objects", generator: () => {
    return circle(150, 80, 25) + " " + line(150, 105, 150, 230) + " " + `M 80 200 Q 150 250 220 200` + " " + line(100, 120, 200, 120);
  }},
  { name: "crown", category: "Objects", generator: () => {
    return `M 60 180 L 60 120 L 100 160 L 150 100 L 200 160 L 240 120 L 240 180 Z`;
  }},
  { name: "hat", category: "Objects", generator: () => {
    return rect(100, 100, 100, 100) + " " + rect(60, 200, 180, 20);
  }},
  { name: "glasses", category: "Objects", generator: () => {
    return circle(100, 150, 40) + " " + circle(200, 150, 40) + " " + line(140, 150, 160, 150) + " " + line(60, 150, 40, 140) + " " + line(240, 150, 260, 140);
  }},
  { name: "shoe", category: "Objects", generator: () => {
    return `M 50 150 L 50 180 L 200 180 L 250 160 L 250 140 Q 200 120 150 130 L 80 130 Q 50 130 50 150`;
  }},
  { name: "sock", category: "Objects", generator: () => {
    return `M 100 60 L 100 180 Q 100 220 140 220 L 200 220 Q 240 220 240 180 L 240 160 Q 200 160 200 130 L 200 60 L 100 60`;
  }},
  { name: "shirt", category: "Objects", generator: () => {
    return `M 100 60 L 80 100 L 100 110 L 100 220 L 200 220 L 200 110 L 220 100 L 200 60 L 170 80 L 130 80 L 100 60`;
  }},
  { name: "pants", category: "Objects", generator: () => {
    return `M 80 60 L 80 140 L 120 220 L 140 220 L 150 140 L 160 220 L 180 220 L 220 140 L 220 60 Z`;
  }},
  { name: "bed", category: "Furniture", generator: () => {
    return rect(50, 120, 200, 80) + " " + rect(50, 100, 50, 30) + " " + rect(40, 100, 10, 120) + " " + rect(250, 100, 10, 120);
  }},
  { name: "chair", category: "Furniture", generator: () => {
    return rect(80, 140, 100, 20) + " " + rect(80, 160, 10, 80) + " " + rect(170, 160, 10, 80) + " " + rect(170, 60, 10, 100);
  }},
  { name: "table", category: "Furniture", generator: () => {
    return rect(50, 120, 200, 20) + " " + rect(60, 140, 15, 80) + " " + rect(225, 140, 15, 80);
  }},
  { name: "door", category: "Buildings", generator: () => {
    return rect(80, 50, 140, 200) + " " + circle(190, 160, 10);
  }},
  { name: "window", category: "Buildings", generator: () => {
    return rect(70, 70, 160, 160) + " " + line(150, 70, 150, 230) + " " + line(70, 150, 230, 150);
  }},
  { name: "ladder", category: "Objects", generator: () => {
    let path = line(90, 50, 90, 250) + " " + line(210, 50, 210, 250);
    for (let i = 0; i < 6; i++) {
      path += " " + line(90, 70 + i * 35, 210, 70 + i * 35);
    }
    return path;
  }},
  { name: "bridge", category: "Buildings", generator: () => {
    return rect(30, 160, 240, 20) + " " + `M 60 160 Q 90 100 120 160 M 120 160 Q 150 100 180 160 M 180 160 Q 210 100 240 160`;
  }},
  { name: "mountain", category: "Nature", generator: () => {
    return triangle(150, 50, 280, 220, 20, 220) + " " + triangle(100, 100, 50, 220, 150, 220);
  }},
  { name: "river", category: "Nature", generator: () => {
    return `M 50 80 Q 100 100 80 150 Q 60 200 100 220 Q 150 250 200 220 Q 250 190 250 150` + " " + 
           `M 50 100 Q 100 120 80 170 Q 60 220 100 240 Q 150 270 200 240 Q 250 210 250 170`;
  }},
  { name: "fish", category: "Animals", generator: () => {
    return `M 80 150 Q 150 80 220 150 Q 150 220 80 150` + " " + triangle(220, 150, 260, 120, 260, 180) + " " + circle(120, 140, 8);
  }},
  { name: "bird", category: "Animals", generator: () => {
    return `M 100 150 Q 150 100 200 150 Q 150 180 100 150` + " " + `M 200 150 L 250 140 L 240 150 L 250 160 L 200 150` + " " + circle(130, 145, 6);
  }},
  { name: "butterfly", category: "Animals", generator: () => {
    return circle(140, 100, 30) + " " + circle(160, 100, 30) + " " + circle(140, 170, 40) + " " + circle(160, 170, 40) + " " + line(150, 80, 150, 220);
  }},
  { name: "cat", category: "Animals", generator: () => {
    return circle(150, 140, 50) + " " + triangle(110, 90, 100, 120, 130, 120) + " " + triangle(190, 90, 170, 120, 200, 120) + " " + circle(130, 130, 5) + " " + circle(170, 130, 5) + " " + `M 150 150 L 140 160 L 160 160 Z`;
  }},
  { name: "dog", category: "Animals", generator: () => {
    return circle(150, 140, 50) + " " + `M 100 120 L 80 90 L 90 120` + " " + `M 200 120 L 220 90 L 210 120` + " " + circle(135, 135, 5) + " " + circle(165, 135, 5) + " " + `M 140 155 L 160 155 L 150 170 Z`;
  }},
  { name: "rabbit", category: "Animals", generator: () => {
    return circle(150, 160, 50) + " " + `M 130 110 L 120 50 L 140 110` + " " + `M 170 110 L 180 50 L 160 110` + " " + circle(135, 150, 5) + " " + circle(165, 150, 5);
  }},
  { name: "pig", category: "Animals", generator: () => {
    return circle(150, 150, 60) + " " + circle(150, 160, 25) + " " + circle(140, 155, 5) + " " + circle(160, 155, 5) + " " + circle(130, 130, 8) + " " + circle(170, 130, 8);
  }},
  { name: "cow", category: "Animals", generator: () => {
    return circle(150, 150, 50) + " " + `M 100 130 L 80 100 L 90 130` + " " + `M 200 130 L 220 100 L 210 130` + " " + circle(130, 140, 6) + " " + circle(170, 140, 6) + " " + circle(150, 170, 20);
  }},
  { name: "horse", category: "Animals", generator: () => {
    return circle(130, 150, 40) + " " + `M 170 150 L 220 120 L 230 140 L 180 160` + " " + `M 100 130 L 80 100 L 95 130` + " " + circle(115, 140, 5);
  }},
  { name: "elephant", category: "Animals", generator: () => {
    return circle(150, 130, 60) + " " + `M 110 160 Q 80 220 100 240 L 120 240 L 110 180` + " " + circle(120, 120, 6) + " " + `M 100 150 L 60 200 L 80 200`;
  }},
  { name: "lion", category: "Animals", generator: () => {
    let path = circle(150, 150, 40);
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI / 6) * i;
      const cx = 150 + 60 * Math.cos(angle);
      const cy = 150 + 60 * Math.sin(angle);
      path += " " + circle(cx, cy, 15);
    }
    path += " " + circle(140, 140, 5) + " " + circle(160, 140, 5);
    return path;
  }},
  { name: "bear", category: "Animals", generator: () => {
    return circle(150, 150, 60) + " " + circle(110, 100, 20) + " " + circle(190, 100, 20) + " " + circle(130, 140, 6) + " " + circle(170, 140, 6) + " " + circle(150, 165, 15);
  }},
  { name: "spider", category: "Animals", generator: () => {
    let path = circle(150, 150, 30);
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i;
      const x1 = 150 + 30 * Math.cos(angle);
      const y1 = 150 + 30 * Math.sin(angle);
      const x2 = 150 + 80 * Math.cos(angle);
      const y2 = 150 + 80 * Math.sin(angle);
      path += " " + `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${y2 > y1 ? y1 + 30 : y1 - 30} ${x2} ${y2}`;
    }
    return path;
  }},
  { name: "snake", category: "Animals", generator: () => {
    return `M 60 180 Q 100 120 140 180 Q 180 240 220 180 Q 250 130 260 150` + " " + circle(250, 145, 8) + " " + circle(245, 140, 3);
  }},
  { name: "turtle", category: "Animals", generator: () => {
    return `M 80 160 A 80 50 0 1 0 220 160` + " " + rect(70, 155, 160, 10) + " " + circle(60, 160, 15) + " " + circle(90, 200, 12) + " " + circle(210, 200, 12);
  }},
  { name: "frog", category: "Animals", generator: () => {
    return circle(150, 150, 50) + " " + circle(110, 100, 20) + " " + circle(190, 100, 20) + " " + circle(110, 100, 8) + " " + circle(190, 100, 8) + " " + `M 120 170 Q 150 190 180 170`;
  }},
  { name: "duck", category: "Animals", generator: () => {
    return circle(150, 150, 50) + " " + circle(200, 120, 30) + " " + `M 230 120 L 260 110 L 260 130 Z` + " " + circle(210, 115, 5);
  }},
  { name: "penguin", category: "Animals", generator: () => {
    return `M 150 60 Q 100 100 100 180 Q 100 230 150 240 Q 200 230 200 180 Q 200 100 150 60` + " " + circle(130, 120, 8) + " " + circle(170, 120, 8) + " " + triangle(150, 140, 140, 160, 160, 160);
  }},
  { name: "snowman", category: "Winter", generator: () => {
    return circle(150, 200, 50) + " " + circle(150, 130, 35) + " " + circle(150, 75, 25) + " " + circle(145, 70, 4) + " " + circle(165, 70, 4) + " " + line(100, 130, 60, 100) + " " + line(200, 130, 240, 100);
  }},
  { name: "snowflake", category: "Winter", generator: () => {
    let path = "";
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const x = 150 + 80 * Math.cos(angle);
      const y = 150 + 80 * Math.sin(angle);
      path += line(150, 150, x, y) + " ";
      const mx = 150 + 50 * Math.cos(angle);
      const my = 150 + 50 * Math.sin(angle);
      const angle1 = angle + Math.PI / 6;
      const angle2 = angle - Math.PI / 6;
      path += line(mx, my, mx + 20 * Math.cos(angle1), my + 20 * Math.sin(angle1)) + " ";
      path += line(mx, my, mx + 20 * Math.cos(angle2), my + 20 * Math.sin(angle2)) + " ";
    }
    return path;
  }},
  { name: "rainbow", category: "Nature", generator: () => {
    let path = "";
    for (let i = 0; i < 5; i++) {
      const r = 100 - i * 15;
      path += `M ${150 - r} 180 A ${r} ${r} 0 0 1 ${150 + r} 180 `;
    }
    return path;
  }},
  { name: "lightning", category: "Nature", generator: () => {
    return `M 150 50 L 120 130 L 160 130 L 100 250 L 170 150 L 130 150 L 180 50 Z`;
  }},
  { name: "tornado", category: "Nature", generator: () => {
    return `M 80 80 Q 220 80 200 120 Q 180 160 160 180 Q 140 200 150 250` + " " + 
           `M 100 90 Q 200 90 180 130 Q 160 170 150 200`;
  }},
  { name: "volcano", category: "Nature", generator: () => {
    return triangle(150, 80, 50, 250, 250, 250) + " " + `M 120 80 Q 100 40 130 50 Q 150 30 170 50 Q 200 40 180 80`;
  }},
  { name: "island", category: "Nature", generator: () => {
    return `M 50 180 Q 150 140 250 180 Q 150 200 50 180` + " " + line(150, 100, 150, 180) + " " + `M 150 100 Q 100 80 90 100 Q 80 120 100 120 Q 110 130 130 120 Q 150 110 150 100`;
  }},
  { name: "cactus", category: "Nature", generator: () => {
    return rect(135, 100, 30, 150) + " " + `M 135 150 L 100 150 L 100 120 L 110 120 L 110 140 L 135 140` + " " + `M 165 170 L 200 170 L 200 140 L 190 140 L 190 160 L 165 160`;
  }},
  { name: "mushroom", category: "Nature", generator: () => {
    return `M 80 160 Q 80 100 150 90 Q 220 100 220 160 L 80 160` + " " + rect(130, 160, 40, 80) + " " + circle(100, 130, 10) + " " + circle(150, 110, 12) + " " + circle(190, 125, 8);
  }},
];

const numbers: { name: string; category: string; generator: () => string }[] = [];
for (let i = 0; i <= 9; i++) {
  numbers.push({
    name: i.toString(),
    category: "Numbers",
    generator: () => {
      const paths: { [key: number]: string } = {
        0: `M 150 60 Q 200 60 200 150 Q 200 240 150 240 Q 100 240 100 150 Q 100 60 150 60`,
        1: `M 120 80 L 150 60 L 150 240 M 120 240 L 180 240`,
        2: `M 100 100 Q 100 60 150 60 Q 200 60 200 100 Q 200 140 100 240 L 200 240`,
        3: `M 100 80 Q 150 60 200 100 Q 200 140 150 150 Q 200 160 200 200 Q 150 240 100 220`,
        4: `M 180 240 L 180 60 L 80 180 L 220 180`,
        5: `M 200 60 L 100 60 L 100 140 Q 200 120 200 190 Q 200 240 150 240 Q 100 240 100 220`,
        6: `M 180 80 Q 150 60 120 80 Q 100 100 100 180 Q 100 240 150 240 Q 200 240 200 200 Q 200 160 150 160 Q 100 160 100 180`,
        7: `M 100 60 L 200 60 L 140 240`,
        8: `M 150 60 Q 100 60 100 100 Q 100 140 150 150 Q 200 140 200 100 Q 200 60 150 60 M 150 150 Q 100 160 100 200 Q 100 240 150 240 Q 200 240 200 200 Q 200 160 150 150`,
        9: `M 200 120 Q 200 60 150 60 Q 100 60 100 100 Q 100 140 150 140 Q 200 140 200 120 L 200 200 Q 180 240 140 240`,
      };
      return paths[i];
    },
  });
}

const letters: { name: string; category: string; generator: () => string }[] = [];
const letterPaths: { [key: string]: string } = {
  A: `M 150 60 L 80 240 M 150 60 L 220 240 M 100 180 L 200 180`,
  B: `M 100 60 L 100 240 M 100 60 Q 200 60 200 100 Q 200 140 150 150 Q 200 160 200 200 Q 200 240 100 240`,
  C: `M 200 100 Q 200 60 150 60 Q 100 60 100 150 Q 100 240 150 240 Q 200 240 200 200`,
  D: `M 100 60 L 100 240 L 140 240 Q 200 240 200 150 Q 200 60 140 60 L 100 60`,
  E: `M 200 60 L 100 60 L 100 240 L 200 240 M 100 150 L 180 150`,
  F: `M 200 60 L 100 60 L 100 240 M 100 150 L 180 150`,
  G: `M 200 100 Q 200 60 150 60 Q 100 60 100 150 Q 100 240 150 240 Q 200 240 200 180 L 200 150 L 160 150`,
  H: `M 100 60 L 100 240 M 200 60 L 200 240 M 100 150 L 200 150`,
  I: `M 120 60 L 180 60 M 150 60 L 150 240 M 120 240 L 180 240`,
  J: `M 120 60 L 200 60 L 200 200 Q 200 240 150 240 Q 100 240 100 200`,
  K: `M 100 60 L 100 240 M 200 60 L 100 150 L 200 240`,
  L: `M 100 60 L 100 240 L 200 240`,
  M: `M 80 240 L 80 60 L 150 150 L 220 60 L 220 240`,
  N: `M 100 240 L 100 60 L 200 240 L 200 60`,
  O: `M 150 60 Q 100 60 100 150 Q 100 240 150 240 Q 200 240 200 150 Q 200 60 150 60`,
  P: `M 100 240 L 100 60 L 160 60 Q 200 60 200 100 Q 200 150 100 150`,
  Q: `M 150 60 Q 100 60 100 150 Q 100 240 150 240 Q 200 240 200 150 Q 200 60 150 60 M 170 200 L 220 250`,
  R: `M 100 240 L 100 60 L 160 60 Q 200 60 200 100 Q 200 150 100 150 M 150 150 L 200 240`,
  S: `M 200 100 Q 200 60 150 60 Q 100 60 100 100 Q 100 150 150 150 Q 200 150 200 200 Q 200 240 150 240 Q 100 240 100 200`,
  T: `M 80 60 L 220 60 M 150 60 L 150 240`,
  U: `M 100 60 L 100 200 Q 100 240 150 240 Q 200 240 200 200 L 200 60`,
  V: `M 80 60 L 150 240 L 220 60`,
  W: `M 60 60 L 100 240 L 150 120 L 200 240 L 240 60`,
  X: `M 80 60 L 220 240 M 220 60 L 80 240`,
  Y: `M 80 60 L 150 150 L 220 60 M 150 150 L 150 240`,
  Z: `M 100 60 L 200 60 L 100 240 L 200 240`,
};

for (const [letter, path] of Object.entries(letterPaths)) {
  letters.push({
    name: `letter ${letter}`,
    category: "Letters",
    generator: () => path,
  });
}

const allGenerators = [...shapes, ...objects, ...numbers, ...letters];

for (const gen of allGenerators) {
  drawings.push({
    answer: gen.name,
    category: gen.category,
    pathData: gen.generator(),
  });
}

const additionalVariations: GeneratedDrawing[] = [];
for (let i = 0; i < 100; i++) {
  const size = 60 + Math.random() * 40;
  const cx = 100 + Math.random() * 100;
  const cy = 100 + Math.random() * 100;
  additionalVariations.push({
    answer: "blob",
    category: "Shapes",
    pathData: `M ${cx} ${cy - size} Q ${cx + size} ${cy - size * 0.5} ${cx + size * 0.7} ${cy + size * 0.3} Q ${cx + size * 0.3} ${cy + size} ${cx - size * 0.2} ${cy + size * 0.8} Q ${cx - size} ${cy + size * 0.2} ${cx - size * 0.8} ${cy - size * 0.3} Q ${cx - size * 0.3} ${cy - size} ${cx} ${cy - size}`,
  });
}

for (let i = 0; i < 50; i++) {
  const points = 3 + Math.floor(Math.random() * 8);
  const commands: string[] = [];
  for (let j = 0; j < points; j++) {
    const angle = (Math.PI * 2 / points) * j - Math.PI / 2;
    const r = 50 + Math.random() * 50;
    const x = 150 + r * Math.cos(angle);
    const y = 150 + r * Math.sin(angle);
    commands.push(j === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
  }
  commands.push("Z");
  additionalVariations.push({
    answer: "polygon",
    category: "Shapes",
    pathData: commands.join(" "),
  });
}

for (let i = 0; i < 50; i++) {
  const numCircles = 2 + Math.floor(Math.random() * 4);
  let path = "";
  for (let j = 0; j < numCircles; j++) {
    const cx = 80 + Math.random() * 140;
    const cy = 80 + Math.random() * 140;
    const r = 20 + Math.random() * 40;
    path += circle(cx, cy, r) + " ";
  }
  additionalVariations.push({
    answer: "bubbles",
    category: "Shapes",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 50; i++) {
  let path = "";
  for (let j = 0; j < 5; j++) {
    const x1 = 50 + Math.random() * 200;
    const y1 = 50 + Math.random() * 200;
    const x2 = 50 + Math.random() * 200;
    const y2 = 50 + Math.random() * 200;
    path += line(x1, y1, x2, y2) + " ";
  }
  additionalVariations.push({
    answer: "lines",
    category: "Abstract",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 50; i++) {
  let path = "";
  const gridSize = 3 + Math.floor(Math.random() * 3);
  const cellSize = 200 / gridSize;
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      if (Math.random() > 0.5) {
        path += rect(50 + col * cellSize + 5, 50 + row * cellSize + 5, cellSize - 10, cellSize - 10) + " ";
      }
    }
  }
  additionalVariations.push({
    answer: "grid",
    category: "Patterns",
    pathData: path.trim() || rect(100, 100, 100, 100),
  });
}

for (let i = 0; i < 30; i++) {
  const numRings = 3 + Math.floor(Math.random() * 4);
  let path = "";
  for (let j = 0; j < numRings; j++) {
    const r = 20 + j * 20;
    path += circle(150, 150, r) + " ";
  }
  additionalVariations.push({
    answer: "rings",
    category: "Patterns",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 30; i++) {
  let path = "";
  const numLines = 4 + Math.floor(Math.random() * 8);
  for (let j = 0; j < numLines; j++) {
    const angle = (Math.PI * 2 / numLines) * j;
    path += line(150, 150, 150 + 100 * Math.cos(angle), 150 + 100 * Math.sin(angle)) + " ";
  }
  additionalVariations.push({
    answer: "starburst",
    category: "Patterns",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 30; i++) {
  let path = "";
  let x = 80;
  let y = 150;
  path += `M ${x} ${y}`;
  for (let j = 0; j < 8; j++) {
    x += 20;
    y += (Math.random() - 0.5) * 60;
    path += ` L ${x} ${y}`;
  }
  additionalVariations.push({
    answer: "zigzag",
    category: "Patterns",
    pathData: path,
  });
}

for (let i = 0; i < 20; i++) {
  const amplitude = 30 + Math.random() * 40;
  const frequency = 2 + Math.random() * 3;
  let path = `M 50 150`;
  for (let x = 50; x <= 250; x += 5) {
    const y = 150 + amplitude * Math.sin((x - 50) / 200 * Math.PI * frequency);
    path += ` L ${x} ${y}`;
  }
  additionalVariations.push({
    answer: "wave",
    category: "Patterns",
    pathData: path,
  });
}

for (let i = 0; i < 20; i++) {
  let path = `M 150 150`;
  const turns = 3 + Math.random() * 3;
  for (let t = 0; t <= turns * Math.PI * 2; t += 0.1) {
    const r = 10 + t * 5;
    const x = 150 + r * Math.cos(t);
    const y = 150 + r * Math.sin(t);
    path += ` L ${x} ${y}`;
  }
  additionalVariations.push({
    answer: "spiral",
    category: "Patterns",
    pathData: path,
  });
}

const allDrawings = [...drawings, ...additionalVariations];

async function main() {
  console.log(`Inserting ${allDrawings.length} procedural drawings...`);
  
  let inserted = 0;
  for (const drawing of allDrawings) {
    try {
      await db.insert(userDrawings).values({
        answer: drawing.answer,
        category: drawing.category,
        pathData: drawing.pathData,
        authorName: "Procedural Generator",
        status: "approved",
      });
      inserted++;
      if (inserted % 50 === 0) {
        console.log(`Inserted ${inserted}/${allDrawings.length} drawings...`);
      }
    } catch (error) {
      console.error(`Failed to insert drawing "${drawing.answer}":`, error);
    }
  }
  
  console.log(`Successfully inserted ${inserted} procedural drawings!`);
  process.exit(0);
}

main().catch(console.error);
