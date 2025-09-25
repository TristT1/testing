// Path calculation utilities for CustomMode

// Calculate distance between two points using Manhattan formula
export const calculateManhattanDistance = (point1, point2) => {
  const latDiff = Math.abs(point2.latitude - point1.latitude) * 111;
  const lngDiff = Math.abs(point2.longitude - point1.longitude) * 111;
  return latDiff + lngDiff;
};

// Calculate total path distance
export const calculatePathDistance = (customPath) => {
  if (customPath.length < 2) return 0;
  
  let distance = 0;
  for (let i = 0; i < customPath.length - 1; i++) {
    const point1 = customPath[i];
    const point2 = customPath[i + 1];
    distance += calculateManhattanDistance(point1, point2);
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