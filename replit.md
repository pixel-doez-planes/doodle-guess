# Doodle Guess - Solo Drawing Guessing Game

## Overview

Doodle Guess is a solo web-based drawing guessing game inspired by Gartic Phone. Players are shown SVG-based doodles and must guess what each drawing represents. The game features 10 rounds per session, a scoring system, and a playful casual gaming aesthetic.

The application follows a full-stack TypeScript architecture with a React frontend and Express backend, using in-memory storage for game sessions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React useState for local state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for smooth transitions and SVG path animations
- **Build Tool**: Vite with HMR support

The frontend follows a component-based architecture with:
- Page components in `client/src/pages/`
- Reusable UI components in `client/src/components/`
- shadcn/ui primitives in `client/src/components/ui/`
- Custom hooks in `client/src/hooks/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **HTTP Server**: Node.js native HTTP server
- **Session Management**: Cookie-based sessions with in-memory storage
- **API Design**: RESTful endpoints for game operations

Key API endpoints:
- `POST /api/game/start` - Initialize new game session
- `GET /api/drawings/:id` - Fetch drawing data by ID
- `POST /api/game/guess` - Submit a guess for the current drawing
- `POST /api/game/hint` - Request a hint (reveals 1-2 letters)
- `POST /api/game/skip` - Skip current drawing
- `POST /api/game/ai/start` - Start AI mode game session
- `GET /api/game/ai/status` - Get current AI game state
- `POST /api/game/ai/guess` - Submit guess in AI mode
- `POST /api/game/ai/skip` - Skip drawing in AI mode

### Routes
- `/` - Main game (Normal, Speed Round, Endless modes)
- `/ai` - Play Against AI mode
- `/docs` - Game documentation
- `/admin/doodle-docs-9x7k2m` - Drawings viewer (admin)

### Data Storage
- **Current**: In-memory storage using JavaScript Maps for game sessions
- **Schema Ready**: Drizzle ORM configured with PostgreSQL schema in `shared/schema.ts`
- **Database**: PostgreSQL support ready (requires DATABASE_URL environment variable)

The schema includes a users table and TypeScript interfaces for:
- Drawing (id, answer, hints, category, difficulty, pathData)
- GameState (currentRound, totalRounds, score, etc.)
- GuessResult (correct, answer, pointsEarned)

### Game Logic
- Drawings are pre-defined with SVG path data in `server/drawings.ts` (80+ drawings)
- Each game session tracks: drawing order, current index, score
- Session IDs generated randomly and stored in HTTP-only cookies
- Guess validation with case-insensitive matching
- **Multi-guess gameplay**: Players can guess unlimited times per drawing
- **Hint system**: Max 3 hints per round, reveals 1-2 letters each
- **Skip system**: Max 3 skips per game to skip difficult drawings
- **Scoring formula**: `max(100 - (attempts-1)*10 - hints*15, 10)` - rewards quick correct guesses

### Design System
- Uses Poppins/Nunito-style friendly typography
- Purple gradient primary color scheme
- Mobile-first responsive design
- Rounded corners and playful UI elements per `design_guidelines.md`

## External Dependencies

### Frontend Libraries
- **@tanstack/react-query**: Server state management and data fetching
- **framer-motion**: Animation library for smooth transitions
- **wouter**: Lightweight client-side routing
- **lucide-react**: Icon library
- **class-variance-authority**: Component variant styling
- **@radix-ui/***: Headless UI primitives for accessible components

### Backend Libraries
- **express**: Web server framework
- **cookie-parser**: Parse HTTP cookies for session management
- **drizzle-orm**: TypeScript ORM (configured for PostgreSQL)
- **zod**: Schema validation for API requests

### Database
- **PostgreSQL**: Configured via Drizzle ORM but currently using in-memory storage
- **connect-pg-simple**: Session store for PostgreSQL (available for future use)

### Build & Development
- **Vite**: Frontend build tool with React plugin
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development
- **drizzle-kit**: Database migration tooling