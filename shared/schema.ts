import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// User-submitted drawings table
export const userDrawings = pgTable("user_drawings", {
  id: serial("id").primaryKey(),
  answer: text("answer").notNull(),
  category: text("category").notNull(),
  pathData: text("path_data").notNull(),
  authorName: text("author_name"),
  status: text("status").notNull().default("approved"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserDrawingSchema = createInsertSchema(userDrawings).omit({
  id: true,
  createdAt: true,
  status: true,
});

export type InsertUserDrawing = z.infer<typeof insertUserDrawingSchema>;
export type UserDrawing = typeof userDrawings.$inferSelect;

// Drawing type for the game
export interface Drawing {
  id: number;
  answer: string;
  hints: string[];
  category: string;
  difficulty: "easy" | "medium" | "hard";
  pathData: string; // SVG path data for the drawing
}

// Timer configuration
export const ROUND_DURATION_MS = 60000; // 60 seconds per round
export const SPEED_ROUND_DURATION_MS = 20000; // 20 seconds per round in speed mode
export const SPEED_ROUND_COUNT = 20; // 20 rounds in speed mode

// Game state type
export interface GameState {
  currentRound: number;
  totalRounds: number;
  score: number;
  currentDrawingId: number | null;
  guessedDrawings: number[];
  gameStatus: "idle" | "playing" | "finished";
  attempts: number;
  hintsUsed: number;
  revealedLetters: number[];
  maxHints: number;
  skipsRemaining: number;
  roundStartTime: number;
  roundDurationMs: number;
}

// Guess result type
export interface GuessResult {
  correct: boolean;
  answer: string;
  pointsEarned: number;
  message?: string;
}

// Round state for current drawing
export interface RoundState {
  attempts: number;
  hintsUsed: number;
  revealedLetters: number[];
  maxHints: number;
  skipsRemaining: number;
  answerLength: number;
  roundStartTime: number;
  roundDurationMs: number;
}

// API response types
export const guessSchema = z.object({
  drawingId: z.number(),
  guess: z.string().min(1).max(100),
});

export type GuessInput = z.infer<typeof guessSchema>;
