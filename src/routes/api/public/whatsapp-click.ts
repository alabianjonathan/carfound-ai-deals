import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  source: z.string().trim().max(40).default("floating_button"),
  page_path: z.string().trim().max(300).optional(),
  product_slug: z.string().trim().max(160).optional(),
  label: z.string().trim().max(120).optional(),
  referrer: z.string().trim().max(300).optional(),
});

export const Route = createFileRoute("/api/public/whatsapp-click")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const parsed = schema.safeParse(await request.json());
          if (!parsed.success) return new Response("Bad request", { status: 400 });
          const d = parsed.data;
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.from("whatsapp_clicks").insert({
            source: d.source,
            page_path: d.page_path ?? null,
            product_slug: d.product_slug ?? null,
            label: d.label ?? null,
            referrer: d.referrer ?? null,
          });
          if (error) console.error("whatsapp click insert failed", error.message);
        } catch (e) {
          console.error("whatsapp click handler failed", e);
        }
        return new Response(null, { status: 204 });
      },
    },
  },
});
