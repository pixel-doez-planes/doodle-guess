import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pencil, Sparkles, Target, Trophy, Loader2, PenTool } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

interface StartScreenProps {
  onStart: () => void;
  onSpeedStart: () => void;
  onEndlessStart: () => void
  isLoading: boolean;
}

export function StartScreen({ onStart, onSpeedStart, onEndlessStart, isLoading }: StartScreenProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <div className="flex items-center justify-center gap-3 mb-4">
          <motion.div
            animate={{ rotate: [0, -10, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <Pencil className="w-12 h-12 text-primary" />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Gartic.io (Solo Edition)
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-md mx-auto">
          Can you guess what each doodle represents? Test your guessing skills!
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="w-full max-w-md"
      >
        <Card className="overflow-visible">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <FeatureItem
                icon={<Target className="w-5 h-5" />}
                title="10 Rounds"
                description="Guess your way through 10 unique doodles"
                testId="rounds"
              />
              <FeatureItem
                icon={<Sparkles className="w-5 h-5" />}
                title="Earn Points"
                description="Score 10 points for each correct guess"
                testId="points"
              />
              <FeatureItem
                icon={<Trophy className="w-5 h-5" />}
                title="Beat Your Best"
                description="Challenge yourself to get a perfect score"
                testId="challenge"
              />
            </div>

            <Button
              size="lg"
              onClick={onStart}
              disabled={isLoading}
              className="w-full text-lg py-6 rounded-xl"
              data-testid="button-start-game"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                "Start Game"
              )}
            </Button>
            <Button
              size="lg"
              onClick={onSpeedStart}
              disabled={isLoading}
              variant="secondary"
              className="w-full text-lg py-6 rounded-xl"
              data-testid="button-speed-round"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                "Speed Round (20 rounds, 20s each)"
              )}
            </Button>
            {/* Endless Mode */}
            <Button
              variant="outline"
              size="lg"
              className="w-full text-lg py-6 rounded-xl bg-muted/50 hover:bg-muted"
              data-testid="button-endless-mode"
              onClick={onEndlessStart}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Starting...
                </>
              ) : (
                "Endless Mode"
              )}
            </Button>

            
              <Button
                variant="outline"
                size="lg"
                className="w-full text-lg py-6 rounded-xl bg-muted/50 hover:bg-muted"
                data-testid="button-create-drawing"
              >
                <PenTool className="w-5 h-5 mr-2" />
                Create a Drawing (Coming Soon)
              </Button>
          </CardContent>
        </Card>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6 text-sm text-muted-foreground"
      >
        A solo Gartic Phone-inspired game
      </motion.p>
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
    <div className="flex items-start gap-3" data-testid={`feature-${testId}`}>
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold" data-testid={`text-feature-title-${testId}`}>{title}</h3>
        <p className="text-sm text-muted-foreground" data-testid={`text-feature-desc-${testId}`}>{description}</p>
      </div>
    </div>
  );
}
