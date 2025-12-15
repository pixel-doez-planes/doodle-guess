import type { Express } from "express";
import { createServer, type Server } from "http";
import { drawings, getRandomDrawings, checkGuess } from "./drawings";
import { guessSchema, type RoundState } from "@shared/schema";

// In-memory game sessions
interface GameSession {
  drawingOrder: number[];
  currentIndex: number;
  score: number;
  attempts: number;
  hintsUsed: number;
  revealedLetters: number[];
  skipsRemaining: number;
}

const gameSessions = new Map<string, GameSession>();

// Simple session ID generator
function generateSessionId(): string {
  return Math.random().toString(36).substring(2, 15);
}

// Calculate points based on attempts and hints used
function calculatePoints(attempts: number, hintsUsed: number): number {
  const basePoints = 100;
  const attemptPenalty = (attempts - 1) * 10;
  const hintPenalty = hintsUsed * 15;
  return Math.max(basePoints - attemptPenalty - hintPenalty, 10);
}

// Get random indices to reveal for hints
function getNextHintIndices(answer: string, revealed: number[], count: number = 1): number[] {
  const unrevealedIndices: number[] = [];
  for (let i = 0; i < answer.length; i++) {
    if (answer[i] !== ' ' && !revealed.includes(i)) {
      unrevealedIndices.push(i);
    }
  }
  const shuffled = unrevealedIndices.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Start a new game
  app.post("/api/game/start", (req, res) => {
    const sessionId = generateSessionId();
    const gameDrawings = getRandomDrawings(10);
    
    const session: GameSession = {
      drawingOrder: gameDrawings.map(d => d.id),
      currentIndex: 0,
      score: 0,
      attempts: 0,
      hintsUsed: 0,
      revealedLetters: [],
      skipsRemaining: 3,
    };
    
    gameSessions.set(sessionId, session);
    
    // Set session cookie
    res.cookie("gameSession", sessionId, { httpOnly: true, maxAge: 3600000 });
    
    const firstDrawing = drawings.find(d => d.id === session.drawingOrder[0]);
    
    res.json({
      drawingId: session.drawingOrder[0],
      totalRounds: session.drawingOrder.length,
      roundState: {
        attempts: 0,
        hintsUsed: 0,
        revealedLetters: [],
        maxHints: 3,
        skipsRemaining: 3,
        answerLength: firstDrawing?.answer.length || 0,
      } as RoundState,
    });
  });

  // Get current drawing
  app.get("/api/drawings/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const drawing = drawings.find(d => d.id === id);
    
    if (!drawing) {
      return res.status(404).json({ error: "Drawing not found" });
    }
    
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    // Don't send the answer to the client, but send answer length
    const { answer, ...safeDrawing } = drawing;
    res.json({
      ...safeDrawing,
      answerLength: answer.length,
      revealedLetters: session?.revealedLetters || [],
      answerHint: answer.split('').map((char, i) => {
        if (char === ' ') return ' ';
        if (session?.revealedLetters.includes(i)) return char;
        return '_';
      }).join(''),
    });
  });

  // Submit a guess (allows multiple attempts)
  app.post("/api/game/guess", (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.status(400).json({ error: "No active game session" });
    }
    
    const parseResult = guessSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: "Invalid guess data" });
    }
    
    const { drawingId, guess } = parseResult.data;
    const drawing = drawings.find(d => d.id === drawingId);
    
    if (!drawing) {
      return res.status(404).json({ error: "Drawing not found" });
    }
    
    // Verify this is the current drawing
    const expectedDrawingId = session.drawingOrder[session.currentIndex];
    if (drawingId !== expectedDrawingId) {
      return res.status(400).json({ error: "Invalid drawing for current round" });
    }
    
    session.attempts++;
    const correct = checkGuess(drawing, guess);
    
    if (correct) {
      const pointsEarned = calculatePoints(session.attempts, session.hintsUsed);
      session.score += pointsEarned;
      
      // Advance to next round
      session.currentIndex++;
      const hasNext = session.currentIndex < session.drawingOrder.length;
      const nextDrawingId = hasNext ? session.drawingOrder[session.currentIndex] : null;
      const nextDrawing = hasNext ? drawings.find(d => d.id === nextDrawingId) : null;
      
      // Reset round state for next drawing
      session.attempts = 0;
      session.hintsUsed = 0;
      session.revealedLetters = [];
      
      res.json({
        correct: true,
        answer: drawing.answer,
        pointsEarned,
        message: getCorrectMessage(session.attempts),
        nextDrawingId,
        currentRound: hasNext ? session.currentIndex + 1 : session.currentIndex,
        totalRounds: session.drawingOrder.length,
        score: session.score,
        roundState: {
          attempts: 0,
          hintsUsed: 0,
          revealedLetters: [],
          maxHints: 3,
          skipsRemaining: session.skipsRemaining,
          answerLength: nextDrawing?.answer.length || 0,
        } as RoundState,
      });
    } else {
      // Wrong guess - give feedback
      res.json({
        correct: false,
        answer: "",
        pointsEarned: 0,
        message: getWrongMessage(session.attempts),
        attempts: session.attempts,
        roundState: {
          attempts: session.attempts,
          hintsUsed: session.hintsUsed,
          revealedLetters: session.revealedLetters,
          maxHints: 3,
          skipsRemaining: session.skipsRemaining,
          answerLength: drawing.answer.length,
        } as RoundState,
      });
    }
  });

  // Request a hint
  app.post("/api/game/hint", (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.status(400).json({ error: "No active game session" });
    }
    
    if (session.hintsUsed >= 3) {
      return res.status(400).json({ error: "No hints remaining" });
    }
    
    const currentDrawingId = session.drawingOrder[session.currentIndex];
    const drawing = drawings.find(d => d.id === currentDrawingId);
    
    if (!drawing) {
      return res.status(404).json({ error: "Drawing not found" });
    }
    
    // Reveal 1-2 letters per hint
    const lettersToReveal = session.hintsUsed === 0 ? 2 : 1;
    const newIndices = getNextHintIndices(drawing.answer, session.revealedLetters, lettersToReveal);
    session.revealedLetters.push(...newIndices);
    session.hintsUsed++;
    
    const answerHint = drawing.answer.split('').map((char, i) => {
      if (char === ' ') return ' ';
      if (session.revealedLetters.includes(i)) return char;
      return '_';
    }).join('');
    
    res.json({
      hintsRemaining: 3 - session.hintsUsed,
      revealedLetters: session.revealedLetters,
      answerHint,
      roundState: {
        attempts: session.attempts,
        hintsUsed: session.hintsUsed,
        revealedLetters: session.revealedLetters,
        maxHints: 3,
        skipsRemaining: session.skipsRemaining,
        answerLength: drawing.answer.length,
      } as RoundState,
    });
  });

  // Skip current drawing
  app.post("/api/game/skip", (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.status(400).json({ error: "No active game session" });
    }
    
    if (session.skipsRemaining <= 0) {
      return res.status(400).json({ error: "No skips remaining" });
    }
    
    const currentDrawingId = session.drawingOrder[session.currentIndex];
    const drawing = drawings.find(d => d.id === currentDrawingId);
    
    session.skipsRemaining--;
    session.currentIndex++;
    
    const hasNext = session.currentIndex < session.drawingOrder.length;
    const nextDrawingId = hasNext ? session.drawingOrder[session.currentIndex] : null;
    const nextDrawing = hasNext ? drawings.find(d => d.id === nextDrawingId) : null;
    
    // Reset round state
    session.attempts = 0;
    session.hintsUsed = 0;
    session.revealedLetters = [];
    
    res.json({
      skipped: true,
      answer: drawing?.answer || "",
      skipsRemaining: session.skipsRemaining,
      nextDrawingId,
      currentRound: hasNext ? session.currentIndex + 1 : session.currentIndex,
      totalRounds: session.drawingOrder.length,
      score: session.score,
      roundState: {
        attempts: 0,
        hintsUsed: 0,
        revealedLetters: [],
        maxHints: 3,
        skipsRemaining: session.skipsRemaining,
        answerLength: nextDrawing?.answer.length || 0,
      } as RoundState,
    });
  });

  // Get game state
  app.get("/api/game/state", (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.json({ active: false });
    }
    
    const currentDrawingId = session.drawingOrder[session.currentIndex];
    const drawing = drawings.find(d => d.id === currentDrawingId);
    
    res.json({
      active: true,
      currentRound: session.currentIndex + 1,
      totalRounds: session.drawingOrder.length,
      score: session.score,
      currentDrawingId,
      roundState: {
        attempts: session.attempts,
        hintsUsed: session.hintsUsed,
        revealedLetters: session.revealedLetters,
        maxHints: 3,
        skipsRemaining: session.skipsRemaining,
        answerLength: drawing?.answer.length || 0,
      } as RoundState,
    });
  });

  return httpServer;
}

// Fun messages for correct guesses
function getCorrectMessage(attempts: number): string {
  if (attempts === 1) return "Amazing! First try!";
  if (attempts === 2) return "Great job!";
  if (attempts <= 4) return "Nice work!";
  return "You got it!";
}

// Encouraging messages for wrong guesses
function getWrongMessage(attempts: number): string {
  const messages = [
    "Keep trying!",
    "Not quite...",
    "Try again!",
    "Almost there!",
    "Keep guessing!",
    "You can do it!",
  ];
  return messages[Math.min(attempts - 1, messages.length - 1)];
}
