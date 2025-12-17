# Doodle Guess - Developer Documentation

## Overview

Doodle Guess is a solo drawing guessing game inspired by Gartic Phone. Players view SVG-based doodles and guess what each drawing represents.

## Game Modes

| Mode | Rounds | Timer | Description |
|------|--------|-------|-------------|
| Normal | 10 | 60 seconds | Standard gameplay |
| Speed Round | 20 | 20 seconds | Fast-paced mode with shorter timer |
| Endless | 1000 | 60 seconds | Marathon mode with drawing repetition |

## Gameplay Features

### Scoring System
- Base points: 100
- Penalty per wrong guess: -10 points
- Penalty per hint: -15 points
- Minimum points per round: 10

**Formula:** `max(100 - (attempts-1)*10 - hints*15, 10)`

### Hints
- Maximum 3 hints per round
- Each hint reveals 1-2 letters of the answer
- Using hints reduces your score

### Skips
- Maximum 3 skips per game (not per round)
- Skipping a drawing earns 0 points
- Skips do not reset between rounds

### Timer
- Backend-authoritative timing
- Automatic timeout advances to next round
- No points awarded if time runs out

## Architecture

### Frontend (React + Vite)
- **Location:** `client/src/`
- **Routing:** Wouter
- **State:** TanStack Query for server state
- **Styling:** Tailwind CSS + shadcn/ui

### Backend (Express)
- **Location:** `server/`
- **Sessions:** Cookie-based in-memory sessions
- **Game Logic:** `server/routes.ts`

### Drawings
- **Built-in Drawings:** `server/drawings.ts` (100 hand-crafted)
- **Procedural Drawings:** `server/procedural-drawings.ts` (171 generated)
- **Database Drawings:** User-submitted drawings in PostgreSQL

## API Endpoints

### Game Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/game/start` | Start a new game session |
| GET | `/api/drawings/:id` | Get a specific drawing |
| POST | `/api/game/guess` | Submit a guess |
| POST | `/api/game/hint` | Request a hint |
| POST | `/api/game/skip` | Skip current drawing |

### Drawing Submission

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/drawings/submit` | Submit a new drawing |
| GET | `/api/drawings/user` | Get approved user drawings |
| GET | `/api/categories` | Get available categories |

### Admin Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/drawings` | Get all drawings (paginated) |

## Secret URLs

These URLs are not linked from the main app but can be accessed directly:

| URL | Purpose |
|-----|---------|
| `/admin/doodle-docs-9x7k2m` | Drawings viewer - browse all drawings |
| `/api/testing/alpha/features/override/draw` | Drawing submission tool |

## Drawing Format

Drawings use SVG path data format:

```typescript
interface Drawing {
  id: number;
  answer: string;           // The word to guess
  hints: string[];          // Category-based hints
  category: string;         // e.g., "Animals", "Food"
  difficulty: "easy" | "medium" | "hard";
  pathData: string;         // SVG path commands
}
```

### SVG Path Commands Used
- `M x y` - Move to point
- `L x y` - Line to point
- `Q cx cy x y` - Quadratic curve
- `A rx ry angle large-arc sweep x y` - Arc
- `Z` - Close path

## Database Schema

### users
```sql
id SERIAL PRIMARY KEY
username TEXT NOT NULL UNIQUE
password TEXT NOT NULL
```

### user_drawings
```sql
id SERIAL PRIMARY KEY
answer TEXT NOT NULL
category TEXT NOT NULL
path_data TEXT NOT NULL
author_name TEXT NOT NULL
status TEXT DEFAULT 'pending'  -- pending, approved, rejected
created_at TIMESTAMP DEFAULT NOW()
```

## Development

### Running Locally
```bash
npm run dev
```

### Adding New Drawings

1. **Built-in:** Add to `server/drawings.ts`
2. **Procedural:** Run `npx tsx scripts/generate-drawings-file.ts`
3. **Database:** Use the drawing submission page

### Environment Variables

| Variable | Description |
|----------|-------------|
| DATABASE_URL | PostgreSQL connection string |
| SESSION_SECRET | Cookie session secret |

## Categories

Available categories for drawings:
- Animals
- Food
- Objects
- Nature
- Sports
- People
- Vehicles
- Buildings
- Shapes
- Letters
- Numbers
- Patterns

## File Structure

```
client/
  src/
    components/     # React components
    pages/          # Page components
    hooks/          # Custom hooks
    lib/            # Utilities

server/
  routes.ts         # API routes
  drawings.ts       # Built-in drawings
  procedural-drawings.ts  # Generated drawings
  storage.ts        # Database interface
  db.ts             # Database connection

shared/
  schema.ts         # Shared types and schemas

scripts/
  generate-drawings-file.ts   # Drawing generator
```
