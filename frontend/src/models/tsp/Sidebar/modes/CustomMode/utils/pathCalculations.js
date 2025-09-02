// Path calculation utilities for CustomMode

// Calculate distance between two points using Haversine formula
export const calculateHaversineDistance = (point1, point2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (point2.latitude - point1.latitude) * (Math.PI / 180);
  const dLon = (point2.longitude - point1.longitude) * (Math.PI / 180);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(point1.latitude * (Math.PI / 180)) * Math.cos(point2.latitude * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Calculate total path distance
export const calculatePathDistance = (customPath) => {
  if (customPath.length < 2) return 0;
  
  let distance = 0;
  for (let i = 0; i < customPath.length - 1; i++) {
    const point1 = customPath[i];
    const point2 = customPath[i + 1];
    distance += calculateHaversineDistance(point1, point2);
  }
  
  return distance.toFixed(2);
};

// Get remaining points that are not yet in the path
export const getRemainingPoints = (availablePoints, customPath) => {
  if (customPath.length === 0) return availablePoints;
  
  return availablePoints.filter(point => 
    !customPath.some(pathPoint => pathPoint.id === point.id)
  );
}; 