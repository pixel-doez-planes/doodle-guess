import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Drawing, GameState, GuessResult } from "@shared/schema";
import { DrawingCanvas } from "@/components/drawing-canvas";
import { GuessInput } from "@/components/guess-input";
import { GameHeader } from "@/components/game-header";
import { GameResults } from "@/components/game-results";
import { FeedbackOverlay } from "@/components/feedback-overlay";
import { StartScreen } from "@/components/start-screen";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";

export default function Game() {
  const [gameState, setGameState] = useState<GameState>({
    currentRound: 0,
    totalRounds: 10,
    score: 0,
    currentDrawingId: null,
    guessedDrawings: [],
    gameStatus: "idle",
  });
  
  const [feedbackState, setFeedbackState] = useState<{
    show: boolean;
    correct: boolean;
    answer: string;
    pointsEarned: number;
  }>({ show: false, correct: false, answer: "", pointsEarned: 0 });

  const { data: currentDrawing, isLoading: drawingLoading, isError: drawingError, refetch: refetchDrawing } = useQuery<Drawing>({
    queryKey: ["/api/drawings", gameState.currentDrawingId],
    enabled: gameState.currentDrawingId !== null && gameState.gameStatus === "playing",
  });

  const startGameMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/game/start");
      return response.json() as Promise<{ drawingId: number; totalRounds: number }>;
    },
    onSuccess: (data) => {
      setGameState({
        currentRound: 1,
        totalRounds: data.totalRounds,
        score: 0,
        currentDrawingId: data.drawingId,
        guessedDrawings: [],
        gameStatus: "playing",
      });
    },
  });

  const submitGuessMutation = useMutation({
    mutationFn: async (guess: string) => {
      const response = await apiRequest("POST", "/api/game/guess", {
        drawingId: gameState.currentDrawingId,
        guess,
      });
      return response.json() as Promise<GuessResult & { 
        nextDrawingId: number | null;
        currentRound: number;
        totalRounds: number;
        score: number;
      }>;
    },
    onSuccess: (data) => {
      setFeedbackState({
        show: true,
        correct: data.correct,
        answer: data.answer,
        pointsEarned: data.pointsEarned,
      });

      setGameState((prev) => ({
        ...prev,
        score: data.score,
        currentRound: data.currentRound,
        totalRounds: data.totalRounds,
        currentDrawingId: data.nextDrawingId,
        guessedDrawings: prev.currentDrawingId 
          ? [...prev.guessedDrawings, prev.currentDrawingId]
          : prev.guessedDrawings,
      }));
    },
  });

  const handleNextRound = useCallback(() => {
    setFeedbackState({ show: false, correct: false, answer: "", pointsEarned: 0 });
    
    if (gameState.currentRound >= gameState.totalRounds || !gameState.currentDrawingId) {
      setGameState((prev) => ({ ...prev, gameStatus: "finished" }));
    } else {
      queryClient.invalidateQueries({ queryKey: ["/api/drawings"] });
    }
  }, [gameState.currentRound, gameState.totalRounds, gameState.currentDrawingId]);

  const handleStartGame = () => {
    startGameMutation.mutate();
  };

  const handlePlayAgain = () => {
    setGameState({
      currentRound: 0,
      totalRounds: 10,
      score: 0,
      currentDrawingId: null,
      guessedDrawings: [],
      gameStatus: "idle",
    });
    setFeedbackState({ show: false, correct: false, answer: "", pointsEarned: 0 });
  };

  const handleGuessSubmit = (guess: string) => {
    submitGuessMutation.mutate(guess);
  };

  if (gameState.gameStatus === "idle") {
    return (
      <StartScreen 
        onStart={handleStartGame} 
        isLoading={startGameMutation.isPending} 
      />
    );
  }

  if (gameState.gameStatus === "finished") {
    return (
      <GameResults
        score={gameState.score}
        totalRounds={gameState.totalRounds}
        onPlayAgain={handlePlayAgain}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <GameHeader
        currentRound={gameState.currentRound}
        totalRounds={gameState.totalRounds}
        score={gameState.score}
      />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 gap-6">
        <AnimatePresence mode="wait">
          {drawingLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center"
              data-testid="loading-drawing"
            >
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </motion.div>
          ) : drawingError ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-sm"
            >
              <Card>
                <CardContent className="p-6 text-center space-y-4">
                  <AlertCircle className="w-12 h-12 text-destructive mx-auto" />
                  <div>
                    <h3 className="font-semibold text-lg">Failed to load drawing</h3>
                    <p className="text-sm text-muted-foreground">Please try again</p>
                  </div>
                  <Button onClick={() => refetchDrawing()} data-testid="button-retry-drawing">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retry
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : currentDrawing ? (
            <motion.div
              key={currentDrawing.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-lg"
              data-testid={`drawing-container-${currentDrawing.id}`}
            >
              <DrawingCanvas 
                pathData={currentDrawing.pathData}
                category={currentDrawing.category}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <GuessInput
          onSubmit={handleGuessSubmit}
          isSubmitting={submitGuessMutation.isPending}
          disabled={feedbackState.show}
        />
      </main>

      <FeedbackOverlay
        show={feedbackState.show}
        correct={feedbackState.correct}
        answer={feedbackState.answer}
        pointsEarned={feedbackState.pointsEarned}
        onNext={handleNextRound}
        isLastRound={gameState.currentRound >= gameState.totalRounds}
      />
    </div>
  );
}
