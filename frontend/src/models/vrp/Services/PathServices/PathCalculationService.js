/**
 * Path Calculation Service
 * Provides pure function utilities related to path distance calculation
 */

/**
 * Format distance, keep two decimal places
 */
export const formatDistance = (distance) => {
  return parseFloat(distance).toFixed(2);
};

/**
 * Calculate total path distance (for VRP problems)
 * @param {Array} path - Path ID sequence
 * @param {Array} locations - Array of location points
 * @returns {number} - Total distance (kilometers)
 */
export const calculatePathDistance = (path, locations) => {
  if (!path || path.length < 2 || !locations || locations.length === 0) {
    return 0;
  }

  let totalDistance = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const currentId = path[i];
    const nextId = path[i + 1];
    
    const currentLocation = locations.find(loc => loc.id === currentId);
    const nextLocation = locations.find(loc => loc.id === nextId);
    
    if (currentLocation && nextLocation) {
      const distance = haversineDistance(
        currentLocation.latitude, 
        currentLocation.longitude, 
        nextLocation.latitude, 
        nextLocation.longitude
      );
      totalDistance += distance;
    }
  }
  
  return totalDistance;
};

/**
 * Calculate Haversine distance between two points (spherical distance)
 * @param {number} lat1 - Latitude of first point
 * @param {number} lon1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lon2 - Longitude of second point
 * @returns {number} - Distance (kilometers)
 */
export const haversineDistance = (lat1, lon1, lat2, lon2) => {
  // Convert degrees to radians
  function toRad(x) {
    return x * Math.PI / 180;
  }
  
  const R = 6371; // Earth radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  
  return d;
}; 