import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, X, ArrowRight, Flag, SkipForward } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FeedbackOverlayProps {
  show: boolean;
  correct: boolean;
  answer: string;
  pointsEarned: number;
  onNext: () => void;
  isLastRound: boolean;
  message?: string;
  isSkip?: boolean;
}

export function FeedbackOverlay({
  show,
  correct,
  answer,
  pointsEarned,
  onNext,
  isLastRound,
  message,
  isSkip = false,
}: FeedbackOverlayProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <Card className={`w-full max-w-sm overflow-visible ${
              correct 
                ? "border-green-500/50 dark:border-green-400/50" 
                : isSkip 
                  ? "border-yellow-500/50 dark:border-yellow-400/50"
                  : "border-red-500/50 dark:border-red-400/50"
            }`}>
              <CardContent className="p-6 text-center space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: "spring", damping: 10 }}
                  className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
                    correct 
                      ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" 
                      : isSkip
                        ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                        : "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
                  }`}
                >
                  {correct ? (
                    <Check className="w-8 h-8" />
                  ) : isSkip ? (
                    <SkipForward className="w-8 h-8" />
                  ) : (
                    <X className="w-8 h-8" />
                  )}
                </motion.div>

                <div>
                  <h2 
                  className={`text-2xl font-bold mb-1 ${
                    correct 
                      ? "text-green-600 dark:text-green-400" 
                      : isSkip
                        ? "text-yellow-600 dark:text-yellow-400"
                        : "text-red-600 dark:text-red-400"
                  }`}
                  data-testid="text-feedback-result"
                >
                    {message || (correct ? "Correct!" : isSkip ? "Skipped!" : "Not quite!")}
                  </h2>
                  
                  <p className="text-muted-foreground">
                    The answer was{" "}
                    <span className="font-semibold text-foreground" data-testid="text-correct-answer">"{answer}"</span>
                  </p>
                </div>

                {correct && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-1 text-lg font-bold text-green-600 dark:text-green-400"
                    data-testid="text-points-earned"
                  >
                    +{pointsEarned} points
                  </motion.div>
                )}

                <Button
                  size="lg"
                  onClick={onNext}
                  className="w-full text-lg py-6 rounded-xl"
                  data-testid="button-next-round"
                >
                  {isLastRound ? (
                    <>
                      <Flag className="w-5 h-5 mr-2" />
                      See Results
                    </>
                  ) : (
                    <>
                      Next Drawing
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
