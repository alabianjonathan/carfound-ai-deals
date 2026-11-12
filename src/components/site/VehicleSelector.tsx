import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown } from "lucide-react";
import type { VehicleMake, VehicleModel, VehicleSelection } from "@/lib/types";
import { getVehicleData } from "@/lib/catalog.functions";
import { useVehicle } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function useVehicleData(initial?: { makes: VehicleMake[]; models: VehicleModel[] }) {
  const fn = useServerFn(getVehicleData);
  return useQuery({
    queryKey: ["vehicle-data"],
    queryFn: () => fn(),
    staleTime: Infinity,
    ...(initial ? { initialData: initial } : {}),
  });
}

function SelectField({ label, value, onChange, disabled, children }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <label className="relative flex flex-1 flex-col gap-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="relative">
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "h-12 w-full appearance-none rounded-xl border border-input bg-background px-3.5 pr-9 text-sm font-semibold text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      </span>
    </label>
  );
}

export function VehicleSelector({
  initial,
  onSelect,
  onSelectionChange,
  submitLabel = "Find Accessories",
  layout = "row",
  autosave = true,
  className,
}: {
  initial?: { makes: VehicleMake[]; models: VehicleModel[] } | undefined;
  onSelect: (v: VehicleSelection) => void;
  onSelectionChange?: (v: VehicleSelection | null) => void;
  submitLabel?: string;
  layout?: "row" | "stack";
  autosave?: boolean;
  className?: string;
}) {
  const { data } = useVehicleData(initial);
  const { vehicle, setVehicle } = useVehicle();
  const [makeId, setMakeId] = useState("");
  const [modelId, setModelId] = useState("");
  const [year, setYear] = useState("");

  useEffect(() => {
    if (vehicle && !makeId) {
      setMakeId(vehicle.makeId);
      setModelId(vehicle.modelId);
      setYear(vehicle.year ? String(vehicle.year) : "");
    }
  }, [vehicle, makeId]);

  const makes = data?.makes ?? [];
  const models = useMemo(() => (data?.models ?? []).filter((m) => m.make_id === makeId), [data, makeId]);
  const model = models.find((m) => m.id === modelId);
  const years = useMemo(() => {
    if (!model) return [];
    const ys: number[] = [];
    for (let y = model.year_end; y >= model.year_start; y--) ys.push(y);
    return ys;
  }, [model]);

  useEffect(() => {
    if (!onSelectionChange) return;
    const make = makes.find(m => m.id === makeId);
    onSelectionChange(make && model ? { makeId: make.id, makeName: make.name, makeSlug: make.slug, modelId: model.id, modelName: model.name, modelSlug: model.slug, year: year ? Number(year) : null } : null);
  }, [makeId, model, year, makes, onSelectionChange]);

  const submit = () => {
    const make = makes.find((m) => m.id === makeId);
    if (!make || !model) return;
    const v: VehicleSelection = {
      makeId: make.id,
      makeName: make.name,
      makeSlug: make.slug,
      modelId: model.id,
      modelName: model.name,
      modelSlug: model.slug,
      year: year ? Number(year) : null,
    };
    if (autosave) setVehicle(v);
    onSelect(v);
  };

  return (
    <form
      className={cn("flex gap-3", layout === "row" ? "flex-col sm:flex-row sm:items-end" : "flex-col", className)}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <SelectField
        label="Make"
        value={makeId}
        onChange={(v) => {
          setMakeId(v);
          setModelId("");
          setYear("");
        }}
      >
        <option value="">Select make</option>
        {makes.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </SelectField>
      <SelectField
        label="Model"
        value={modelId}
        disabled={!makeId}
        onChange={(v) => {
          setModelId(v);
          setYear("");
        }}
      >
        <option value="">Select model</option>
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </SelectField>
      <SelectField label="Year" value={year} disabled={!modelId} onChange={setYear}>
        <option value="">Any year</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </SelectField>
      <Button type="submit" size="lg" disabled={!modelId} className={cn("h-12 shrink-0", layout === "row" && "sm:min-w-44")}>
        {submitLabel}
      </Button>
    </form>
  );
}
