import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { staticClient } from "./static-db.server";

/** Same shape as the old privileged client; reads come from files and writes are no-ops. */
export const supabaseAdmin = staticClient<SupabaseClient<Database>>();
