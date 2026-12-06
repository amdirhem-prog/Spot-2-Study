import { useState } from "react";
import { useAuth } from "../auth.jsx";
import { useFavorites } from "../favorites.jsx";
import AuthPrompt from "./AuthPrompt.jsx";

// Save / unsave control for a study location (T-10.2). Visitors get a sign-in prompt instead.
export default function FavoriteButton({ locationId, locationName }) {
  const { session } = useAuth();
  const { favorites, isSaved, toggle } = useFavorites();
  const [promptShown, setPromptShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const saved = Boolean(session) && isSaved(locationId);
  const loading = Boolean(session) && favorites === undefined;

  async function onClick() {
    setError("");
    if (!session) return setPromptShown(true);
    setBusy(true);
    try {
      await toggle(locationId);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <div className="favorite">
      <button
        type="button"
        className={saved ? "favorite-button saved" : "favorite-button"}
        aria-pressed={saved}
        aria-label={`${saved ? "Remove" : "Save"} ${locationName} ${saved ? "from" : "to"} favorites`}
        disabled={busy || loading}
        onClick={onClick}
      >
        <span aria-hidden="true">{saved ? "★" : "☆"}</span> {saved ? "Saved" : "Save"}
      </button>
      {!session && promptShown && <AuthPrompt action="save favorites" className="favorite-prompt" />}
      {error && (
        <p className="favorite-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
