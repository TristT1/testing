// frontend/src/models/tp/Sidebar/modes/CustomMode/components/LegTable.js
import React, { useEffect, useMemo, useState } from 'react';
import { calculateDistanceMatrix } from '../../../../Services/PathServices/ApiService';
import { manhattanDistance, formatDistance } from '../../../../Services/PathServices/PathCalculationService';

/**
 * Show per-leg distances for the current custom path sequence.
 * - Uses distance calculation.
 * - Calls onTotalChange(km) whenever the total changes.
 */
export default function LegTable({ pathIds, locations, closeLoop = false, onTotalChange }) {
  const [legs, setLegs] = useState([]);     // [{fromName,toName,km}]
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // map id -> full location
  const byId = useMemo(() => {
    const m = new Map();
    (locations || []).forEach(l => m.set(l.id, l));
    return m;
  }, [locations]);

  // ordered location objects for the sequence (filter out missing)
  const ordered = useMemo(() => {
    if (!Array.isArray(pathIds)) return [];
    return pathIds
      .map(id => byId.get(id))
      .filter(Boolean);
  }, [pathIds, byId]);

  // helper: build bbox from points (pads ~0.01 deg)
  const makeBbox = (pts) => {
    if (pts.length === 0) return null;
    let minLat =  90, maxLat = -90, minLng =  180, maxLng = -180;
    pts.forEach(p => {
      if (p.latitude < minLat) minLat = p.latitude;
      if (p.latitude > maxLat) maxLat = p.latitude;
      if (p.longitude < minLng) minLng = p.longitude;
      if (p.longitude > maxLng) maxLng = p.longitude;
    });
    const pad = 0.01;
    return [maxLat + pad, minLat - pad, maxLng + pad, minLng - pad]; // [N,S,E,W]
  };

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setError('');
      setLegs([]);
      if (ordered.length < 2) {
        onTotalChange?.(0);
        return;
      }
      setLoading(true);
      const hops = [...ordered];
      if (closeLoop) hops.push(ordered[0]);

      try {
        // Calculate distance matrix
        const locsPayload = hops.map(p => ({
          latitude: p.latitude,
          longitude: p.longitude,
          name: p.name || p.id
        }));
        const matrixRes = await calculateDistanceMatrix(locsPayload);

        const unit = (matrixRes?.unit || 'meters').toLowerCase();
        const toKm = (v) => unit.startsWith('meter') ? (v / 1000) : v; // if server already km, it will just pass through

        const dm = matrixRes?.distance_matrix;
        if (!Array.isArray(dm) || dm.length !== locsPayload.length) {
          throw new Error('Malformed distance matrix');
        }

        const newLegs = [];
        for (let i = 0; i < hops.length - 1; i++) {
          const from = hops[i];
          const to   = hops[i + 1];
          const km   = toKm(dm[i][i + 1]);
          newLegs.push({
            fromName: from.name || from.id,
            toName: to.name || to.id,
            km
          });
        }

        if (!cancelled) {
          setLegs(newLegs);
          const total = newLegs.reduce((s, x) => s + (isFinite(x.km) ? x.km : 0), 0);
          onTotalChange?.(total);
        }
      } catch (e) {
        // Fallback: manhattan per leg
        const newLegs = [];
        for (let i = 0; i < hops.length - 1; i++) {
          const a = hops[i], b = hops[i + 1];
          const km = manhattanDistance(a.latitude, a.longitude, b.latitude, b.longitude);
          newLegs.push({
            fromName: a.name || a.id,
            toName: b.name || b.id,
            km
          });
        }
        if (!cancelled) {
          setError('Using fallback distance calculation.');
          setLegs(newLegs);
          const total = newLegs.reduce((s, x) => s + x.km, 0);
          onTotalChange?.(total);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, [ordered, closeLoop, onTotalChange]);

  if (ordered.length < 2) return null;

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>Route breakdown</div>
      {loading && <div style={{ fontSize: 13, opacity: 0.8 }}>Calculating legs…</div>}
      {error && <div style={{ fontSize: 12, color: '#9c27b0' }}>{error}</div>}
      <div style={{ border: '1px solid #eee', borderRadius: 8, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead style={{ background: '#fafafa' }}>
            <tr>
              <th style={{ textAlign: 'left', padding: '8px 10px' }}>From</th>
              <th style={{ textAlign: 'left', padding: '8px 10px' }}>To</th>
              <th style={{ textAlign: 'right', padding: '8px 10px' }}>Distance (km)</th>
            </tr>
          </thead>
          <tbody>
            {legs.map((leg, i) => (
              <tr key={i} style={{ borderTop: '1px solid #f0f0f0' }}>
                <td style={{ padding: '8px 10px' }}>{leg.fromName}</td>
                <td style={{ padding: '8px 10px' }}>{leg.toName}</td>
                <td style={{ padding: '8px 10px', textAlign: 'right' }}>{formatDistance(leg.km)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
