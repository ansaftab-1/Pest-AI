import { useState, useEffect, useMemo } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

/**
 * useLiveAlerts — real-time Firestore listener on the `alerts` collection.
 *
 * Returns:
 *   alerts     — all alerts ordered by timestamp desc
 *   unresolved — count of unresolved alerts
 *   loading    — true while first snapshot is pending
 *   error      — Error object if subscription fails, else null
 *
 * Optional filters (client-side):
 *   severity   — "CRITICAL" | "WARNING" | "INFO"
 *   resolved   — true | false | null (null = show all)
 */
export function useLiveAlerts({ severity = "", resolved = null } = {}) {
  const [rawAlerts, setRawAlerts] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    const q = query(collection(db, "alerts"), orderBy("timestamp", "desc"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setRawAlerts(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("useLiveAlerts error:", err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Client-side filter
  const alerts = useMemo(() => {
    let result = rawAlerts;
    if (severity) result = result.filter((a) => a.severity === severity.toUpperCase());
    if (resolved !== null && resolved !== undefined)
      result = result.filter((a) => !!a.resolved === !!resolved);
    return result;
  }, [rawAlerts, severity, resolved]);

  const unresolved = useMemo(
    () => rawAlerts.filter((a) => !a.resolved).length,
    [rawAlerts]
  );

  return { alerts, unresolved, loading, error };
}
