import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pencil, Sparkles, Target, Trophy, Loader2, Bot } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

interface StartScreenProps {
  onStart: () => void;
  onSpeedStart: () => void;
  onEndlessStart: () => void;
  onAIStart: () => void;
  isLoading: boolean;
}

export function StartScreen({ onStart, onSpeedStart, onEndlessStart, onAIStart, isLoading }: StartScreenProps) {
  return (
    <div className="h-screen bg-background flex flex-col items-center justify-center px-4 py-4 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-4"
      >
        <div className="flex items-center justify-center gap-2 mb-2">
          <motion.div
            animate={{ rotate: [0, -10, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <Pencil className="w-10 h-10 text-primary" />
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-bold">
            Gartic Phone (Solo)
          </h1>
        </div>
        <p className="text-muted-foreground max-w-md mx-auto">
          Can you guess what each drawing represents?
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-md"
      >
        <Card className="overflow-visible">
          <CardContent className="p-4 space-y-4">
            <div className="space-y-3">
              <FeatureItem
                icon={<Target className="w-4 h-4" />}
                title="10 Rounds"
                description="Guess your way through unique doodles"
                testId="rounds"
              />
              <FeatureItem
                icon={<Sparkles className="w-4 h-4" />}
                title="Earn Points"
                description="Score based on speed and accuracy"
                testId="points"
              />
              <FeatureItem
                icon={<Trophy className="w-4 h-4" />}
                title="Beat Your Best"
                description="Challenge yourself for a perfect score"
                testId="challenge"
              />
            </div>

            <Button
              onClick={onStart}
              disabled={isLoading}
              className="w-full rounded-lg"
              data-testid="button-start-game"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                "Normal Mode (10 rounds)"
              )}
            </Button>
            <Button
              onClick={onSpeedStart}
              disabled={isLoading}
              variant="secondary"
              className="w-full rounded-lg"
              data-testid="button-speed-round"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                "Speed Round (20 rounds, 20s)"
              )}
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-lg"
              data-testid="button-endless-mode"
              onClick={onEndlessStart}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                "Endless Mode"
              )}
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-lg bg-gradient-to-r from-purple-500/10 to-blue-500/10"
              data-testid="button-ai-mode"
              onClick={onAIStart}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  AI Guesses Your Drawing
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-4 text-xs text-muted-foreground"
      >
        A solo Gartic Phone-inspired game
      </motion.p>
      <a href="https://github.com/pixel-doez-planes/doodle-guess/" className="mt-4 text-xs text-muted-foreground">
        GitHub
      </a>
    </div>
  );
}

function FeatureItem({ 
  icon, 
  title, 
  description,
  testId 
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  testId: string;
}) {
  return (
    <div className="flex items-center gap-2" data-testid={`feature-${testId}`}>
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-semibold" data-testid={`text-feature-title-${testId}`}>{title}</h3>
        <p className="text-xs text-muted-foreground" data-testid={`text-feature-desc-${testId}`}>{description}</p>
      </div>
    </div>
  );
}
