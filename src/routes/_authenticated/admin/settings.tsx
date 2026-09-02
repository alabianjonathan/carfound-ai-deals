import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { getAdminSettings, saveSettings } from "@/lib/admin-cms.functions";
import { Panel } from "@/components/admin/AdminUi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: SettingsAdmin });

const GROUPS: { title: string; description: string; keys: string[] }[] = [
  { title: "Homepage", description: "Headline and section titles shown on the front page.", keys: ["hero_title", "hero_subtitle", "essentials_title", "seat_covers_title"] },
  { title: "Announcement bar", description: "Shown at the top of every page when not empty (e.g. 'Free delivery in Lagos this week').", keys: ["announcement"] },
  { title: "Contact", description: "Used for the WhatsApp order button and footer.", keys: ["whatsapp_number", "contact_email", "footer_text"] },
];

function SettingsAdmin() {
  const qc = useQueryClient();
  const get = useServerFn(getAdminSettings);
  const save = useServerFn(saveSettings);
  const { data } = useQuery({ queryKey: ["admin-settings"], queryFn: () => get() });
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    if (data) setValues(Object.fromEntries(data.map((s) => [s.key, s.value])));
  }, [data]);
  const labels = Object.fromEntries((data ?? []).map((s) => [s.key, s.label ?? s.key]));
  const mut = useMutation({
    mutationFn: () => save({ data: { values } }),
    onSuccess: () => {
      toast.success("Settings saved");
      void qc.invalidateQueries({ queryKey: ["admin-settings"] });
      void qc.invalidateQueries({ queryKey: ["site-settings"] });
      void qc.invalidateQueries({ queryKey: ["home"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });
  const long = (k: string) => /subtitle|announcement|footer_text/.test(k);

  return (
    <form
      className="mx-auto max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        mut.mutate();
      }}
    >
      {GROUPS.map((g) => (
        <Panel key={g.title} title={g.title} description={g.description}>
          <div className="space-y-4">
            {g.keys.map((k) => (
              <div key={k}>
                <Label htmlFor={k}>{labels[k] ?? k}</Label>
                {long(k) ? (
                  <Textarea id={k} rows={2} value={values[k] ?? ""} onChange={(e) => setValues({ ...values, [k]: e.target.value })} className="mt-1 rounded-lg" />
                ) : (
                  <Input id={k} value={values[k] ?? ""} onChange={(e) => setValues({ ...values, [k]: e.target.value })} className="mt-1 rounded-lg" />
                )}
              </div>
            ))}
          </div>
        </Panel>
      ))}
      <div className="sticky bottom-4 flex justify-end">
        <Button type="submit" className="h-11 px-6 font-bold shadow-panel" disabled={mut.isPending || !data}>
          {mut.isPending ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}
