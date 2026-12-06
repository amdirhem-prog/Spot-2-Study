import express from "express";
import { z } from "zod";
import { supabase, createAuthClient } from "../lib/supabase.js";
import { requireUser } from "../middleware/requireUser.js";

export const router = express.Router();

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const Registration = z
  .object({
    username: z.string().trim().min(1),
    password: z.string().min(1),
    email: optionalText.pipe(z.string().email().optional()),
    phone_number: optionalText,
  })
  .refine((body) => body.email || body.phone_number, {
    message: "An email address or a phone number is required",
    path: ["email"],
  });

const SignIn = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

// POST /api/auth/register -> Supabase Auth account + users row with the same UUID
router.post("/register", async (req, res, next) => {
  const parse = Registration.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  const { username, password, email, phone_number } = parse.data;

  const lookups = [
    ["username", username, "Username is already taken"],
    ["email", email, "Email address is already registered"],
    ["phone_number", phone_number, "Phone number is already registered"],
  ].filter(([, value]) => value);
  for (const [column, value, message] of lookups) {
    const { data: existing, error } = await supabase
      .from("users")
      .select("user_id")
      .eq(column, value)
      .maybeSingle();
    if (error) return next(error);
    if (existing) return res.status(409).json({ error: message });
  }

  // Passwords live only in Supabase Auth, never in public.users.
  const { data: created, error: authError } = await supabase.auth.admin.createUser({
    email,
    phone: phone_number,
    password,
    email_confirm: Boolean(email),
    phone_confirm: Boolean(phone_number),
  });
  if (authError) {
    const status = authError.status && authError.status < 500 ? authError.status : 400;
    return res.status(status).json({ error: authError.message });
  }

  const { data: profile, error: insertError } = await supabase
    .from("users")
    .insert({ user_id: created.user.id, username, email: email ?? null, phone_number: phone_number ?? null })
    .select("*")
    .single();
  if (insertError) {
    await supabase.auth.admin.deleteUser(created.user.id);
    if (insertError.code === "23505") {
      return res.status(409).json({ error: "Username, email address, or phone number is already registered" });
    }
    return next(insertError);
  }

  return res.status(201).json({ user: profile });
});

// POST /api/auth/sign-in -> session tokens for the student with this username
router.post("/sign-in", async (req, res, next) => {
  const parse = SignIn.safeParse(req.body);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  const { username, password } = parse.data;
  const invalid = () => res.status(401).json({ error: "Invalid username or password" });

  const { data: profile, error } = await supabase
    .from("users")
    .select("*")
    .eq("username", username)
    .maybeSingle();
  if (error) return next(error);
  if (!profile) return invalid();

  const { data: account, error: accountError } = await supabase.auth.admin.getUserById(profile.user_id);
  if (accountError || !account?.user) return invalid();

  const credentials = account.user.email
    ? { email: account.user.email, password }
    : { phone: account.user.phone, password };
  const { data: signedIn, error: signInError } = await createAuthClient().auth.signInWithPassword(credentials);
  if (signInError || !signedIn?.session) return invalid();

  const { access_token, refresh_token, expires_at } = signedIn.session;
  return res.json({ access_token, refresh_token, expires_at, user: profile });
});

// POST /api/auth/sign-out -> ends the current session
router.post("/sign-out", requireUser, async (req, res) => {
  const { error } = await supabase.auth.admin.signOut(req.accessToken);
  if (error) return res.status(500).json({ error: error.message });
  return res.status(204).end();
});

// GET /api/auth/me -> the signed-in student's profile
router.get("/me", requireUser, (req, res) => res.json({ user: req.user }));
