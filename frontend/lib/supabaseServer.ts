import { createClient } from "@supabase/supabase-js";

const rawUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://pltoiwvvejlvbqojxdbm.supabase.co";
const supabaseUrl = rawUrl.split("/rest/v1")[0].replace(/\/+$/, "");

// Service role key for server-side Next.js route handlers (bypasses RLS)
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsdG9pd3Z2ZWpsdmJxb2p4ZGJtIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5MzQyODM1OSwiZXhwIjoyMTA5MDA0MzU5fQ.VRK7UcKgnqsYPyWYQL3_88fCfPlimLzcK97SVNJ2SjU";

export const supabaseServer = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

