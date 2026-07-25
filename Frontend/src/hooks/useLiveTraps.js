import { useState, useEffect, useMemo } from "react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

/**
 * useLiveTraps — real-time Firestore listener on the `traps` collection.
 *
 * Returns:
 *   traps   — array of trap documents (with id)
 *   metrics — { online, offline, maintenance, lowPower, total }
 *   loading — true while first snapshot is pending
 *   error   — Error object if subscription fails, else null
 *
 * Filters (all optional):
 *   zone    — exact zone string e.g. "Zone A"
 *   status  — "online" | "offline" | "maintenance"
 *
 * Note: filtering is done client-side on the live snapshot so the listener
 * stays on one query and re-filters without tearing down the connection.
 */
export function useLiveTraps({ zone = "", status = "" } = {}) {
  const [rawTraps, setRawTraps] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  useEffect(() => {
    const q = query(collection(db, "traps"), orderBy("trapId"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setRawTraps(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("useLiveTraps error:", err);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Client-side filter (no new Firestore query needed)
  const traps = useMemo(() => {
    let result = rawTraps;
    if (zone)   result = result.filter((t) => t.zone   === zone);
    if (status) result = result.filter((t) => t.status === status);
    return result;
  }, [rawTraps, zone, status]);

  // Aggregate metrics from raw (unfiltered) traps so KPIs reflect full fleet
  const metrics = useMemo(() => {
    const m = { online: 0, offline: 0, maintenance: 0, lowPower: 0, total: rawTraps.length };
    rawTraps.forEach((t) => {
      if (t.status === "online")           m.online++;
      else if (t.status === "offline")     m.offline++;
      else if (t.status === "maintenance") m.maintenance++;
      if (t.batteryLevel != null && t.batteryLevel <= 20) m.lowPower++;
    });
    return m;
  }, [rawTraps]);

  return { traps, metrics, loading, error };
}
