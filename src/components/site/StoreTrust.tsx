import { Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Wrench } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { installationsQuery } from "@/lib/installations-query";

export function StoreTrust() {
  const { data } = useSuspenseQuery(installationsQuery);
  return <div className="mt-4 space-y-3 border-l-2 border-primary pl-4 text-sm">
    <p className="flex gap-2"><MapPin className="size-4 shrink-0 text-primary" /><span><strong>Visit our physical Ikeja store</strong><br />98 Awolowo Way, Ikeja (Opposite MAN House, Adjacent SLOT HQ), Lagos.</span></p>
    <p className="flex gap-2"><ShieldCheck className="size-4 shrink-0 text-primary" /><span>Reserve online, inspect the product and pay at the store.</span></p>
    <p className="flex gap-2"><Wrench className="size-4 shrink-0 text-primary" /><Link to="/installations" className="font-semibold text-primary underline">{data.length} real installations in our gallery</Link></p>
  </div>;
}