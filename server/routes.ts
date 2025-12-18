import type { Express } from "express";
import { createServer, type Server } from "http";
import { drawings, getRandomDrawings, checkGuess } from "./drawings";
import { guessSchema, type RoundState, insertUserDrawingSchema, ROUND_DURATION_MS, SPEED_ROUND_DURATION_MS, SPEED_ROUND_COUNT } from "@shared/schema";
import { storage } from "./storage";

// In-memory game sessions
interface GameSession {
  drawingOrder: number[];
  currentIndex: number;
  score: number;
  attempts: number;
  hintsUsed: number;
  revealedLetters: number[];
  skipsRemaining: number;
  roundStartTime: number;
  roundDurationMs: number;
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

// Helper to get drawing by ID (supports both built-in and user drawings)
async function getDrawingById(id: number): Promise<{ id: number; answer: string; hints: string[]; category: string; difficulty: "easy" | "medium" | "hard"; pathData: string } | null> {
  if (id >= 10000) {
    const userDrawings = await storage.getApprovedUserDrawings();
    const userDrawing = userDrawings.find(ud => ud.id === id - 10000);
    if (userDrawing) {
      return {
        id: 10000 + userDrawing.id,
        answer: userDrawing.answer,
        hints: [userDrawing.category.toLowerCase()],
        category: userDrawing.category,
        difficulty: "medium" as const,
        pathData: userDrawing.pathData,
      };
    }
    return null;
  }
  return drawings.find(d => d.id === id) || null;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Start a new game
  app.post("/api/game/start", async (req, res) => {
    const sessionId = generateSessionId();
    const speedMode = req.body?.speedMode === true;
    const endlessMode = req.body?.endlessMode === true;
    
    const roundCount = speedMode ? SPEED_ROUND_COUNT : endlessMode ? 1000 : 10;
    const roundDuration = speedMode ? SPEED_ROUND_DURATION_MS : ROUND_DURATION_MS;
    
    // Get built-in drawings (more for speed mode)
    const builtInDrawings = getRandomDrawings(roundCount);
    
    // Get user-submitted drawings from the database
    const userDrawings = await storage.getApprovedUserDrawings();
    
    // Convert user drawings to Drawing format with IDs starting at 10000
    const userDrawingsFormatted = userDrawings.map((ud, index) => ({
      id: 10000 + ud.id,
      answer: ud.answer,
      hints: [ud.category.toLowerCase()],
      category: ud.category,
      difficulty: "medium" as const,
      pathData: ud.pathData,
      isUserDrawing: true,
    }));
    
    // Combine and shuffle all drawings
    const allDrawings = [...builtInDrawings, ...userDrawingsFormatted];
    const shuffled = allDrawings.sort(() => Math.random() - 0.5);
    const maxHintV = () => {
      if (endlessMode) {
        return 10
      } else {
        return 3
      }
    }
    // For endless mode, repeat drawings to fill the round count
    let gameDrawings = shuffled.slice(0, roundCount);
    if (endlessMode && shuffled.length < roundCount) {
      gameDrawings = [];
      while (gameDrawings.length < roundCount) {
        const reshuffled = [...shuffled].sort(() => Math.random() - 0.5);
        gameDrawings.push(...reshuffled);
      }
      gameDrawings = gameDrawings.slice(0, roundCount);
    }
    
    const now = Date.now();
    const session: GameSession = {
      drawingOrder: gameDrawings.map(d => d.id),
      currentIndex: 0,
      score: 0,
      attempts: 0,
      hintsUsed: 0,
      revealedLetters: [],
      skipsRemaining: 5,
      roundStartTime: now,
      roundDurationMs: roundDuration,
    };
    
    gameSessions.set(sessionId, session);
    
    // Set session cookie
    res.cookie("gameSession", sessionId, { httpOnly: true, maxAge: 3600000 });
    
    const firstDrawing = gameDrawings[0];
    
    res.json({
      drawingId: session.drawingOrder[0],
      totalRounds: session.drawingOrder.length,
      roundState: {
        attempts: 0,
        hintsUsed: 0,
        revealedLetters: [],
        maxHints: maxHintV(),
        skipsRemaining: 3,
        answerLength: firstDrawing?.answer.length || 0,
        roundStartTime: now,
        roundDurationMs: roundDuration,
      } as RoundState,
    });
  });
  app.post("/api/games/ai/start", async (req, res) => {
    const gemini 
  })
  // Get current drawing
  app.get("/api/drawings/:id", async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const drawing = await getDrawingById(id);
    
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
  app.post("/api/game/guess", async (req, res) => {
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
    const drawing = await getDrawingById(drawingId);
    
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
      const nextDrawing = hasNext && nextDrawingId ? await getDrawingById(nextDrawingId) : null;
      
      // Reset round state for next drawing
      const newRoundTime = Date.now();
      session.attempts = 0;
      session.hintsUsed = 0;
      session.revealedLetters = [];
      session.roundStartTime = newRoundTime;
      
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
          maxHints: 5,
          skipsRemaining: session.skipsRemaining,
          answerLength: nextDrawing?.answer.length || 0,
          roundStartTime: newRoundTime,
          roundDurationMs: session.roundDurationMs,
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
          roundStartTime: session.roundStartTime,
          roundDurationMs: session.roundDurationMs,
        } as RoundState,
      });
    }
  });

  // Request a hint
  app.post("/api/game/hint", async (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.status(400).json({ error: "No active game session" });
    }
    
    if (session.hintsUsed >= 3) {
      return res.status(400).json({ error: "No hints remaining" });
    }
    
    const currentDrawingId = session.drawingOrder[session.currentIndex];
    const drawing = await getDrawingById(currentDrawingId);
    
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
      hintsRemaining: 5 - session.hintsUsed,
      revealedLetters: session.revealedLetters,
      answerHint,
      roundState: {
        attempts: session.attempts,
        hintsUsed: session.hintsUsed,
        revealedLetters: session.revealedLetters,
        maxHints: 5,
        skipsRemaining: session.skipsRemaining,
        answerLength: drawing.answer.length,
        roundStartTime: session.roundStartTime,
        roundDurationMs: session.roundDurationMs,
      } as RoundState,
    });
  });

  // Skip current drawing
  app.post("/api/game/skip", async (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.status(400).json({ error: "No active game session" });
    }
    
    if (session.skipsRemaining <= 0) {
      return res.status(400).json({ error: "No skips remaining" });
    }
    
    const currentDrawingId = session.drawingOrder[session.currentIndex];
    const drawing = await getDrawingById(currentDrawingId);
    
    session.skipsRemaining--;
    session.currentIndex++;
    
    const hasNext = session.currentIndex < session.drawingOrder.length;
    const nextDrawingId = hasNext ? session.drawingOrder[session.currentIndex] : null;
    const nextDrawing = hasNext && nextDrawingId ? await getDrawingById(nextDrawingId) : null;
    
    // Reset round state
    const newRoundTime = Date.now();
    session.attempts = 0;
    session.hintsUsed = 0;
    session.revealedLetters = [];
    session.roundStartTime = newRoundTime;
    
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
        roundStartTime: newRoundTime,
        roundDurationMs: session.roundDurationMs,
      } as RoundState,
    });
  });

  // Handle timeout - when timer runs out
  app.post("/api/game/timeout", async (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.status(400).json({ error: "No active game session" });
    }
    
    const currentDrawingId = session.drawingOrder[session.currentIndex];
    const drawing = await getDrawingById(currentDrawingId);
    
    // Advance to next round (doesn't use a skip)
    session.currentIndex++;
    
    const hasNext = session.currentIndex < session.drawingOrder.length;
    const nextDrawingId = hasNext ? session.drawingOrder[session.currentIndex] : null;
    const nextDrawing = hasNext && nextDrawingId ? await getDrawingById(nextDrawingId) : null;
    
    // Reset round state
    const newRoundTime = Date.now();
    session.attempts = 0;
    session.hintsUsed = 0;
    session.revealedLetters = [];
    session.roundStartTime = newRoundTime;
    
    res.json({
      timedOut: true,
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
        roundStartTime: newRoundTime,
        roundDurationMs: session.roundDurationMs,
      } as RoundState,
    });
  });

  // Get game state
  app.get("/api/game/state", async (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.json({ active: false });
    }
    
    const currentDrawingId = session.drawingOrder[session.currentIndex];
    const drawing = await getDrawingById(currentDrawingId);
    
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
        roundStartTime: session.roundStartTime,
        roundDurationMs: session.roundDurationMs,
      } as RoundState,
    });
  });

  // Submit a user-created drawing
  app.post("/api/drawings/submit", async (req, res) => {
    try {
      const validated = insertUserDrawingSchema.parse(req.body);
      const drawing = await storage.createUserDrawing(validated);
      res.json({ success: true, drawing });
    } catch (error) {
      res.status(400).json({ error: "Invalid drawing data" });
    }
  });

  // Get all approved user drawings
  app.get("/api/drawings/user", async (req, res) => {
    const drawings = await storage.getApprovedUserDrawings();
    res.json(drawings);
  });

  // Get categories list
  app.get("/api/categories", (req, res) => {
    const categories = ["Animals", "Food", "Objects", "Nature", "Sports", "People", "Vehicles", "Buildings"];
    res.json(categories);
  });

  // Admin endpoint to view all drawings (hidden URL for developers)
  app.get("/api/admin/drawings", async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const search = (req.query.search as string) || "";
    const category = (req.query.category as string) || "all";
    const pageSize = 24;

    // Get all drawings (built-in + user drawings)
    const userDrawings = await storage.getApprovedUserDrawings();
    const userDrawingsFormatted = userDrawings.map((ud) => ({
      id: 10000 + ud.id,
      answer: ud.answer,
      hints: [ud.category.toLowerCase()],
      category: ud.category,
      difficulty: "medium" as const,
      pathData: ud.pathData,
    }));

    let allDrawings = [...drawings, ...userDrawingsFormatted];

    // Get unique categories
    const categoriesSet = new Set(allDrawings.map(d => d.category));
    const categories = Array.from(categoriesSet).sort();

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      allDrawings = allDrawings.filter(d => 
        d.answer.toLowerCase().includes(searchLower)
      );
    }

    // Filter by category
    if (category && category !== "all") {
      allDrawings = allDrawings.filter(d => d.category === category);
    }

    // Paginate
    const total = allDrawings.length;
    const start = (page - 1) * pageSize;
    const paginatedDrawings = allDrawings.slice(start, start + pageSize);

    res.json({
      drawings: paginatedDrawings,
      total,
      categories,
      page,
      pageSize,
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
