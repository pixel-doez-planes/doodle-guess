import type { Express } from "express";
import { createServer, type Server } from "http";
import { drawings, getRandomDrawings, checkGuess } from "./drawings";
import { guessSchema } from "@shared/schema";

// In-memory game sessions
interface GameSession {
  drawingOrder: number[];
  currentIndex: number;
  score: number;
}

const gameSessions = new Map<string, GameSession>();

// Simple session ID generator
function generateSessionId(): string {
  return Math.random().toString(36).substring(2, 15);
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
    };
    
    gameSessions.set(sessionId, session);
    
    // Set session cookie
    res.cookie("gameSession", sessionId, { httpOnly: true, maxAge: 3600000 });
    
    res.json({
      drawingId: session.drawingOrder[0],
      totalRounds: session.drawingOrder.length,
    });
  });

  // Get current drawing
  app.get("/api/drawings/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const drawing = drawings.find(d => d.id === id);
    
    if (!drawing) {
      return res.status(404).json({ error: "Drawing not found" });
    }
    
    // Don't send the answer to the client
    const { answer, ...safeDrawing } = drawing;
    res.json(safeDrawing);
  });

  // Submit a guess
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
    
    // Verify this is the current drawing (prevent replay attacks)
    const expectedDrawingId = session.drawingOrder[session.currentIndex];
    if (drawingId !== expectedDrawingId) {
      return res.status(400).json({ error: "Invalid drawing for current round" });
    }
    
    const correct = checkGuess(drawing, guess);
    const pointsEarned = correct ? 10 : 0;
    
    session.score += pointsEarned;
    
    // Mark current drawing as answered by advancing the index
    session.currentIndex++;
    
    // Determine if there's a next drawing
    const hasNext = session.currentIndex < session.drawingOrder.length;
    const nextDrawingId = hasNext 
      ? session.drawingOrder[session.currentIndex] 
      : null;
    
    res.json({
      correct,
      answer: drawing.answer,
      pointsEarned,
      nextDrawingId,
      currentRound: nextDrawingId ? session.currentIndex + 1 : session.currentIndex,
      totalRounds: session.drawingOrder.length,
      score: session.score,
    });
  });

  // Get next drawing (session already advanced in guess endpoint)
  app.post("/api/game/next", (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.status(400).json({ error: "No active game session" });
    }
    
    if (session.currentIndex >= session.drawingOrder.length) {
      return res.status(400).json({ error: "No more drawings" });
    }
    
    res.json({
      drawingId: session.drawingOrder[session.currentIndex],
      currentRound: session.currentIndex + 1,
      totalRounds: session.drawingOrder.length,
    });
  });

  // Get game state
  app.get("/api/game/state", (req, res) => {
    const sessionId = req.cookies?.gameSession;
    const session = sessionId ? gameSessions.get(sessionId) : null;
    
    if (!session) {
      return res.json({ active: false });
    }
    
    res.json({
      active: true,
      currentRound: session.currentIndex + 1,
      totalRounds: session.drawingOrder.length,
      score: session.score,
      currentDrawingId: session.drawingOrder[session.currentIndex],
    });
  });

  return httpServer;
}
