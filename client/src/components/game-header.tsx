import { Badge } from "@/components/ui/badge";
import { Trophy, Target, Medal } from "lucide-react";

interface GameHeaderProps {
  currentRound: number;
  totalRounds: number;
  score: number;
  highscore: any;
}

export function GameHeader({ currentRound, totalRounds, score, highscore }: GameHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
        <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent" data-testid="text-game-title">
          Doodle Guess
        </h1>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2" data-testid="display-round">
            <Target className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm font-semibold">
              Round <span className="text-primary" data-testid="text-current-round">{currentRound}</span>/<span data-testid="text-total-rounds">{totalRounds}</span>
            </span>
          </div>

          <Badge 
            variant="secondary" 
            className="flex items-center gap-1.5 px-3 py-1.5"
            data-testid="display-score"
          >
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span className="font-bold">{score}</span>
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1.5">
            <Medal className="w-4 h-4 text-yellow-500" />
            <span className="font-bold">{highscore}</span>
          </Badge>
        </div>
      </div>
    </header>
  );
}
