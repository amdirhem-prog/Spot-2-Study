import { useState } from "react";
import { locationPath } from "../navigation.js";

// Share a study location (US-11): copy its detail URL, or use the device's share sheet where supported.
export default function ShareLocation({ locationId, locationName }) {
  const [status, setStatus] = useState("");
  const url = new URL(locationPath(locationId), window.location.origin).href;
  const canShare = typeof navigator.share === "function";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("copy-failed");
    }
  }

  async function share() {
    try {
      await navigator.share({ title: locationName, text: `${locationName} on Spot 2 Study`, url });
    } catch (err) {
      // AbortError means the student closed the share sheet.
      if (err?.name !== "AbortError") setStatus("share-failed");
    }
  }

  return (
    <div className="share">
      <button type="button" className="share-button" onClick={copyLink}>
        Copy link
      </button>
      {canShare && (
        <button type="button" className="share-button" onClick={share}>
          Share…
        </button>
      )}
      <p className="share-status" role="status">
        {status === "copied" && "Link copied to clipboard."}
        {status === "share-failed" && "Could not open the share menu. Use Copy link instead."}
      </p>
      {status === "copy-failed" && (
        <label className="share-fallback">
          Could not copy automatically. Copy this link:
          <input type="text" readOnly value={url} onFocus={(event) => event.target.select()} autoFocus />
        </label>
      )}
    </div>
  );
}
