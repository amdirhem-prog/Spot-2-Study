import { createContext, useCallback, useContext, useState } from "react";
import { API_BASE } from "./apiBase.js";

// The session (Supabase access token from POST /api/auth/sign-in) is kept in localStorage so
// students stay signed in across page loads. API keys never reach the browser; the Vite proxy adds x-api-key.
const STORAGE_KEY = "spot2study.session";
const AuthContext = createContext(null);

// Storage can be blocked by browser settings; the app still works, the session just isn't kept.
function writeStorage(value) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable.
  }
}

function loadSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (session?.access_token && session.expires_at * 1000 > Date.now()) return session;
  } catch {
    // Ignore unreadable or unavailable storage.
  }
  writeStorage(null);
  return null;
}

// Turns an API error body ({ error: "..." } or a zod flatten() object) into one readable message.
export function apiErrorMessage(body, fallback) {
  const error = body?.error;
  if (typeof error === "string") return error;
  const messages = [...(error?.formErrors ?? []), ...Object.values(error?.fieldErrors ?? {}).flat()];
  return messages.length ? messages.join(" ") : fallback;
}

async function requestJson(method, path, body, token) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  return { response, data };
}

function postJson(path, body, token) {
  return requestJson("POST", path, body, token);
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const saveSession = useCallback((next) => {
    writeStorage(next);
    setSession(next);
  }, []);

  const signIn = useCallback(
    async (username, password) => {
      const { response, data } = await postJson("/api/auth/sign-in", { username, password });
      if (!response.ok) throw new Error(apiErrorMessage(data, `Could not sign in (${response.status})`));
      saveSession({ access_token: data.access_token, expires_at: data.expires_at, user: data.user });
    },
    [saveSession]
  );

  const register = useCallback(
    async (fields) => {
      const { response, data } = await postJson("/api/auth/register", fields);
      if (!response.ok) throw new Error(apiErrorMessage(data, `Could not register (${response.status})`));
      try {
        await signIn(fields.username, fields.password);
      } catch (err) {
        throw new Error(
          `Your account was created, but signing in failed: ${err.message} Try signing in again from the Sign in page.`
        );
      }
    },
    [signIn]
  );

  const signOut = useCallback(async () => {
    const token = session?.access_token;
    saveSession(null);
    if (token) await postJson("/api/auth/sign-out", {}, token).catch(() => {});
  }, [session, saveSession]);

  // Called when the API rejects the stored token (expired or signed out elsewhere).
  const clearSession = useCallback(() => saveSession(null), [saveSession]);

  return (
    <AuthContext.Provider value={{ session, signIn, register, signOut, clearSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export { postJson, requestJson };
