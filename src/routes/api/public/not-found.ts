import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  path: z.string().trim().min(1).max(400),
  referrer: z.string().trim().max(400).optional(),
});

export const Route = createFileRoute("/api/public/not-found")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const parsed = schema.safeParse(await request.json());
          if (!parsed.success) return new Response("Bad request", { status: 400 });
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.from("not_found_hits").insert({
            path: parsed.data.path,
            referrer: parsed.data.referrer ?? null,
            user_agent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
          });
          if (error) console.error("not-found insert failed", error.message);
        } catch (e) {
          console.error("not-found handler failed", e);
        }
        return new Response(null, { status: 204 });
      },
    },
  },
});
