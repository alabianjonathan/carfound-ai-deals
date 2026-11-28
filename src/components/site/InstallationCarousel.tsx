import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import type { InstallationView } from "@/lib/installations";
import { Button } from "@/components/ui/button";

export function InstallationCarousel({ rows }: { rows: InstallationView[] }) {
  const images = rows.filter(r => r.is_visible && r.cover_image).slice(0, 4);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % images.length), 6000);
    return () => clearInterval(timer);
  }, [paused, images.length]);
  const row = images[index] ?? images[0];
  if (!row) return null;
  return <figure className="min-w-0">
    <Link to="/installations" className="block h-44 overflow-hidden rounded-lg bg-muted sm:aspect-[4/3] sm:h-auto">
      <img src={row.cover_image ?? ""} alt={row.cover_alt || row.title || "Real Carfanzy installation"} width={720} height={540} className="size-full object-cover" decoding="async" fetchPriority="high" />
    </Link>
    <figcaption className="mt-3 flex items-center justify-between gap-3"><Link to="/installations" className="text-sm font-semibold">{row.title || "Real Carfanzy installation"}</Link><div className="flex shrink-0 gap-1">
      <Button size="icon" variant="ghost" title="Previous installation" aria-label="Previous installation" onClick={() => {setPaused(true); setIndex(i => (i - 1 + images.length) % images.length);}}><ArrowLeft /></Button>
      <Button size="icon" variant="ghost" title={paused ? "Play slideshow" : "Pause slideshow"} aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(v => !v)}>{paused ? <Play /> : <Pause />}</Button>
      <Button size="icon" variant="ghost" title="Next installation" aria-label="Next installation" onClick={() => {setPaused(true); setIndex(i => (i + 1) % images.length);}}><ArrowRight /></Button>
    </div></figcaption>
  </figure>;
}