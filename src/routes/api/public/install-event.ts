import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { INSTALL_EVENTS } from "@/lib/install-track";

const schema = z.object({
  event: z.enum(INSTALL_EVENTS),
  platform: z.enum(["ios", "android", "other"]).optional(),
  page_path: z.string().trim().max(300).optional(),
});

export const Route = createFileRoute("/api/public/install-event")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const parsed = schema.safeParse(await request.json());
          if (!parsed.success) return new Response("Bad request", { status: 400 });
          const d = parsed.data;
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.from("install_banner_events").insert({
            event: d.event,
            platform: d.platform ?? null,
            page_path: d.page_path ?? null,
          });
          if (error) console.error("install event insert failed", error.message);
        } catch (e) {
          console.error("install event handler failed", e);
        }
        return new Response(null, { status: 204 });
      },
    },
  },
});
