import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Star, RotateCcw, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface GameResultsProps {
  score: number;
  totalRounds: number;
  onPlayAgain: () => void;
}

export function GameResults({ score, totalRounds, onPlayAgain }: GameResultsProps) {
  const maxScore = totalRounds * 10;
  const percentage = Math.round((score / maxScore) * 100);
  
  const getMessage = () => {
    if (percentage === 100) return { text: "Perfect Score!", icon: <Sparkles className="w-8 h-8" /> };
    if (percentage >= 80) return { text: "Amazing!", icon: <Trophy className="w-8 h-8" /> };
    if (percentage >= 60) return { text: "Great job!", icon: <Star className="w-8 h-8" /> };
    if (percentage >= 40) return { text: "Good effort!", icon: <Star className="w-8 h-8" /> };
    return { text: "Keep practicing!", icon: <Star className="w-8 h-8" /> };
  };

  const message = getMessage();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <Card className="overflow-visible">
          <CardContent className="p-8 text-center space-y-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", damping: 10 }}
              className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white"
            >
              {message.icon}
            </motion.div>

            <div>
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent mb-2"
                data-testid="text-result-message"
              >
                {message.text}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-muted-foreground"
              >
                Game Complete
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="py-6 px-4 rounded-2xl bg-muted/50"
            >
              <div className="text-5xl font-bold mb-2" data-testid="text-final-score">
                {score}
              </div>
              <div className="text-muted-foreground">
                out of {maxScore} points
              </div>
              <div className="mt-4 w-full bg-muted rounded-full h-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ delay: 0.7, duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full"
                />
              </div>
              <div className="mt-2 text-sm text-muted-foreground" data-testid="text-accuracy">
                {percentage}% accuracy
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Button
                size="lg"
                onClick={onPlayAgain}
                className="w-full text-lg py-6 rounded-xl"
                data-testid="button-play-again"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Play Again
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
