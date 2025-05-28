import { 
  DISTANCE_LABELS_SOURCE,
  DISTANCE_LABELS_LAYER
} from './constants';
import { 
  calculateMidpoint, 
  formatDistance, 
  haversineDistance,
  safeSetSourceData
} from './utils';

// Generate distance label data
export const generateDistanceLabels = (path, pathType, locations) => {
  if (!path || path.length < 2) return [];
  
  const distanceFeatures = [];
  
  for (let i = 0; i < path.length - 1; i++) {
    const currentId = path[i];
    const nextId = path[i + 1];
    
    const currentLocation = locations.find(loc => loc.id === currentId);
    const nextLocation = locations.find(loc => loc.id === nextId);
    
    if (currentLocation && nextLocation) {
      // Calculate distance between two points
      const distance = haversineDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        nextLocation.latitude,
        nextLocation.longitude
      );
      
      // Calculate midpoint between two points for label position
      const midpoint = calculateMidpoint(
        [currentLocation.longitude, currentLocation.latitude],
        [nextLocation.longitude, nextLocation.latitude]
      );
      
      // Create label feature
      distanceFeatures.push({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: midpoint
        },
        properties: {
          distance: formatDistance(distance),
          pathType: pathType
        }
      });
    }
  }
  
  return distanceFeatures;
};

// Update distance labels
export const updateDistanceLabels = ({
  map,
  mapReady,
  sourcesReady,
  shouldShowDistanceLabels,
  shouldShowAutoPath,
  shouldShowCustomPath,
  autoPath,
  customPath,
  locations
}) => {
  if (!shouldShowDistanceLabels || !mapReady || !sourcesReady) return;
  
  try {
    // Generate distance label features
    const autoDistanceFeatures = shouldShowAutoPath && autoPath.length > 1 
      ? generateDistanceLabels(autoPath, 'auto', locations) 
      : [];
    
    const customDistanceFeatures = shouldShowCustomPath && customPath.length > 1
      ? generateDistanceLabels(customPath, 'custom', locations)
      : [];
    
    // Combine all distance labels
    const allDistanceFeatures = [...autoDistanceFeatures, ...customDistanceFeatures];
    
    // Update distance label data source
    safeSetSourceData(map, mapReady, sourcesReady, DISTANCE_LABELS_SOURCE, {
      type: 'FeatureCollection',
      features: allDistanceFeatures
    });
  } catch (err) {
    console.error("Error updating distance labels:", err);
  }
};

// Set distance label layer visibility
export const setDistanceLabelsVisibility = (map, mapReady, shouldShowDistanceLabels) => {
  if (!map || !mapReady) return;
  
  try {
    map.setLayoutProperty(
      DISTANCE_LABELS_LAYER,
      'visibility',
      shouldShowDistanceLabels ? 'visible' : 'none'
    );
  } catch (err) {
    console.error("Error setting distance label visibility:", err);
  }
}; 