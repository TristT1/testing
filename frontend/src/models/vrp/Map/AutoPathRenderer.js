import { AUTO_PATH_SOURCE } from './constants';
import { safeSetSourceData } from './utils';

/**
 * Update auto path data on the map
 */
export const updateAutoPath = ({
  map,
  mapReady,
  sourcesReady,
  autoPath,
  locations,
  shouldShowAutoPath
}) => {
  if (!shouldShowAutoPath || !autoPath) {
    // If auto path should not be shown or path is empty, clear the path
    if (mapReady && sourcesReady) {
      safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, {
        type: 'FeatureCollection',
        features: [],
        properties: { pathType: 'auto' }
      });
    }
    return;
  }
  
  if (!map || !mapReady || !sourcesReady) return;
  
  // Output detailed path data information for debugging
  console.log(`[DEBUG-AUTO-PATH] Updating auto path:`, {
    autoPathIsArray: Array.isArray(autoPath),
    autoPathLength: Array.isArray(autoPath) ? autoPath.length : 'N/A',
    hasVehiclePaths: Boolean(autoPath.vehiclePaths),
    vehiclePathsCount: autoPath.vehiclePaths ? autoPath.vehiclePaths.length : 0
  });
  
  try {
    // Check if there are VRP multi-vehicle paths - handle first
    if (autoPath.vehiclePaths && Array.isArray(autoPath.vehiclePaths) && autoPath.vehiclePaths.length > 0) {
      return updateMultiVehicleAutoPath(map, mapReady, sourcesReady, autoPath, locations);
    }
  
    // If no multi-vehicle path data and autoPath is an array, use traditional method to render single path
    if (Array.isArray(autoPath) && autoPath.length >= 2) {
      return updateSingleVehicleAutoPath(map, mapReady, sourcesReady, autoPath, locations);
    }
    
    console.log(`[DEBUG-PATH] Invalid path data, cannot render path`);
  } catch (err) {
    console.error("Error updating auto path line data:", err);
  }
};

/**
 * Update multi-vehicle auto path
 */
const updateMultiVehicleAutoPath = (map, mapReady, sourcesReady, autoPath, locations) => {
  console.log(`[DEBUG-PATH] Auto path mode using vehiclePaths to render multi-vehicle paths, vehicle count:${autoPath.vehiclePaths.length}`);
  
  // Create FeatureCollection to store multi-vehicle paths
  const features = [];
  
  // Create a Feature for each vehicle
  autoPath.vehiclePaths.forEach((vehicle, idx) => {
    if (vehicle.path && vehicle.path.length >= 2) {
      console.log(`[Vehicle ${idx+1}] Path points:${vehicle.path.length}, type:${typeof vehicle.path[0]}`)
      
      // Extract coordinates for each point
      const vehicleCoordinates = vehicle.path
        .map(point => {
          // Handle different point formats
          if (!point) return null;
          
          // If point is an object without id, might be complete location object
          if (typeof point === 'object' && (point.longitude || point.lng)) {
            return [point.longitude || point.lng, point.latitude || point.lat];
          }
          
          // If point is an object with id, look up in locations
          if (typeof point === 'object' && point.id) {
            const loc = locations.find(l => l.id === point.id);
            return loc ? [loc.longitude || loc.lng, loc.latitude || loc.lat] : null;
          }
          
          // If point is a string (ID), look up in locations
          if (typeof point === 'string') {
            const loc = locations.find(l => l.id === point);
            return loc ? [loc.longitude || loc.lng, loc.latitude || loc.lat] : null;
          }
          
          return null;
        })
        .filter(Boolean);
      
      console.log(`[Vehicle ${idx+1}] Valid coordinate points:${vehicleCoordinates.length}`);
      
      // Only add valid paths (at least 2 points)
      if (vehicleCoordinates.length >= 2) {
        features.push({
          type: 'Feature',
          properties: {
            pathType: 'auto',
            vehicle_id: vehicle.id || vehicle.vehicle_id || features.length + 1,
            color: vehicle.color || '#4285F4',  // Use vehicle color or default bright blue
            distance: vehicle.distance || 0
          },
          geometry: {
            type: 'LineString',
            coordinates: vehicleCoordinates
          }
        });
      }
    }
  });
  
  // Create FeatureCollection
  const featureCollection = {
    type: 'FeatureCollection',
    features: features,
    properties: { 
      pathType: 'auto',
      vehicle_count: features.length,
      is_vrp: true
    }
  };
  
  console.log(`[DEBUG-PATH] Generated ${features.length} vehicle path features`);
  
  // Update path data
  safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, featureCollection);
};

/**
 * Update single vehicle auto path
 */
const updateSingleVehicleAutoPath = (map, mapReady, sourcesReady, autoPath, locations) => {
  // Find coordinates for each point in the path
  const pathCoordinates = autoPath.map(id => {
    const location = locations.find(location => location.id === id);
    return location ? [location.longitude, location.latitude] : null;
  }).filter(Boolean);
  
  if (pathCoordinates.length < 2) {
    console.log(`[DEBUG-PATH] Traditional path points insufficient: ${pathCoordinates.length}`);
    return;
  }
  
  // Update auto path line data using FeatureCollection format
  safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      properties: { 
        pathType: 'auto',
        vehicle_id: 1,
        color: '#4285F4'  // Bright Blue
      },
      geometry: { 
        type: 'LineString', 
        coordinates: pathCoordinates 
      }
    }],
    properties: { 
      pathType: 'auto',
      total_distance: 0,  // Can calculate total distance here
      vehicle_count: 1
    }
  });
  console.log(`[DEBUG-PATH] Using traditional method to render single path, path points:${pathCoordinates.length}`);
}; 