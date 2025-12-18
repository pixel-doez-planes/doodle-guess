import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest } from "@/lib/queryClient";
import type { Drawing, RoundState } from "@shared/schema";
import { DrawingCanvas } from "@/components/drawing-canvas";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Loader2, Bot, User, Trophy, SkipForward, Home } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface AIGameState {
  currentRound: number;
  totalRounds: number;
  playerScore: number;
  aiScore: number;
  currentDrawingId: number | null;
  aiGuessTime: number;
  gameStatus: "idle" | "playing" | "finished";
  skipsRemaining: number;
}

export default function AIGame() {
  const { toast } = useToast();
  const [gameState, setGameState] = useState<AIGameState>({
    currentRound: 0,
    totalRounds: 10,
    playerScore: 0,
    aiScore: 0,
    currentDrawingId: null,
    aiGuessTime: 0,
    gameStatus: "idle",
    skipsRemaining: 3,
  });
  const [guess, setGuess] = useState("");
  const [answerHint, setAnswerHint] = useState("");
  const [aiTimeRemaining, setAiTimeRemaining] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [message, setMessage] = useState("");
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const { data: currentDrawing, isLoading: drawingLoading, refetch: refetchDrawing } = useQuery<Drawing & { answerLength: number; answerHint: string }>({
    queryKey: ["/api/drawings", gameState.currentDrawingId],
    enabled: gameState.currentDrawingId !== null && gameState.gameStatus === "playing",
  });

  // Update answer hint when drawing loads
  useEffect(() => {
    if (currentDrawing?.answerHint) {
      setAnswerHint(currentDrawing.answerHint);
    }
  }, [currentDrawing?.answerHint]);

  // Timer for AI countdown
  useEffect(() => {
    if (gameState.gameStatus !== "playing" || !gameState.aiGuessTime) return;
    
    const updateTimer = () => {
      const now = Date.now();
      const remaining = Math.max(0, gameState.aiGuessTime - now);
      setAiTimeRemaining(Math.ceil(remaining / 1000));
      
      if (remaining <= 0) {
        // AI has guessed, poll for state update
        pollGameState();
      }
    };
    
    updateTimer();
    timerRef.current = setInterval(updateTimer, 100);
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState.aiGuessTime, gameState.gameStatus]);

  // Poll for game state updates
  const pollGameState = async () => {
    try {
      const res = await fetch("/api/game/ai/state", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data.aiHasGuessed && data.playerWonRound === false) {
          setMessage("AI guessed correctly!");
          toast({ title: "AI wins this round!", variant: "destructive" });
        }
        setGameState(prev => ({
          ...prev,
          playerScore: data.playerScore,
          aiScore: data.aiScore,
          currentRound: data.currentRound,
          gameStatus: data.gameOver ? "finished" : prev.gameStatus,
        }));
      }
    } catch (e) {
      console.error("Failed to poll state:", e);
    }
  };

  const startGameMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/game/ai/start");
      return response.json();
    },
    onSuccess: (data) => {
      setGameState({
        currentRound: 1,
        totalRounds: data.totalRounds,
        playerScore: 0,
        aiScore: 0,
        currentDrawingId: data.drawingId,
        aiGuessTime: data.aiGuessTime,
        gameStatus: "playing",
        skipsRemaining: 3,
      });
      setAnswerHint("_".repeat(data.roundState.answerLength));
      setGuess("");
      setMessage("");
    },
  });

  const guessMutation = useMutation({
    mutationFn: async (guessText: string) => {
      const response = await apiRequest("POST", "/api/game/ai/guess", {
        drawingId: gameState.currentDrawingId,
        guess: guessText,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.correct) {
        setMessage(data.message);
        toast({ 
          title: data.message, 
          description: `+${data.pointsEarned} points`,
        });
        
        if (data.gameOver) {
          setGameState(prev => ({
            ...prev,
            playerScore: data.playerScore,
            aiScore: data.aiScore,
            gameStatus: "finished",
          }));
        } else {
          setGameState(prev => ({
            ...prev,
            currentRound: data.currentRound,
            playerScore: data.playerScore,
            aiScore: data.aiScore,
            currentDrawingId: data.nextDrawingId,
            aiGuessTime: data.nextAiGuessTime,
          }));
          setGuess("");
        }
      } else {
        setMessage("Try again!");
      }
    },
  });

  const skipMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/game/ai/skip");
      return response.json();
    },
    onSuccess: (data) => {
      toast({ 
        title: "Skipped!", 
        description: `The answer was: ${data.answer}`,
        variant: "destructive",
      });
      
      if (data.gameOver) {
        setGameState(prev => ({
          ...prev,
          playerScore: data.playerScore,
          aiScore: data.aiScore,
          gameStatus: "finished",
          skipsRemaining: data.skipsRemaining,
        }));
      } else {
        setGameState(prev => ({
          ...prev,
          currentRound: data.currentRound,
          playerScore: data.playerScore,
          aiScore: data.aiScore,
          currentDrawingId: data.nextDrawingId,
          aiGuessTime: data.nextAiGuessTime,
          skipsRemaining: data.skipsRemaining,
        }));
        setGuess("");
      }
    },
  });

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.trim()) {
      guessMutation.mutate(guess.trim());
    }
  };

  // Idle state - show start button
  if (gameState.gameStatus === "idle") {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4" data-testid="ai-game-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Bot className="w-12 h-12 text-primary" />
            <h1 className="text-4xl font-bold">Play Against AI</h1>
          </div>
          <p className="text-muted-foreground mb-6 max-w-md">
            Race against the AI to guess each drawing first! The AI will guess based on difficulty - can you beat it?
          </p>
          <Button
            size="lg"
            onClick={() => startGameMutation.mutate()}
            disabled={startGameMutation.isPending}
            data-testid="button-start-ai-game"
          >
            {startGameMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Starting...
              </>
            ) : (
              "Start Game"
            )}
          </Button>
          <div className="mt-4">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back-home">
                <Home className="w-4 h-4 mr-2" />
                Back to Menu
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Game finished
  if (gameState.gameStatus === "finished") {
    const playerWon = gameState.playerScore > gameState.aiScore;
    const tie = gameState.playerScore === gameState.aiScore;
    
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4" data-testid="ai-game-results">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Trophy className={`w-16 h-16 mx-auto mb-4 ${playerWon ? "text-yellow-500" : "text-muted-foreground"}`} />
          <h1 className="text-4xl font-bold mb-2">
            {tie ? "It's a Tie!" : playerWon ? "You Win!" : "AI Wins!"}
          </h1>
          <div className="flex justify-center gap-8 my-6">
            <div className="text-center">
              <User className="w-8 h-8 mx-auto mb-2 text-primary" />
              <div className="text-3xl font-bold">{gameState.playerScore}</div>
              <div className="text-sm text-muted-foreground">Your Score</div>
            </div>
            <div className="text-center">
              <Bot className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
              <div className="text-3xl font-bold">{gameState.aiScore}</div>
              <div className="text-sm text-muted-foreground">AI Score</div>
            </div>
          </div>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => startGameMutation.mutate()} data-testid="button-play-again">
              Play Again
            </Button>
            <Link href="/">
              <Button variant="outline" data-testid="button-back-home">
                <Home className="w-4 h-4 mr-2" />
                Back to Menu
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Playing state
  return (
    <div className="min-h-screen bg-background p-4" data-testid="ai-game-playing">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <span className="font-bold" data-testid="text-player-score">{gameState.playerScore}</span>
            </div>
            <div className="text-muted-foreground">vs</div>
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <span className="font-bold" data-testid="text-ai-score">{gameState.aiScore}</span>
            </div>
          </div>
          <Badge variant="secondary" data-testid="text-round">
            Round {gameState.currentRound}/{gameState.totalRounds}
          </Badge>
        </div>

        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">AI guessing in...</span>
              <span className={`font-bold ${aiTimeRemaining <= 5 ? "text-destructive" : ""}`}>
                {aiTimeRemaining}s
              </span>
            </div>
            <Progress value={(aiTimeRemaining / 30) * 100} className="h-2" />
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardContent className="p-0">
            {drawingLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : currentDrawing ? (
              <DrawingCanvas pathData={currentDrawing.pathData} category={currentDrawing.category} />
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No drawing loaded
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center mb-4">
          <span className="font-mono text-2xl tracking-widest" data-testid="text-answer-hint">
            {answerHint}
          </span>
        </div>

        {message && (
          <div className="text-center mb-4 text-sm text-muted-foreground">
            {message}
          </div>
        )}

        <form onSubmit={handleGuess} className="flex gap-2 mb-4">
          <Input
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Type your guess..."
            disabled={guessMutation.isPending}
            className="flex-1"
            data-testid="input-guess"
          />
          <Button 
            type="submit" 
            disabled={guessMutation.isPending || !guess.trim()}
            data-testid="button-submit-guess"
          >
            {guessMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Guess"}
          </Button>
        </form>

        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => skipMutation.mutate()}
            disabled={skipMutation.isPending || gameState.skipsRemaining <= 0}
            data-testid="button-skip"
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip ({gameState.skipsRemaining} left)
          </Button>
        </div>
      </div>
    </div>
  );
}
