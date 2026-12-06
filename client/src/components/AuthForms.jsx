import { useState } from "react";
import { useAuth } from "../auth.jsx";
import { navigate } from "../navigation.js";

// Where to go after signing in: the page that sent the student here, or Search.
function returnTo() {
  return window.history.state?.returnTo ?? "/";
}

function switchForm(event, path) {
  event.preventDefault();
  navigate(path, { returnTo: returnTo() }, { replace: true });
}

function useSubmit(action) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await action(new FormData(event.currentTarget));
      navigate(returnTo(), null, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return { error, busy, onSubmit };
}

export function SignInForm() {
  const { signIn } = useAuth();
  const { error, busy, onSubmit } = useSubmit((form) => signIn(form.get("username").trim(), form.get("password")));
  return (
    <section className="view auth-view">
      <h2>Sign in</h2>
      <form className="auth-form" onSubmit={onSubmit}>
        <label>
          Username
          <input name="username" autoComplete="username" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p className="message error" role="alert">{error}</p>}
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p>
        New to Spot 2 Study?{" "}
        <a href="/register" onClick={(event) => switchForm(event, "/register")}>
          Register
        </a>
      </p>
    </section>
  );
}

export function RegisterForm() {
  const { register } = useAuth();
  const { error, busy, onSubmit } = useSubmit((form) => {
    const fields = {
      username: form.get("username").trim(),
      password: form.get("password"),
      email: form.get("email").trim(),
      phone_number: form.get("phone_number").trim(),
    };
    if (!fields.email && !fields.phone_number) throw new Error("Enter an email address or a phone number.");
    return register(fields);
  });
  return (
    <section className="view auth-view">
      <h2>Register</h2>
      <form className="auth-form" onSubmit={onSubmit}>
        <label>
          Username
          <input name="username" autoComplete="username" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="new-password" minLength={6} required />
        </label>
        <p className="form-hint">Enter an email address, a phone number, or both.</p>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" />
        </label>
        <label>
          Phone number
          <input name="phone_number" type="tel" autoComplete="tel" />
        </label>
        {error && <p className="message error" role="alert">{error}</p>}
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? "Registering…" : "Register"}
        </button>
      </form>
      <p>
        Already have an account?{" "}
        <a href="/sign-in" onClick={(event) => switchForm(event, "/sign-in")}>
          Sign in
        </a>
      </p>
    </section>
  );
}
