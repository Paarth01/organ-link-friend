// Server-function auth for the external Supabase project the app signs in with.
// The generated src/integrations/supabase/auth-* files target the Lovable Cloud project,
// whose client never holds a session in this app, so they cannot protect these calls.
import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { supabase } from "./client";

export const requireExternalAuth = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(async ({ next }) => {
    const header = getRequestHeader("authorization") ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) throw new Error("Please sign in to use the AI Match Assistant.");

    const { data, error } = await supabase.auth.getClaims(token);
    if (error || !data?.claims?.sub) throw new Error("Your session has expired. Please sign in again.");

    return next({ context: { userId: data.claims.sub } });
  });
