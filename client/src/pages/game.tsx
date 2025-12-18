import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Drawing, GameState, GuessResult, RoundState } from "@shared/schema";
import { ROUND_DURATION_MS } from "@shared/schema";
import { DrawingCanvas } from "@/components/drawing-canvas";
import { GuessInput } from "@/components/guess-input";
import { GameHeader } from "@/components/game-header";
import { GameResults } from "@/components/game-results";
import { FeedbackOverlay } from "@/components/feedback-overlay";
import { StartScreen } from "@/components/start-screen";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, RefreshCw, Lightbulb, SkipForward, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const initialGameState: GameState = {
  currentRound: 0,
  totalRounds: 10,
  score: 0,
  currentDrawingId: null,
  guessedDrawings: [],
  gameStatus: "idle",
  attempts: 0,
  hintsUsed: 0,
  revealedLetters: [],
  maxHints: 3,
  skipsRemaining: 3,
  roundStartTime: 0,
  roundDurationMs: ROUND_DURATION_MS,
};

export default function Game() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [answerHint, setAnswerHint] = useState<string>("");
  const [wrongGuessMessage, setWrongGuessMessage] = useState<string>("");
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const [feedbackState, setFeedbackState] = useState<{
    show: boolean;
    correct: boolean;
    answer: string;
    pointsEarned: number;
    message: string;
    isSkip: boolean;
    isTimeout: boolean;
  }>({ show: false, correct: false, answer: "", pointsEarned: 0, message: "", isSkip: false, isTimeout: false });

  const { data: currentDrawing, isLoading: drawingLoading, isError: drawingError, refetch: refetchDrawing } = useQuery<Drawing & { answerLength: number; answerHint: string }>({
    queryKey: ["/api/drawings", gameState.currentDrawingId],
    enabled: gameState.currentDrawingId !== null && gameState.gameStatus === "playing",
  });

  // Update answer hint when drawing loads
  if (currentDrawing?.answerHint && answerHint !== currentDrawing.answerHint) {
    setAnswerHint(currentDrawing.answerHint);
  }

  const startGameMutation = useMutation({
    mutationFn: async (options: { speedMode?: boolean; endlessMode?: boolean } = {}) => {
      const response = await apiRequest("POST", "/api/game/start", options);
      return response.json() as Promise<{ 
        drawingId: number; 
        totalRounds: number;
        roundState: RoundState;
      }>;
    },
    onSuccess: (data) => {
      setGameState({
        currentRound: 1,
        totalRounds: data.totalRounds,
        score: 0,
        currentDrawingId: data.drawingId,
        guessedDrawings: [],
        gameStatus: "playing",
        attempts: 0,
        hintsUsed: 0,
        revealedLetters: [],
        maxHints: data.roundState.maxHints,
        skipsRemaining: data.roundState.skipsRemaining,
        roundStartTime: data.roundState.roundStartTime,
        roundDurationMs: data.roundState.roundDurationMs,
      });
      setAnswerHint("_".repeat(data.roundState.answerLength));
      setWrongGuessMessage("");
    },
  });

  const submitGuessMutation = useMutation({
    mutationFn: async (guess: string) => {
      const response = await apiRequest("POST", "/api/game/guess", {
        drawingId: gameState.currentDrawingId,
        guess,
      });
      return response.json() as Promise<GuessResult & { 
        nextDrawingId?: number | null;
        currentRound?: number;
        totalRounds?: number;
        score?: number;
        attempts?: number;
        roundState: RoundState;
      }>;
    },
    onSuccess: (data) => {
      if (data.correct) {
        setFeedbackState({
          show: true,
          correct: true,
          answer: data.answer,
          pointsEarned: data.pointsEarned,
          message: data.message || "Correct!",
          isSkip: false,
          isTimeout: false,
        });

        setGameState((prev) => ({
          ...prev,
          score: data.score ?? prev.score,
          currentRound: data.currentRound ?? prev.currentRound,
          totalRounds: data.totalRounds ?? prev.totalRounds,
          currentDrawingId: data.nextDrawingId ?? null,
          guessedDrawings: prev.currentDrawingId 
            ? [...prev.guessedDrawings, prev.currentDrawingId]
            : prev.guessedDrawings,
          attempts: 0,
          hintsUsed: 0,
          revealedLetters: [],
          skipsRemaining: data.roundState.skipsRemaining,
          roundStartTime: data.roundState.roundStartTime,
          roundDurationMs: data.roundState.roundDurationMs,
        }));
        setWrongGuessMessage("");
      } else {
        // Wrong guess - update attempt count and show message
        setWrongGuessMessage(data.message || "Try again!");
        setGameState((prev) => ({
          ...prev,
          attempts: data.roundState.attempts,
        }));
        
        // Shake animation feedback could be added here
        setTimeout(() => setWrongGuessMessage(""), 2000);
      }
    },
  });

  const hintMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/game/hint");
      return response.json() as Promise<{
        hintsRemaining: number;
        revealedLetters: number[];
        answerHint: string;
        roundState: RoundState;
      }>;
    },
    onSuccess: (data) => {
      setAnswerHint(data.answerHint);
      setGameState((prev) => ({
        ...prev,
        hintsUsed: data.roundState.hintsUsed,
        revealedLetters: data.roundState.revealedLetters,
      }));
      queryClient.invalidateQueries({ queryKey: ["/api/drawings", gameState.currentDrawingId] });
      toast({
        title: "Hint revealed!",
        description: `${data.hintsRemaining} hints remaining`,
      });
    },
    onError: () => {
      toast({
        title: "No hints left",
        description: "You've used all your hints for this round",
        variant: "destructive",
      });
    },
  });

  const skipMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/game/skip");
      return response.json() as Promise<{
        skipped: boolean;
        answer: string;
        skipsRemaining: number;
        nextDrawingId: number | null;
        currentRound: number;
        totalRounds: number;
        score: number;
        roundState: RoundState;
      }>;
    },
    onSuccess: (data) => {
      setFeedbackState({
        show: true,
        correct: false,
        answer: data.answer,
        pointsEarned: 0,
        message: "Skipped!",
        isSkip: true,
        isTimeout: false,
      });

      setGameState((prev) => ({
        ...prev,
        currentRound: data.currentRound,
        totalRounds: data.totalRounds,
        score: data.score,
        currentDrawingId: data.nextDrawingId,
        guessedDrawings: prev.currentDrawingId 
          ? [...prev.guessedDrawings, prev.currentDrawingId]
          : prev.guessedDrawings,
        attempts: 0,
        hintsUsed: 0,
        revealedLetters: [],
        skipsRemaining: data.skipsRemaining,
        roundStartTime: data.roundState.roundStartTime,
        roundDurationMs: data.roundState.roundDurationMs,
      }));
      setWrongGuessMessage("");
    },
    onError: () => {
      toast({
        title: "No skips left",
        description: "You've used all your skips",
        variant: "destructive",
      });
    },
  });

  const timeoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/game/timeout");
      return response.json() as Promise<{
        timedOut: boolean;
        answer: string;
        skipsRemaining: number;
        nextDrawingId: number | null;
        currentRound: number;
        totalRounds: number;
        score: number;
        roundState: RoundState;
      }>;
    },
    onSuccess: (data) => {
      setFeedbackState({
        show: true,
        correct: false,
        answer: data.answer,
        pointsEarned: 0,
        message: "Time's up!",
        isSkip: false,
        isTimeout: true,
      });

      setGameState((prev) => ({
        ...prev,
        currentRound: data.currentRound,
        totalRounds: data.totalRounds,
        score: data.score,
        currentDrawingId: data.nextDrawingId,
        guessedDrawings: prev.currentDrawingId 
          ? [...prev.guessedDrawings, prev.currentDrawingId]
          : prev.guessedDrawings,
        attempts: 0,
        hintsUsed: 0,
        revealedLetters: [],
        skipsRemaining: data.skipsRemaining,
        roundStartTime: data.roundState.roundStartTime,
        roundDurationMs: data.roundState.roundDurationMs,
      }));
      setWrongGuessMessage("");
    },
  });

  // Refs to track timeout state across renders
  const timeoutTriggeredRef = useRef(false);
  const lastRoundStartTimeRef = useRef(0);

  // Reset timeout flag only when roundStartTime actually changes to a new value
  useEffect(() => {
    if (gameState.roundStartTime !== lastRoundStartTimeRef.current && gameState.roundStartTime > 0) {
      lastRoundStartTimeRef.current = gameState.roundStartTime;
      timeoutTriggeredRef.current = false;
    }
  }, [gameState.roundStartTime]);

  // Timer countdown effect
  useEffect(() => {
    // Don't run timer when not playing, feedback is showing, or timeout already triggered for this round
    if (gameState.gameStatus !== "playing" || feedbackState.show || timeoutTriggeredRef.current) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const updateTimer = () => {
      // Double-check timeout hasn't been triggered
      if (timeoutTriggeredRef.current) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return;
      }

      const now = Date.now();
      const elapsed = now - gameState.roundStartTime;
      const remaining = Math.max(0, gameState.roundDurationMs - elapsed);
      setTimeRemaining(remaining);

      // Trigger timeout only once per round
      if (remaining <= 0 && !timeoutTriggeredRef.current && !timeoutMutation.isPending) {
        timeoutTriggeredRef.current = true;
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        timeoutMutation.mutate();
      }
    };

    updateTimer();
    timerRef.current = setInterval(updateTimer, 100);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [gameState.gameStatus, gameState.roundStartTime, gameState.roundDurationMs, feedbackState.show]);

  const handleNextRound = useCallback(() => {
    setFeedbackState({ show: false, correct: false, answer: "", pointsEarned: 0, message: "", isSkip: false, isTimeout: false });
    setAnswerHint("");
    
    if (!gameState.currentDrawingId) {
      setGameState((prev) => ({ ...prev, gameStatus: "finished" }));
    } else {
      queryClient.invalidateQueries({ queryKey: ["/api/drawings"] });
    }
  }, [gameState.currentDrawingId]);

  const handleStartGame = () => {
    startGameMutation.mutate({});
  };
  
  const handleEndlessGame = () => {
    startGameMutation.mutate({ endlessMode: true });
  };
  
  const handleSpeedGame = () => {
    startGameMutation.mutate({ speedMode: true });
  };

  const handlePlayAgain = () => {
    setGameState(initialGameState);
    setFeedbackState({ show: false, correct: false, answer: "", pointsEarned: 0, message: "", isSkip: false, isTimeout: false });
    setAnswerHint("");
    setWrongGuessMessage("");
    setTimeRemaining(0);
  };

  const handleGuessSubmit = (guess: string) => {
    submitGuessMutation.mutate(guess);
  };

  const handleHint = () => {
    hintMutation.mutate();
  };

  const handleSkip = () => {
    skipMutation.mutate();
  };

  if (gameState.gameStatus === "idle") {
    return (
      <StartScreen 
        onStart={handleStartGame} 
        onSpeedStart={handleSpeedGame}
        onEndlessStart={handleEndlessGame}
        onAIStart={() => setLocation("/ai")}
        isLoading={startGameMutation.isPending} 
      />
    );
  }

  if (gameState.gameStatus === "finished") {
    localStorage.setItem("highscore", gameState.score.toString())
    return (
      <GameResults
        score={gameState.score}
        totalRounds={gameState.totalRounds}
        onPlayAgain={handlePlayAgain}
      />
    );
  }

  const hintsRemaining = gameState.maxHints - gameState.hintsUsed;

  const timerSeconds = Math.ceil(timeRemaining / 1000);
  const timerColor = timerSeconds <= 10 ? "text-destructive" : timerSeconds <= 20 ? "text-yellow-500" : "text-primary";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <GameHeader
        currentRound={gameState.currentRound}
        totalRounds={gameState.totalRounds}
        score={gameState.score}
        highscore={localStorage.getItem("highscore") || 0}
      />

      {/* Timer display */}
      {gameState.gameStatus === "playing" && !feedbackState.show && (
        <div className="flex justify-center py-2">
          <motion.div 
            className={`flex items-center gap-2 px-4 py-2 rounded-full bg-muted ${timerColor}`}
            animate={timerSeconds <= 10 ? { scale: [1, 1.05, 1] } : {}}
            transition={{ repeat: Infinity, duration: 0.5 }}
            data-testid="timer-display"
          >
            <Clock className="w-5 h-5" />
            <span className="text-xl font-bold font-mono" data-testid="timer-seconds">
              {timerSeconds}s
            </span>
          </motion.div>
        </div>
      )}

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-6 gap-4">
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

        {/* Answer hint display */}
        {answerHint && gameState.gameStatus === "playing" && !feedbackState.show && (
          <motion.div 
            className="text-center space-y-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div 
              className="text-3xl font-mono tracking-[0.3em] font-bold text-foreground"
              data-testid="answer-hint"
            >
              {answerHint.split('').map((char, i) => (
                <span 
                  key={i} 
                  className={char !== '_' && char !== ' ' ? 'text-primary' : 'text-muted-foreground'}
                >
                  {char === ' ' ? '\u00A0\u00A0' : char}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              {currentDrawing?.answerLength || answerHint.replace(/\s/g, '').length} letters
            </p>
          </motion.div>
        )}

        {/* Wrong guess message */}
        <AnimatePresence>
          {wrongGuessMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center"
            >
              <Badge variant="secondary" className="text-sm px-4 py-1" data-testid="wrong-guess-message">
                {wrongGuessMessage}
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Guess input */}
        <GuessInput
          onSubmit={handleGuessSubmit}
          isSubmitting={submitGuessMutation.isPending}
          disabled={feedbackState.show}
        />

        {/* Action buttons */}
        <div className="flex gap-3 flex-wrap justify-center">
          <Button
            variant="outline"
            onClick={handleHint}
            disabled={hintsRemaining <= 0 || feedbackState.show || hintMutation.isPending}
            data-testid="button-hint"
          >
            <Lightbulb className="w-4 h-4 mr-2" />
            Hint ({hintsRemaining})
          </Button>
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={gameState.skipsRemaining <= 0 || feedbackState.show || skipMutation.isPending}
            data-testid="button-skip"
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip ({gameState.skipsRemaining})
          </Button>
        </div>

        {/* Attempt counter */}
        {gameState.attempts > 0 && !feedbackState.show && (
          <p className="text-sm text-muted-foreground" data-testid="attempt-counter">
            Attempts: {gameState.attempts}
          </p>
        )}
      </main>

      <FeedbackOverlay
        show={feedbackState.show}
        correct={feedbackState.correct}
        answer={feedbackState.answer}
        pointsEarned={feedbackState.pointsEarned}
        onNext={handleNextRound}
        isLastRound={!gameState.currentDrawingId}
        message={feedbackState.message}
        isSkip={feedbackState.isSkip}
      />
    </div>
  );
}
