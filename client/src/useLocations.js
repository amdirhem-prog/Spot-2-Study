import { useEffect, useState } from "react";
import { fetchLocations } from "./fetchLocations.js";

// Loads locations for the given filters; pass null to skip loading.
export function useLocations(filters) {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const key = filters ? JSON.stringify(filters) : null;

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchLocations(JSON.parse(key))
      .then((data) => !cancelled && setLocations(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [key]);

  return { locations, loading, error };
}
