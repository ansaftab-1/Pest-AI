import { useState, useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

/**
 * useLiveMetrics — real-time Firestore listener on the `metrics/overview` doc.
 *
 * Returns:
 *   metrics — { traps: { online, offline, maintenance, lowPower, total }, activeAlerts, updatedAt }
 *   loading — true while first snapshot pending
 *   error   — Error object if subscription fails, else null
 *
 * The metrics/overview doc is kept up-to-date by the backend seed script
 * and can optionally be refreshed via the /api/metrics/overview endpoint.
 */
export function useLiveMetrics() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    const docRef = doc(db, "metrics", "overview");

    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          setMetrics(snap.data());
        } else {
          setMetrics(null);
        }
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("useLiveMetrics error:", err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  return { metrics, loading, error };
}
