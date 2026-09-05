import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const EXAMPLE_PROMPTS = [
  "Best accessories for my Toyota Highlander",
  "I just bought a Lexus RX350",
  "Upgrade my Camry interior under ₦150,000",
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
    <div className={cn("group relative w-full", className)}>
      {/* Soft glow that brightens on focus */}
      <div aria-hidden className="pointer-events-none absolute -inset-1 -z-10 rounded-[32px] bg-gradient-to-r from-primary-soft to-primary/10 opacity-40 blur-xl transition-opacity duration-500 group-focus-within:opacity-90" />
      <div className="rounded-[28px] border border-border/70 bg-card p-2 shadow-elegant sm:p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(value);
          }}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <label className="flex w-full flex-1 items-center gap-3 px-3 sm:px-4">
            <Sparkles className="size-6 shrink-0 text-primary" />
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
              rows={1}
              maxLength={500}
              placeholder="I drive a 2020 Toyota Camry and have ₦100,000. What accessories should I buy?"
              className="min-h-12 w-full resize-none bg-transparent py-3.5 text-sm font-medium leading-relaxed outline-none placeholder:text-muted-foreground/70 sm:text-base"
              aria-label="Ask the AI shopping assistant"
            />
          </label>
          <Button type="submit" size="lg" className="group/btn h-12 w-full shrink-0 rounded-2xl px-8 font-bold shadow-lg shadow-primary/25 sm:h-14 sm:w-auto" disabled={!value.trim()}>
            Ask AI <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </form>
        {!compact && (
          <div className="mt-2 flex flex-wrap gap-2 border-t border-border/60 px-3 pb-2 pt-4 sm:px-4 sm:pb-3 sm:pt-5">
            {EXAMPLE_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => go(p)}
                className="inline-flex min-h-10 items-center rounded-full border border-border/70 bg-muted/60 px-4 py-2 text-xs font-medium text-foreground/75 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary-soft hover:text-primary sm:text-sm"
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
