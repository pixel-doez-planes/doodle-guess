import { type User, type InsertUser, type InsertUserDrawing, type UserDrawing, userDrawings } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createUserDrawing(drawing: InsertUserDrawing): Promise<UserDrawing>;
  getApprovedUserDrawings(): Promise<UserDrawing[]>;
  getUserDrawingsByCategory(category: string): Promise<UserDrawing[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createUserDrawing(drawing: InsertUserDrawing): Promise<UserDrawing> {
    const [newDrawing] = await db.insert(userDrawings).values(drawing).returning();
    return newDrawing;
  }

  async getApprovedUserDrawings(): Promise<UserDrawing[]> {
    return db.select().from(userDrawings).where(eq(userDrawings.status, "approved"));
  }

  async getUserDrawingsByCategory(category: string): Promise<UserDrawing[]> {
    return db.select().from(userDrawings)
      .where(and(eq(userDrawings.status, "approved"), eq(userDrawings.category, category)));
  }
}

export const storage = new MemStorage();
