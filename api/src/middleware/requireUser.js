import { supabase } from "../lib/supabase.js";

export function bearerToken(req) {
  const match = /^Bearer (.+)$/.exec(req.header("authorization") || "");
  return match ? match[1] : null;
}

// Requires a signed-in student. Sets req.user to their users row; routes must use
// req.user.user_id and never a user_id from the request body.
export async function requireUser(req, res, next) {
  const token = bearerToken(req);
  if (!token) return res.status(401).json({ error: "Sign in required" });

  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData?.user) {
    return res.status(401).json({ error: "Session is invalid or expired" });
  }

  const { data: profile, error } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", authData.user.id)
    .maybeSingle();
  if (error) return next(error);
  if (!profile) return res.status(401).json({ error: "No profile for this account" });

  req.user = profile;
  req.accessToken = token;
  return next();
}
