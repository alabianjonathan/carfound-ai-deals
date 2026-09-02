import { useState } from "react";
import { formatNaira } from "@/lib/format";
import { cn } from "@/lib/utils";

export const BUDGET_PRESETS = [50_000, 100_000, 150_000, 250_000];

export function BudgetPicker({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  const isPreset = value != null && BUDGET_PRESETS.includes(value);
  const [custom, setCustom] = useState(value != null && !isPreset ? String(value) : "");
  const [customMode, setCustomMode] = useState(value != null && !isPreset);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {BUDGET_PRESETS.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => {
              setCustomMode(false);
              onChange(b);
            }}
            className={cn(
              "h-12 rounded-xl border text-sm font-bold transition-colors",
              value === b && !customMode ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-foreground/40",
            )}
          >
            {formatNaira(b)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setCustomMode(true)}
          className={cn("h-12 rounded-xl border text-sm font-bold transition-colors", customMode ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-foreground/40")}
        >
          Custom
        </button>
      </div>
      {customMode && (
        <label className="flex items-center gap-2 rounded-xl border border-input bg-background px-3 focus-within:border-primary">
          <span className="text-sm font-bold text-muted-foreground">₦</span>
          <input
            type="number"
            inputMode="numeric"
            min={5000}
            step={5000}
            value={custom}
            placeholder="Enter your budget"
            onChange={(e) => {
              setCustom(e.target.value);
              const n = Number(e.target.value);
              onChange(n >= 1000 ? n : null);
            }}
            className="h-12 w-full bg-transparent text-sm font-semibold outline-none"
          />
        </label>
      )}
    </div>
  );
}
