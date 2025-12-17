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

function line(x1: number, y1: number, x2: number, y2: number): string {
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

function triangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): string {
  return `M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} Z`;
}

function randomOffset(): number {
  return (Math.random() - 0.5) * 20;
}

const commonWords = [
  "apple", "ball", "cat", "dog", "egg", "fish", "grape", "hat", "ice", "jar",
  "kite", "lamp", "moon", "nest", "owl", "pen", "queen", "rain", "sun", "tree",
  "umbrella", "vase", "water", "box", "yarn", "zebra", "ant", "bee", "cup", "door",
  "eye", "flag", "gift", "hand", "island", "juice", "key", "leaf", "milk", "nail",
  "ocean", "pizza", "quilt", "rose", "star", "tent", "up", "violin", "wave", "xray",
  "yo-yo", "zoo", "airplane", "banana", "cake", "drum", "elephant", "flower", "guitar", "house",
  "igloo", "jellyfish", "kangaroo", "lion", "mountain", "notebook", "orange", "penguin", "question", "rabbit",
  "snake", "tiger", "unicorn", "volcano", "whale", "xylophone", "yacht", "zipper", "arrow", "book",
  "chair", "desk", "ear", "fork", "glasses", "heart", "ink", "jacket", "knife", "ladder",
  "mirror", "needle", "oven", "piano", "ring", "scissors", "table", "umbrella", "window", "yarn",
  "anchor", "bell", "clock", "diamond", "envelope", "feather", "globe", "hammer", "ice cream", "jewel",
  "kettle", "lemon", "magnet", "necklace", "octopus", "pear", "queen", "rocket", "spoon", "telephone",
  "uniform", "vest", "watch", "x-ray", "yawn", "zigzag", "acorn", "butterfly", "cactus", "dinosaur",
  "eagle", "frog", "giraffe", "hamburger", "insect", "jigsaw", "koala", "lighthouse", "mushroom", "ninja",
  "ostrich", "pumpkin", "quail", "rainbow", "spider", "tornado", "ufo", "vampire", "wizard", "xmas",
  "yeti", "zombie", "alligator", "bear", "crow", "duck", "eel", "fox", "goat", "hippo",
  "iguana", "jaguar", "kitten", "lobster", "monkey", "newt", "otter", "parrot", "quokka", "rooster",
  "shark", "turtle", "urchin", "vulture", "walrus", "xerus", "yak", "zebu", "ambulance", "bridge",
  "castle", "desert", "factory", "garden", "hospital", "jail", "kingdom", "library", "museum", "nursery",
  "office", "palace", "quarry", "restaurant", "school", "temple", "university", "village", "warehouse", "yard",
  "zone", "airport", "bakery", "cafe", "dock", "embassy", "farm", "gym", "hotel", "inn",
  "junction", "kiosk", "lighthouse", "mall", "nursery", "observatory", "park", "queue", "ranch", "station",
  "theater", "utility", "valley", "workshop", "exit", "yard", "zoo", "arcade", "beach", "canyon",
  "dam", "estate", "forest", "glacier", "harbor", "island", "jungle", "lake", "marsh", "oasis",
  "pond", "quarry", "river", "swamp", "tundra", "urban", "valley", "wetland", "woods", "yard",
];

function generateSimpleShape(word: string): string {
  const hash = word.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const shapeType = hash % 8;
  const cx = 150;
  const cy = 150;
  const size = 40 + (hash % 40);
  
  switch (shapeType) {
    case 0:
      return circle(cx + randomOffset(), cy + randomOffset(), size);
    case 1:
      return rect(cx - size/2 + randomOffset(), cy - size/2 + randomOffset(), size, size);
    case 2:
      return triangle(cx, cy - size, cx - size, cy + size, cx + size, cy + size);
    case 3:
      return circle(cx - 30, cy, size/2) + " " + circle(cx + 30, cy, size/2);
    case 4:
      return rect(cx - size, cy - size/3, size*2, size/1.5);
    case 5:
      let path = "";
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 / 5) * i - Math.PI/2;
        const x = cx + size * Math.cos(angle);
        const y = cy + size * Math.sin(angle);
        path += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      }
      return path + " Z";
    case 6:
      return `M ${cx} ${cy - size} Q ${cx + size} ${cy} ${cx} ${cy + size} Q ${cx - size} ${cy} ${cx} ${cy - size}`;
    case 7:
      return circle(cx, cy - size/2, size/2) + " " + rect(cx - size/3, cy, size/1.5, size);
    default:
      return circle(cx, cy, size);
  }
}

function generateComplexShape(word: string): string {
  const hash = word.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const patternType = hash % 12;
  const cx = 150;
  const cy = 150;
  
  switch (patternType) {
    case 0:
      return circle(cx, cy, 60) + " " + circle(cx, cy, 40) + " " + circle(cx, cy, 20);
    case 1:
      return rect(80, 80, 140, 140) + " " + circle(cx, cy, 40);
    case 2:
      return triangle(cx, 60, 60, 240, 240, 240) + " " + circle(cx, 160, 30);
    case 3:
      let starPath = "";
      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI / 5) * i - Math.PI/2;
        const r = i % 2 === 0 ? 80 : 35;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        starPath += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      }
      return starPath + " Z";
    case 4:
      return `M ${cx} 60 Q 60 ${cy} ${cx} 240 Q 240 ${cy} ${cx} 60`;
    case 5:
      return rect(60, 120, 80, 80) + " " + rect(160, 120, 80, 80);
    case 6:
      let hexPath = "";
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i;
        const x = cx + 70 * Math.cos(angle);
        const y = cy + 70 * Math.sin(angle);
        hexPath += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      }
      return hexPath + " Z";
    case 7:
      return `M 60 ${cy} Q ${cx} 60 240 ${cy} Q ${cx} 240 60 ${cy}`;
    case 8:
      return circle(100, 100, 40) + " " + circle(200, 100, 40) + " " + circle(150, 180, 50);
    case 9:
      return rect(80, 60, 140, 180) + " " + line(cx, 60, cx, 240);
    case 10:
      return circle(cx, 100, 40) + " " + rect(110, 140, 80, 100);
    case 11:
      return `M 60 100 L 150 60 L 240 100 L 240 200 L 60 200 Z`;
    default:
      return circle(cx, cy, 60);
  }
}

function generateAbstractShape(word: string, variation: number): string {
  const hash = (word.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + variation) % 100;
  const cx = 150;
  const cy = 150;
  
  let path = "";
  const numElements = 2 + (hash % 4);
  
  for (let i = 0; i < numElements; i++) {
    const elemType = (hash + i * 17) % 5;
    const offsetX = (hash + i * 31) % 80 - 40;
    const offsetY = (hash + i * 47) % 80 - 40;
    const size = 20 + (hash + i * 13) % 40;
    
    switch (elemType) {
      case 0:
        path += circle(cx + offsetX, cy + offsetY, size) + " ";
        break;
      case 1:
        path += rect(cx + offsetX - size/2, cy + offsetY - size/2, size, size) + " ";
        break;
      case 2:
        path += triangle(cx + offsetX, cy + offsetY - size, cx + offsetX - size, cy + offsetY + size/2, cx + offsetX + size, cy + offsetY + size/2) + " ";
        break;
      case 3:
        path += line(cx + offsetX - size, cy + offsetY, cx + offsetX + size, cy + offsetY) + " ";
        break;
      case 4:
        const x1 = cx + offsetX - size;
        const y1 = cy + offsetY;
        const x2 = cx + offsetX + size;
        const y2 = cy + offsetY;
        path += `M ${x1} ${y1} Q ${cx + offsetX} ${cy + offsetY - size} ${x2} ${y2} `;
        break;
    }
  }
  
  return path.trim();
}

const categories = ["Simple", "Complex", "Abstract", "Stylized", "Geometric"];

for (const word of commonWords) {
  drawings.push({
    answer: word,
    category: "Words",
    pathData: generateSimpleShape(word),
  });
  
  drawings.push({
    answer: word,
    category: "Words",
    pathData: generateComplexShape(word),
  });
  
  for (let v = 0; v < 3; v++) {
    drawings.push({
      answer: word,
      category: categories[v % categories.length],
      pathData: generateAbstractShape(word, v),
    });
  }
}

const moreVariations: GeneratedDrawing[] = [];

for (let i = 0; i < 500; i++) {
  const numCircles = 2 + (i % 5);
  let path = "";
  for (let j = 0; j < numCircles; j++) {
    const cx = 60 + Math.random() * 180;
    const cy = 60 + Math.random() * 180;
    const r = 15 + Math.random() * 35;
    path += circle(cx, cy, r) + " ";
  }
  moreVariations.push({
    answer: "circles",
    category: "Patterns",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 500; i++) {
  const numRects = 2 + (i % 4);
  let path = "";
  for (let j = 0; j < numRects; j++) {
    const x = 50 + Math.random() * 150;
    const y = 50 + Math.random() * 150;
    const w = 20 + Math.random() * 60;
    const h = 20 + Math.random() * 60;
    path += rect(x, y, w, h) + " ";
  }
  moreVariations.push({
    answer: "squares",
    category: "Patterns",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 300; i++) {
  const numLines = 3 + (i % 6);
  let path = "";
  for (let j = 0; j < numLines; j++) {
    const x1 = 50 + Math.random() * 200;
    const y1 = 50 + Math.random() * 200;
    const x2 = 50 + Math.random() * 200;
    const y2 = 50 + Math.random() * 200;
    path += line(x1, y1, x2, y2) + " ";
  }
  moreVariations.push({
    answer: "lines",
    category: "Abstract",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 300; i++) {
  const numTriangles = 1 + (i % 3);
  let path = "";
  for (let j = 0; j < numTriangles; j++) {
    const cx = 100 + Math.random() * 100;
    const cy = 100 + Math.random() * 100;
    const size = 30 + Math.random() * 50;
    path += triangle(cx, cy - size, cx - size, cy + size/2, cx + size, cy + size/2) + " ";
  }
  moreVariations.push({
    answer: "triangles",
    category: "Patterns",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 200; i++) {
  const amplitude = 20 + Math.random() * 40;
  const frequency = 1 + Math.random() * 4;
  let path = `M 50 150`;
  for (let x = 50; x <= 250; x += 5) {
    const y = 150 + amplitude * Math.sin((x - 50) / 200 * Math.PI * frequency * 2);
    path += ` L ${x} ${y}`;
  }
  moreVariations.push({
    answer: "wave",
    category: "Patterns",
    pathData: path,
  });
}

for (let i = 0; i < 200; i++) {
  let path = `M 150 150`;
  const turns = 2 + Math.random() * 4;
  for (let t = 0; t <= turns * Math.PI * 2; t += 0.15) {
    const r = 5 + t * (3 + Math.random() * 3);
    const x = 150 + r * Math.cos(t);
    const y = 150 + r * Math.sin(t);
    path += ` L ${x} ${y}`;
  }
  moreVariations.push({
    answer: "spiral",
    category: "Patterns",
    pathData: path,
  });
}

for (let i = 0; i < 150; i++) {
  const points = 5 + (i % 8);
  let path = "";
  for (let j = 0; j < points * 2; j++) {
    const angle = (Math.PI / points) * j - Math.PI / 2;
    const r = j % 2 === 0 ? 60 + Math.random() * 30 : 25 + Math.random() * 15;
    const x = 150 + r * Math.cos(angle);
    const y = 150 + r * Math.sin(angle);
    path += j === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  path += " Z";
  moreVariations.push({
    answer: "star",
    category: "Shapes",
    pathData: path,
  });
}

for (let i = 0; i < 150; i++) {
  const numRings = 2 + (i % 5);
  let path = "";
  for (let j = 0; j < numRings; j++) {
    const r = 15 + j * (15 + Math.random() * 10);
    path += circle(150, 150, r) + " ";
  }
  moreVariations.push({
    answer: "rings",
    category: "Patterns",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 150; i++) {
  const gridSize = 2 + (i % 4);
  const cellSize = 180 / gridSize;
  let path = "";
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      if (Math.random() > 0.3) {
        path += rect(60 + col * cellSize + 3, 60 + row * cellSize + 3, cellSize - 6, cellSize - 6) + " ";
      }
    }
  }
  moreVariations.push({
    answer: "grid",
    category: "Patterns",
    pathData: path.trim() || rect(100, 100, 100, 100),
  });
}

for (let i = 0; i < 100; i++) {
  let path = `M 60 ${150 + Math.random() * 40 - 20}`;
  for (let x = 80; x <= 240; x += 20) {
    const y = 150 + (Math.random() - 0.5) * 100;
    path += ` L ${x} ${y}`;
  }
  moreVariations.push({
    answer: "zigzag",
    category: "Patterns",
    pathData: path,
  });
}

for (let i = 0; i < 100; i++) {
  const cx = 150;
  const cy = 150;
  const numRays = 6 + (i % 10);
  let path = circle(cx, cy, 20 + Math.random() * 15);
  for (let j = 0; j < numRays; j++) {
    const angle = (Math.PI * 2 / numRays) * j;
    const innerR = 30 + Math.random() * 10;
    const outerR = 60 + Math.random() * 30;
    const x1 = cx + innerR * Math.cos(angle);
    const y1 = cy + innerR * Math.sin(angle);
    const x2 = cx + outerR * Math.cos(angle);
    const y2 = cy + outerR * Math.sin(angle);
    path += " " + line(x1, y1, x2, y2);
  }
  moreVariations.push({
    answer: "sun",
    category: "Nature",
    pathData: path,
  });
}

for (let i = 0; i < 100; i++) {
  const numPetals = 4 + (i % 6);
  let path = circle(150, 150, 15 + Math.random() * 10);
  for (let j = 0; j < numPetals; j++) {
    const angle = (Math.PI * 2 / numPetals) * j;
    const dist = 35 + Math.random() * 15;
    const px = 150 + dist * Math.cos(angle);
    const py = 150 + dist * Math.sin(angle);
    path += " " + circle(px, py, 18 + Math.random() * 10);
  }
  path += " " + rect(145, 175, 10, 60 + Math.random() * 30);
  moreVariations.push({
    answer: "flower",
    category: "Nature",
    pathData: path,
  });
}

for (let i = 0; i < 100; i++) {
  const numClouds = 2 + (i % 3);
  let path = "";
  for (let c = 0; c < numClouds; c++) {
    const cx = 80 + c * 60 + Math.random() * 20;
    const cy = 130 + Math.random() * 40;
    path += circle(cx, cy, 25 + Math.random() * 15) + " ";
    path += circle(cx + 25, cy - 15, 20 + Math.random() * 10) + " ";
    path += circle(cx + 50, cy, 25 + Math.random() * 15) + " ";
  }
  moreVariations.push({
    answer: "cloud",
    category: "Nature",
    pathData: path.trim(),
  });
}

for (let i = 0; i < 100; i++) {
  const trunkWidth = 20 + Math.random() * 15;
  const trunkHeight = 50 + Math.random() * 40;
  let path = rect(150 - trunkWidth/2, 180, trunkWidth, trunkHeight);
  const crownSize = 50 + Math.random() * 30;
  path += " " + triangle(150, 80 + Math.random() * 30, 150 - crownSize, 180, 150 + crownSize, 180);
  moreVariations.push({
    answer: "tree",
    category: "Nature",
    pathData: path,
  });
}

const allDrawings = [...drawings, ...moreVariations];

async function main() {
  console.log(`Inserting ${allDrawings.length} bulk procedural drawings...`);
  
  let inserted = 0;
  const batchSize = 50;
  
  for (let i = 0; i < allDrawings.length; i += batchSize) {
    const batch = allDrawings.slice(i, i + batchSize);
    
    for (const drawing of batch) {
      try {
        await db.insert(userDrawings).values({
          answer: drawing.answer,
          category: drawing.category,
          pathData: drawing.pathData,
          authorName: "Bulk Generator",
          status: "approved",
        });
        inserted++;
      } catch (error) {
        // Skip duplicates or errors silently
      }
    }
    
    if (inserted % 500 === 0 || i + batchSize >= allDrawings.length) {
      console.log(`Progress: ${inserted}/${allDrawings.length} drawings inserted...`);
    }
  }
  
  console.log(`Successfully inserted ${inserted} bulk procedural drawings!`);
  process.exit(0);
}

main().catch(console.error);
