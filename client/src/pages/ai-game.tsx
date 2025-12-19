import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { Pencil, Eraser, Trash2, ArrowLeft, Minus, Plus, Wand2, RefreshCw, Trophy, X, Check, Loader2, Sparkles } from "lucide-react";

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
}

const WORDS = [
  "cat", "dog", "house", "tree", "sun", "moon", "car", "book", "phone",
  "apple", "banana", "chair", "table", "clock", "heart", "star", "cloud",
  "fish", "bird", "key", "door", "window", "hat", "shoe", "ball",
  "guitar", "pizza", "cake", "flower", "butterfly", "elephant", "tiger",
  "lion", "bear", "zebra", "giraffe", "monkey", "penguin", "whale",
  "shark", "dolphin", "octopus", "snake", "lizard", "frog", "turtle",
  "crocodile", "alligator", "hippo", "rhino", "kangaroo", "koala",
  "panda", "monkey", "gorilla", "chicken", "cow", "pig", "sheep",
  "horse", "donkey", "camel", "deer", "rabbit", "squirrel", "mouse", "bus", "clif", "bike", "train", "airplane", "boat", "rocket", "spaceship", "ufo", "alien", "robot", "monster", "ghost", "vampire", "zombie", "wizard", "witch", "knight", "princess", "prince", "king", "queen", "castle", "dragon", "unicorn", "mermaid", "fairy", "angel", "devil", "santa", "elf", "reindeer", "snowman", "snowflake", "snowball", "snowboard", "ski", "snowmobile", "snowplow", "snowblower", "snowman", "soccer", "basketball", "football", "baseball", "tennis", "golf", "swimming", "running", "jumping", "dancing", "singing", "painting", "drawing", "writing", "reading", "listening", "watching", "sleeping", "eating", "drinking", "cooking", "baking", "cleaning", "dusting", "vacuuming", "videogames", "boardgames", "puzzles", "crosswords", "sudoku", "chess", "checkers", "supermarket"
];

function getRandomWord(): string {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}

export default function AIGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
  const [brushColor, setBrushColor] = useState("#1a1a2e");
  const [brushSize, setBrushSize] = useState(4);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  
  const [targetWord, setTargetWord] = useState(() => getRandomWord());
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [aiGuess, setAiGuess] = useState<{ guess: string; confidence: string; correct: boolean; blocked?: boolean } | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [results, setResults] = useState<{ word: string; aiGuess: string; correct: boolean }[]>([]);

  const { data: aiStatus } = useQuery<{ configured: boolean }>({
    queryKey: ["/api/ai/status"],
  });

  const guessMutation = useMutation({
    mutationFn: async (imageData: string) => {
      const res = await apiRequest("POST", "/api/ai/guess-drawing", {
        imageData,
        targetWord,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setAiGuess(data);
      if (!data.blocked) {
        setResults(prev => [...prev, { word: targetWord, aiGuess: data.guess, correct: data.correct }]);
        if (data.correct) {
          setScore(s => s + 100);
        }
      }
    },
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    strokes.forEach((stroke) => {
      if (stroke.points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      stroke.points.forEach((point) => {
        ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    });

    if (currentStroke.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = tool === "eraser" ? "#ffffff" : brushColor;
      ctx.lineWidth = tool === "eraser" ? brushSize * 3 : brushSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.moveTo(currentStroke[0].x, currentStroke[0].y);
      currentStroke.forEach((point) => {
        ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    }
  }, [strokes, currentStroke, brushColor, brushSize, tool]);

  const getCanvasPoint = (e: React.MouseEvent | React.TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    if ("touches" in e) {
      const touch = e.touches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    }
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (aiGuess) return;
    e.preventDefault();
    setIsDrawing(true);
    const point = getCanvasPoint(e);
    setCurrentStroke([point]);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || aiGuess) return;
    e.preventDefault();
    const point = getCanvasPoint(e);
    setCurrentStroke((prev) => [...prev, point]);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentStroke.length > 1) {
      setStrokes((prev) => [
        ...prev,
        {
          points: currentStroke,
          color: tool === "eraser" ? "#ffffff" : brushColor,
          width: tool === "eraser" ? brushSize * 3 : brushSize,
        },
      ]);
    }
    setCurrentStroke([]);
  };

  const clearCanvas = () => {
    setStrokes([]);
    setCurrentStroke([]);
  };

  const handleSubmitDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas || strokes.length === 0) return;
    
    const imageData = canvas.toDataURL("image/png");
    guessMutation.mutate(imageData);
  };

  const handleNextRound = () => {
    if (round >= 10) {
      setGameOver(true);
      return;
    }
    
    setRound(r => r + 1);
    setTargetWord(getRandomWord());
    setAiGuess(null);
    clearCanvas();
  };

  const handlePlayAgain = () => {
    setRound(1);
    setScore(0);
    setTargetWord(getRandomWord());
    setAiGuess(null);
    setGameOver(false);
    setResults([]);
    clearCanvas();
  };

  const colors = [
    "#1a1a2e", "#e94560", "#0f3460", "#16c79a", 
    "#f9a826", "#8b5cf6", "#ec4899", "#06b6d4"
  ];

  if (!aiStatus?.configured) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900 p-4 flex items-center justify-center">
        <Card className="max-w-md overflow-visible">
          <CardContent className="p-6 text-center">
            <Wand2 className="w-12 h-12 mx-auto mb-4 text-purple-500" />
            <h2 className="text-xl font-bold mb-2">AI Not Configured</h2>
            <p className="text-muted-foreground mb-4">
              The GEMINI_API_KEY needs to be set up to use this feature. 
              Get a free API key from ai.google.dev and add it to your environment.
            </p>
            <Link href="/">
              <Button data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Game
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md"
        >
          <Card className="overflow-visible">
            <CardContent className="p-6 text-center">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
              <h2 className="text-2xl font-bold mb-2">Game Over!</h2>
              <p className="text-3xl font-bold text-purple-600 mb-4">{score} points</p>
              <p className="text-muted-foreground mb-6">
                The AI correctly guessed {results.filter(r => r.correct).length} out of 10 drawings
              </p>
              
              <div className="space-y-2 mb-6 max-h-48 overflow-y-auto">
                {results.map((r, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 text-sm p-2 rounded-md bg-muted/50">
                    <span className="font-medium">{r.word}</span>
                    <span className="text-muted-foreground">{r.aiGuess}</span>
                    {r.correct ? (
                      <Check className="w-4 h-4 text-green-500 shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-red-500 shrink-0" />
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <Button onClick={handlePlayAgain} data-testid="button-play-again">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
                <Link href="/">
                  <Button variant="outline" className="w-full" data-testid="button-back-home">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Menu
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back-home">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                AI Guesses Your Drawing
              </h1>
              <p className="text-sm text-muted-foreground">Round {round}/10</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-lg px-3 py-1" data-testid="text-score">
            {score} pts
          </Badge>
        </div>

        <div className="grid md:grid-cols-[1fr_280px] gap-4">
          <Card className="overflow-visible">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-center gap-2">
                <span className="text-muted-foreground">Draw:</span>
                <span className="text-2xl font-bold text-purple-600 uppercase" data-testid="text-target-word">
                  {targetWord}
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Button
                  variant={tool === "pen" ? "default" : "outline"}
                  size="icon"
                  onClick={() => setTool("pen")}
                  disabled={!!aiGuess}
                  data-testid="button-tool-pen"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  variant={tool === "eraser" ? "default" : "outline"}
                  size="icon"
                  onClick={() => setTool("eraser")}
                  disabled={!!aiGuess}
                  data-testid="button-tool-eraser"
                >
                  <Eraser className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={clearCanvas}
                  disabled={!!aiGuess}
                  data-testid="button-clear-canvas"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>

                <div className="flex items-center gap-1 ml-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setBrushSize(Math.max(2, brushSize - 2))}
                    disabled={!!aiGuess}
                    data-testid="button-brush-smaller"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center text-sm">{brushSize}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setBrushSize(Math.min(20, brushSize + 2))}
                    disabled={!!aiGuess}
                    data-testid="button-brush-larger"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="flex gap-1 ml-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      className={`w-7 h-7 rounded-md border-2 transition-transform ${
                        brushColor === color ? "border-foreground scale-110" : "border-transparent"
                      } ${aiGuess ? "opacity-50 cursor-not-allowed" : ""}`}
                      style={{ backgroundColor: color }}
                      onClick={() => !aiGuess && setBrushColor(color)}
                      disabled={!!aiGuess}
                      data-testid={`button-color-${color.slice(1)}`}
                    />
                  ))}
                </div>
              </div>

              <div className="relative rounded-md overflow-hidden border bg-white">
                <canvas
                  ref={canvasRef}
                  width={400}
                  height={400}
                  className={`w-full aspect-square touch-none ${aiGuess ? "cursor-not-allowed" : "cursor-crosshair"}`}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  data-testid="canvas-drawing"
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <AnimatePresence mode="wait">
              {aiGuess ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {aiGuess.blocked ? (
                    <Card className="overflow-visible border-orange-500 bg-orange-50 dark:bg-orange-900/20">
                      <CardContent className="p-4 text-center">
                        <X className="w-12 h-12 mx-auto mb-2 text-orange-500" />
                        <h3 className="font-bold text-lg mb-1">Content Blocked</h3>
                        <p className="text-muted-foreground mb-2">
                          Please keep drawings family-friendly.
                        </p>
                        <p className="text-sm text-muted-foreground mb-4">
                          This round will not count. Try drawing something appropriate.
                        </p>
                        <Button 
                          className="w-full" 
                          onClick={() => {
                            setAiGuess(null);
                            clearCanvas();
                          }}
                          data-testid="button-try-again"
                        >
                          Try Again
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className={`overflow-visible ${aiGuess.correct ? "border-green-500 bg-green-50 dark:bg-green-900/20" : "border-red-500 bg-red-50 dark:bg-red-900/20"}`}>
                      <CardContent className="p-4 text-center">
                        {aiGuess.correct ? (
                          <Check className="w-12 h-12 mx-auto mb-2 text-green-500" />
                        ) : (
                          <X className="w-12 h-12 mx-auto mb-2 text-red-500" />
                        )}
                        <h3 className="font-bold text-lg mb-1">
                          {aiGuess.correct ? "AI Got It!" : "AI Missed!"}
                        </h3>
                        <p className="text-muted-foreground mb-2">
                          AI guessed: <span className="font-semibold">{aiGuess.guess}</span>
                        </p>
                        {!aiGuess.correct && (
                          <p className="text-sm text-muted-foreground">
                            You were drawing: <span className="font-semibold">{targetWord}</span>
                          </p>
                        )}
                        <Badge variant="outline" className="mt-2">
                          Confidence: {aiGuess.confidence}
                        </Badge>
                        
                        <Button 
                          className="w-full mt-4" 
                          onClick={handleNextRound}
                          data-testid="button-next-round"
                        >
                          {round >= 10 ? "See Results" : "Next Round"}
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="submit"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="overflow-visible">
                    <CardContent className="p-4">
                      <Button
                        className="w-full"
                        size="lg"
                        onClick={handleSubmitDrawing}
                        disabled={strokes.length === 0 || guessMutation.isPending}
                        data-testid="button-submit-drawing"
                      >
                        {guessMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            AI is thinking...
                          </>
                        ) : (
                          <>
                            <Wand2 className="w-4 h-4 mr-2" />
                            Let AI Guess!
                          </>
                        )}
                      </Button>
                      
                      {strokes.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center mt-2">
                          Draw something first!
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            <Card className="overflow-visible bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
              <CardContent className="p-4">
                <h4 className="font-semibold mb-2 text-sm">How to Play</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>1. Draw the word shown above</li>
                  <li>2. Click "Let AI Guess!" when done</li>
                  <li>3. Score 100 pts if AI guesses correctly</li>
                  <li>4. Complete 10 rounds</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
