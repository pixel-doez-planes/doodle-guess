import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface GuessInputProps {
  onSubmit: (guess: string) => void;
  isSubmitting: boolean;
  disabled: boolean;
}

export function GuessInput({ onSubmit, isSubmitting, disabled }: GuessInputProps) {
  const [guess, setGuess] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.trim() && !isSubmitting && !disabled) {
      onSubmit(guess.trim());
      setGuess("");
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="w-full max-w-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex gap-3">
        <Input
          type="text"
          placeholder="Type your guess..."
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          disabled={isSubmitting || disabled}
          className="flex-1 text-lg py-6 px-6 rounded-full"
          data-testid="input-guess"
          autoComplete="off"
        />
        <Button
          type="submit"
          size="lg"
          disabled={!guess.trim() || isSubmitting || disabled}
          className="rounded-full px-6"
          data-testid="button-submit-guess"
        >
          {isSubmitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </Button>
      </div>
    </motion.form>
  );
}
