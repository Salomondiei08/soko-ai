"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TextWordFlipProps extends Omit<
  React.ComponentPropsWithoutRef<"span">,
  "children"
> {
  /** Words / phrases to cycle through. */
  words: string[];
  /** Hold time per word before flipping, in milliseconds. */
  duration?: number;
  /** Pause the cycle. */
  paused?: boolean;
}

const DEFAULT_WORDS = ["better", "modern", "beautiful", "awesome"] as const;

export function TextWordFlip({
  words: wordsProp,
  duration = 2000,
  paused = false,
  className,
  ...props
}: TextWordFlipProps) {
  const words = React.useMemo(() => {
    const cleaned = (wordsProp ?? [...DEFAULT_WORDS])
      .map((word) => word.trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : [...DEFAULT_WORDS];
  }, [wordsProp]);

  const [index, setIndex] = React.useState(0);
  const [isAnimating, setIsAnimating] = React.useState(false);
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (paused || reduceMotion || isAnimating || words.length <= 1) return;

    const hold = Math.max(600, duration);
    const timeoutId = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % words.length);
      setIsAnimating(true);
    }, hold);

    return () => window.clearTimeout(timeoutId);
  }, [duration, isAnimating, paused, reduceMotion, words.length]);

  const safeIndex = index % words.length;
  const currentWord = words[safeIndex] ?? "";

  if (reduceMotion) {
    return (
      <span
        className={cn("inline-block relative text-left", className)}
        {...props}
      >
        {currentWord}
      </span>
    );
  }

  return (
    <span
      className={cn("inline-block relative text-left", className)}
      {...props}
    >
      <AnimatePresence
        initial={false}
        onExitComplete={() => setIsAnimating(false)}
      >
        <motion.span
          key={currentWord}
          className="inline-block whitespace-nowrap"
          initial={{ opacity: 0, y: "0.3em", filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{
            opacity: 0,
            y: "-0.28em",
            filter: "blur(4px)",
            position: "absolute",
            left: 0,
          }}
          transition={{ duration: 0.46, ease: [0.22, 0.76, 0.18, 1] }}
        >
          {currentWord}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default TextWordFlip;
