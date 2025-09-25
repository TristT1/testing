// Path calculation utility functions

/**
 * Calculate distance between two geographic points
 * 
 * @param {Object} point1 - First point with latitude and longitude
 * @param {Object} point2 - Second point with latitude and longitude
 * @returns {number} - Distance in kilometers
 */
export const calculateDistance = (point1, point2) => {
  const R = 6371; // Earth radius in kilometers
  const dLat = (point2.latitude - point1.latitude) * Math.PI / 180;
  const dLon = (point2.longitude - point1.longitude) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(point1.latitude * Math.PI / 180) * Math.cos(point2.latitude * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
};

/**
 * Calculate total distance of a path based on location IDs
 * 
 * @param {Array} pathIds - Array of location IDs
 * @param {Array} locations - Array of location objects
 * @returns {number} - Total distance in kilometers
 */
export const calculatePathDistance = (pathIds, locations) => {
  if (!pathIds || pathIds.length < 2 || !locations || locations.length === 0) {
    return 0;
  }
  
  let totalDistance = 0;
  const locationMap = new Map(locations.map(loc => [loc.id, loc]));
  
  for (let i = 0; i < pathIds.length - 1; i++) {
    const fromLoc = locationMap.get(pathIds[i]);
    const toLoc = locationMap.get(pathIds[i + 1]);
    
    if (fromLoc && toLoc) {
      totalDistance += calculateDistance(
        { latitude: fromLoc.latitude, longitude: fromLoc.longitude },
        { latitude: toLoc.latitude, longitude: toLoc.longitude }
      );
    }
  }
  
  return totalDistance;
};

/**
 * Calculate distances from current point to all other points
 * 
 * @param {Array} locations - Array of location objects
 * @param {string} currentPointId - ID of current point
 * @param {Array} visitedPointIds - Array of visited point IDs
 * @param {string} nextPointId - ID of next point (optional)
 * @returns {Array} - Sorted array of distance objects
 */
export const calculateDistancesList = (locations, currentPointId, visitedPointIds, nextPointId) => {
  const currentPoint = locations.find(loc => loc.id === currentPointId);
  if (!currentPoint) return [];
  
  // Create a set of visited points for quick lookup
  const visitedSet = new Set(visitedPointIds);
  
  // Calculate distances to all other points
  return locations
    .filter(loc => loc.id !== currentPointId) // Exclude current point
    .map(loc => {
      const distance = calculateDistance(
        { latitude: currentPoint.latitude, longitude: currentPoint.longitude },
        { latitude: loc.latitude, longitude: loc.longitude }
      );
      
      return {
        pointId: loc.id,
        pointName: loc.name,
        distance: distance,
        visited: visitedSet.has(loc.id),
        isNext: loc.id === nextPointId
      };
    })
    .sort((a, b) => a.distance - b.distance); // Sort by distance (ascending)
}; 