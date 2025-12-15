import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Pencil, Eraser, Trash2, Send, ArrowLeft, Minus, Plus } from "lucide-react";
import { Link } from "wouter";

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
}

export default function Draw() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Point[]>([]);
  const [brushColor, setBrushColor] = useState("#1a1a2e");
  const [brushSize, setBrushSize] = useState(4);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [category, setCategory] = useState("");
  const [answer, setAnswer] = useState("");
  const [authorName, setAuthorName] = useState("");
  const { toast } = useToast();

  const { data: categories } = useQuery<string[]>({
    queryKey: ["/api/categories"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { answer: string; category: string; pathData: string; authorName?: string }) => {
      const res = await apiRequest("POST", "/api/drawings/submit", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Drawing submitted!",
        description: "Your drawing has been added to the game.",
      });
      clearCanvas();
      setAnswer("");
      setCategory("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit drawing. Please try again.",
        variant: "destructive",
      });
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
    e.preventDefault();
    setIsDrawing(true);
    const point = getCanvasPoint(e);
    setCurrentStroke([point]);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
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

  const strokesToSvgPath = (): string => {
    return strokes
      .filter((stroke) => stroke.color !== "#ffffff")
      .map((stroke) => {
        if (stroke.points.length < 2) return "";
        const pathParts = [`M${stroke.points[0].x.toFixed(0)} ${stroke.points[0].y.toFixed(0)}`];
        for (let i = 1; i < stroke.points.length; i++) {
          pathParts.push(`L${stroke.points[i].x.toFixed(0)} ${stroke.points[i].y.toFixed(0)}`);
        }
        return pathParts.join(" ");
      })
      .filter(Boolean)
      .join(" ");
  };

  const handleSubmit = () => {
    if (!category) {
      toast({ title: "Please select a category", variant: "destructive" });
      return;
    }
    if (!answer.trim()) {
      toast({ title: "Please enter the answer word", variant: "destructive" });
      return;
    }
    if (strokes.length === 0) {
      toast({ title: "Please draw something first", variant: "destructive" });
      return;
    }

    const pathData = strokesToSvgPath();
    if (!pathData) {
      toast({ title: "Please draw something first", variant: "destructive" });
      return;
    }

    submitMutation.mutate({
      answer: answer.toLowerCase().trim(),
      category,
      pathData,
      authorName: authorName.trim() || undefined,
    });
  };

  const colors = [
    "#1a1a2e", "#e94560", "#0f3460", "#16c79a", 
    "#f9a826", "#8b5cf6", "#ec4899", "#06b6d4"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back-home">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Create a Drawing</h1>
        </div>

        <div className="grid md:grid-cols-[1fr_300px] gap-6">
          <Card className="overflow-visible">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Button
                  variant={tool === "pen" ? "default" : "outline"}
                  size="icon"
                  onClick={() => setTool("pen")}
                  data-testid="button-tool-pen"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  variant={tool === "eraser" ? "default" : "outline"}
                  size="icon"
                  onClick={() => setTool("eraser")}
                  data-testid="button-tool-eraser"
                >
                  <Eraser className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={clearCanvas}
                  data-testid="button-clear-canvas"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>

                <div className="flex items-center gap-1 ml-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setBrushSize(Math.max(2, brushSize - 2))}
                    data-testid="button-brush-smaller"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="w-8 text-center text-sm">{brushSize}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setBrushSize(Math.min(20, brushSize + 2))}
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
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setBrushColor(color)}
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
                  className="w-full aspect-square cursor-crosshair touch-none"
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
            <Card className="overflow-visible">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Drawing Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="category" data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="answer">Answer Word</Label>
                  <Input
                    id="answer"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="What is this drawing?"
                    data-testid="input-answer"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="author">Your Name (optional)</Label>
                  <Input
                    id="author"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Anonymous"
                    data-testid="input-author"
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={handleSubmit}
                  disabled={submitMutation.isPending}
                  data-testid="button-submit-drawing"
                >
                  {submitMutation.isPending ? (
                    "Submitting..."
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Drawing
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="overflow-visible bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">
                  Draw something for others to guess! Your drawing will be added to the game 
                  and other players will try to figure out what it is.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
