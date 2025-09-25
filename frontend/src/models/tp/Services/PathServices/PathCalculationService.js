// Path calculations and distance helpers

import { calculateDistanceMatrix } from './ApiService';

/** Format distance with two decimals */
export const formatDistance = (distance) => parseFloat(distance).toFixed(2);

/** Simple Manhattan distance (fallback) */
export const manhattanDistance = (lat1, lon1, lat2, lon2) => {
  // Convert degrees to approximate kilometers
  const latDiff = Math.abs(lat2 - lat1) * 111; // 1 degree ≈ 111 km
  const lngDiff = Math.abs(lon2 - lon1) * 111;
  
  // Manhattan distance
  return latDiff + lngDiff;
};

/** Resolve a location (accepts id string or object) */
function resolveLocation(token, locations) {
  if (!token) return null;
  if (typeof token === 'string') return locations.find((l) => l.id === token) || null;
  if (typeof token === 'object') return token;
  return null;
}

/**
 * calculatePathDistance
 * Fast, client-side distance using manhattan between consecutive points.
 * Accepts a path of ids or location objects.
 */
export const calculatePathDistance = (path, locations) => {
  const seq = (Array.isArray(path) ? path : [])
    .map((t) => resolveLocation(t, locations))
    .filter(Boolean);

  if (seq.length < 2) return 0;

  let km = 0;
  for (let i = 0; i < seq.length - 1; i++) {
    km += manhattanDistance(
      seq[i].latitude, seq[i].longitude,
      seq[i + 1].latitude, seq[i + 1].longitude
    );
  }
  return km;
};

/**
 * computeCustomDistanceKm
 * Distance calculation: calls backend distance matrix API and sums
 * distances along the provided sequence. Falls back to manhattan if needed.
 */
export async function computeCustomDistanceKm(locations, pathTokens) {
  const seq = (Array.isArray(pathTokens) ? pathTokens : [])
    .map((t) => resolveLocation(t, locations))
    .filter(Boolean);

  if (seq.length < 2) return 0;

  // Unique nodes in the order they appear
  const uniq = [];
  const seen = new Set();
  for (const p of seq) {
    const key = p.id || `${p.latitude},${p.longitude}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniq.push({ latitude: p.latitude, longitude: p.longitude, name: p.name || p.id || '' });
    }
  }

  try {
    const res = await calculateDistanceMatrix(uniq);
    const matrix = res?.distance_matrix;
    if (!Array.isArray(matrix) || !matrix.length) throw new Error('No matrix');

    const idxOf = (pt) =>
      uniq.findIndex((u) => u.latitude === pt.latitude && u.longitude === pt.longitude);

    let meters = 0;
    for (let i = 0; i < seq.length - 1; i++) {
      const a = idxOf(seq[i]);
      const b = idxOf(seq[i + 1]);
      const d = a >= 0 && b >= 0 ? matrix[a]?.[b] : null;
      if (typeof d === 'number' && isFinite(d)) {
        meters += d;
      } else {
        // fallback segment
        meters +=
          manhattanDistance(
            seq[i].latitude, seq[i].longitude,
            seq[i + 1].latitude, seq[i + 1].longitude
          ) * 1000;
      }
    }
    return meters / 1000; // km
  } catch {
    // Full fallback to manhattan
    return calculatePathDistance(seq, seq);
  }
}
