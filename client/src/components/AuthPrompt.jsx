import { navigate } from "../navigation.js";

function goToAuth(event, path) {
  event.preventDefault();
  navigate(path, { returnTo: window.location.pathname });
}

// "Sign in or register to <action>." with links that return to the current page afterwards.
export default function AuthPrompt({ action, className = "signin-prompt" }) {
  return (
    <p className={className}>
      <a href="/sign-in" onClick={(event) => goToAuth(event, "/sign-in")}>
        Sign in
      </a>{" "}
      or{" "}
      <a href="/register" onClick={(event) => goToAuth(event, "/register")}>
        register
      </a>{" "}
      to {action}.
    </p>
  );
}
