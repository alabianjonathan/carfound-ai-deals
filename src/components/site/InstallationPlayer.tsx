import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
export default function InstallationPlayer({ videoId, title, onClose, trigger }: { videoId: string; title: string; onClose: () => void; trigger: HTMLElement | null }) {
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="max-w-sm rounded-lg" onCloseAutoFocus={e => { e.preventDefault(); trigger?.focus(); }}>
      <DialogTitle className="pr-6">{title}</DialogTitle>
      <DialogDescription>Carfanzy installation · YouTube</DialogDescription>
      <iframe title={title} src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&rel=0`} className="aspect-[9/16] max-h-[65dvh] w-full rounded-md border-0" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    </DialogContent>
  </Dialog>;
}