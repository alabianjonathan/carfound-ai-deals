import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const EXAMPLE_PROMPTS = [
  "Best accessories for my Toyota Camry",
  "I just bought a car, what do I need?",
  "I just bought a Lexus RX350",
  "Upgrade my Corolla interior under ₦150,000",
  "What safety accessories do I need?",
  "Accessories for my Bolt car",
];

export function AiPromptBox({ initial = "", autoFocus, className, compact }: { initial?: string; autoFocus?: boolean; className?: string; compact?: boolean }) {
  const [value, setValue] = useState(initial);
  const navigate = useNavigate();
  const go = (q: string) => {
    const t = q.trim();
    if (!t) return;
    void navigate({ to: "/assistant", search: { q: t } });
  };
  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(value);
        }}
        className="surface-panel flex flex-col gap-3 p-3 focus-within:border-primary/50 sm:flex-row sm:items-end"
      >
        <label className="flex flex-1 items-start gap-3 px-1 pt-1">
          <Sparkles className="mt-2.5 size-5 shrink-0 text-primary" />
          <textarea
            value={value}
            autoFocus={autoFocus}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                go(value);
              }
            }}
            rows={compact ? 1 : 2}
            maxLength={500}
            placeholder="I drive a 2020 Toyota Camry and have ₦100,000. What accessories should I buy?"
            className="min-h-11 w-full resize-none bg-transparent pt-2 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/80 sm:text-[15px]"
            aria-label="Ask the AI shopping assistant"
          />
        </label>
        <Button type="submit" size="lg" className="h-11 shrink-0 sm:h-12" disabled={!value.trim()}>
          Ask AI <ArrowRight className="size-4" />
        </Button>
      </form>
      {!compact && (
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.map((p) => (
            <button key={p} type="button" onClick={() => go(p)} className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 py-2 text-xs font-medium text-foreground/75 transition-colors hover:border-primary hover:text-primary sm:min-h-9 sm:px-3 sm:py-1.5">
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
