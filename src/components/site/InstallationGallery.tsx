import { lazy, Suspense, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ImageIcon, MessageCircle, Play, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { installationMessage, installationPlatform, trackInstallation, youtubeId, type InstallationView } from "@/lib/installations";
import { effectivePrice, formatNaira } from "@/lib/format";
import { BUSINESS } from "@/lib/seo";
import { trackWhatsAppClick } from "@/lib/whatsapp-track";
import { visibleInstallations } from "@/lib/installation-presentation";

const Player = lazy(() => import("./InstallationPlayer"));
export function InstallationGallery({ rows, compact = false }: { rows: InstallationView[]; compact?: boolean }) {
  const [active, setActive] = useState<{ id: string; title: string } | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [pages, setPages] = useState(1);
  const shown = compact ? rows : visibleInstallations(rows, pages);
  return <>
    <div className={compact ? "flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 md:grid md:grid-cols-3 md:overflow-visible" : "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"}>
      {shown.map(row => {
        const platform = installationPlatform(row.source_url);
        const videoId = youtubeId(row.youtube_url) ?? youtubeId(row.source_url);
        const title = row.title || "Carfanzy installation";
        return <article key={row.id} data-installation-id={row.id} className={compact ? "w-[72vw] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none" : "min-w-0 overflow-hidden rounded-lg border border-border bg-card"}>
          <div className={`relative mx-auto aspect-[9/16] w-full overflow-hidden bg-muted ${compact ? "max-w-[220px] rounded-lg border border-border" : ""}`}>
            {row.cover_image ? <img src={row.cover_image} srcSet={row.cover_small ? `${row.cover_small} 360w, ${row.cover_image} 720w` : undefined} sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 360px" alt={row.cover_alt || title} width={720} height={1280} loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-muted-foreground"><ImageIcon className="size-8" aria-hidden /><span className="text-base">Video cover not yet supplied</span></div>}
            <span className="absolute left-3 top-3 rounded bg-background/95 px-2 py-1 text-xs font-bold">{platform}</span>
          </div>
          <div className={compact ? "" : "p-5"}>
          <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold text-muted-foreground">{row.category && <span>{row.category}</span>}{row.vehicle_model && <span>· {row.vehicle_model}{row.vehicle_year ? ` ${row.vehicle_year}` : ""}</span>}</div>
          <h3 className="mt-1 text-base font-extrabold">{title}</h3>
          {row.description && <p className="mt-2 text-base leading-7 text-muted-foreground">{row.description}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {videoId ? <Button variant="outline" onClick={e => { trigger.current = e.currentTarget; trackInstallation("installation_video_click", row.id); trackInstallation("installation_playback_request", row.id); setActive({ id: videoId, title }); }}><Play className="size-4" /> Play video</Button> : <Button asChild variant="outline"><a href={row.source_url} target="_blank" rel="noopener noreferrer" onClick={() => trackInstallation("installation_video_click", row.id)}><Play className="size-4" /> Watch on {platform}</a></Button>}
            {videoId && <Button asChild variant="ghost" size="sm"><a href={row.source_url} target="_blank" rel="noopener noreferrer" onClick={() => trackInstallation("installation_video_click", row.id)} aria-label={`Original post: ${title}`}><ExternalLink className="size-4" /> Original post</a></Button>}
          </div>
          {!!row.products.length && <div className="mt-4 border-t border-border pt-3"><h4 className="text-sm font-bold">Shop these products</h4><ul className="mt-2 space-y-2">{row.products.map(p => <li key={p.id}><Link to="/product/$slug" params={{ slug: p.slug }} className="flex items-start justify-between gap-2 text-sm hover:text-primary" onClick={() => trackInstallation("installation_product_click", row.id, p.id)}><span>{p.name} <ArrowRight className="inline size-3" /></span><span className="shrink-0 font-bold">{formatNaira(effectivePrice(p))}</span></Link></li>)}</ul></div>}
          <Button asChild variant="ghost" className="mt-2 px-0 text-primary"><a href={`https://wa.me/${BUSINESS.telephone.replace(/\D/g, "")}?text=${encodeURIComponent(installationMessage(row))}`} target="_blank" rel="noopener noreferrer" onClick={() => { trackInstallation("installation_upgrade_click", row.id); trackWhatsAppClick({ source: "installation", label: row.id }); }}><MessageCircle className="size-4" /> Get this upgrade</a></Button>
          </div>
        </article>;
      })}
    </div>
    {!compact && shown.length < rows.length && <div className="mt-10 flex flex-col items-center gap-3"><p aria-live="polite" className="text-base text-muted-foreground">{shown.length} of {rows.length} installations</p><Button variant="outline" size="lg" className="rounded-lg" onClick={() => setPages(p => p + 1)}>Show more installations <ArrowRight aria-hidden /></Button></div>}
    {active && <Suspense fallback={<p role="status" className="text-sm">Opening video…</p>}><Player videoId={active.id} title={active.title} onClose={() => setActive(null)} trigger={trigger.current} /></Suspense>}
  </>;
}