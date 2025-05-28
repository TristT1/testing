import { CUSTOM_PATH_SOURCE } from './constants';
import { safeSetSourceData } from './utils';

/**
 * Update custom path on map
 * @param {Object} map - Mapbox map instance
 * @param {boolean} mapReady - Whether map is ready
 * @param {boolean} sourcesReady - Whether sources are ready
 * @param {Array|Object} customPath - Custom path data
 * @param {Array} locations - Array of location points
 * @param {Array} vehiclePaths - Array of vehicle path objects (for multi-vehicle display)
 * @param {number} selectedVehicleIndex - Currently selected vehicle index (for highlighting)
 * @param {number} customVehicleCount - Optional number of vehicles for custom path (default: 2)
 */
export const updateCustomPath = (
  map, 
  mapReady, 
  sourcesReady, 
  customPath, 
  locations, 
  vehiclePaths = null,
  selectedVehicleIndex = null,
  customVehicleCount = 2
) => {
  if (!map || !mapReady || !sourcesReady) {
    console.log('[DEBUG-CUSTOM-PATH] Map or sources not ready');
    return;
  }
  
  // Skip if no path or locations
  if (!customPath || !locations || locations.length === 0) {
    console.log('[DEBUG-CUSTOM-PATH] No path or locations');
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, {
      type: 'FeatureCollection',
      features: []
    });
    return;
  }
  
  // Log the customPath type to help with debugging
  console.log('[DEBUG-CUSTOM-PATH] Custom path type:', typeof customPath, 
    Array.isArray(customPath) ? 'Array' : 
    (customPath.type === 'FeatureCollection' ? 'GeoJSON' : 'Object'),
    'Vehicle count:', customVehicleCount
  );
  
  // Handle multi-vehicle paths (passed from sidebar state)
  if (vehiclePaths && Array.isArray(vehiclePaths) && vehiclePaths.length > 0) {
    console.log('[DEBUG-CUSTOM-PATH] Using vehicle paths:', vehiclePaths.length);
    updateMultiVehicleCustomPath(map, mapReady, sourcesReady, customPath, locations, vehiclePaths, selectedVehicleIndex);
    return;
  }
  
  // Handle GeoJSON format
  if (customPath.type === 'FeatureCollection') {
    console.log('[DEBUG-CUSTOM-PATH] Using GeoJSON path format');
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, customPath);
    return;
  }
  
  // Handle custom path with vehiclePaths property - likely from context or API
  if (customPath.vehiclePaths && Array.isArray(customPath.vehiclePaths) && customPath.vehiclePaths.length > 0) {
    console.log('[DEBUG-CUSTOM-PATH] Using context-provided vehicle paths:', customPath.vehiclePaths.length);
    updateMultiVehicleCustomPath(map, mapReady, sourcesReady, customPath, locations, customPath.vehiclePaths, null);
    return;
  }
  
  // If reaching here, it's the simple path array format
  if (Array.isArray(customPath)) {
    console.log('[DEBUG-CUSTOM-PATH] Using simple path array format');
    
    // If path has custom vehicle count info from context, handle as multi-vehicle
    if (customPath.customVehicleCount && customPath.customVehicleCount > 1) {
      console.log('[DEBUG-CUSTOM-PATH] Detected custom vehicle count from path data:', customPath.customVehicleCount);
      customVehicleCount = customPath.customVehicleCount;
    }
    
    // If path is very long and should be visualized as multiple vehicles
    if (customPath.length >= 4 && customVehicleCount > 1) {
      console.log('[DEBUG-CUSTOM-PATH] Creating multi-vehicle visualization for array path');
      updateMultiVehicleSimpleCustomPath(map, mapReady, sourcesReady, customPath, locations, customVehicleCount);
    } else {
      updateSingleVehicleCustomPath(map, mapReady, sourcesReady, customPath, locations);
    }
    return;
  }
  
  // Default handling for other formats
  console.log('[DEBUG-CUSTOM-PATH] Using default single vehicle handling');
  updateSingleVehicleCustomPath(map, mapReady, sourcesReady, customPath, locations);
};

/**
 * Create a multi-vehicle visualization for simple path array
 */
const updateMultiVehicleSimpleCustomPath = (map, mapReady, sourcesReady, customPath, locations, vehicleCount = 2) => {
  if (!customPath || customPath.length < 4) return; // 至少需要起点+2个点+终点
  
  const features = [];
  const colors = [
    '#2196F3', // Blue
    '#F44336', // Red
    '#4CAF50', // Green
    '#FF9800', // Orange
    '#9C27B0', // Purple
    '#795548', // Brown
    '#607D8B', // Blue Grey
    '#E91E63', // Pink
    '#FF5722', // Deep Orange
    '#00BCD4'  // Cyan
  ];
  
  // Find the depot/start point
  const startId = customPath[0];
  
  // Extract all non-depot points
  const nonDepotPoints = customPath.filter(pointId => pointId !== startId);
  
  // Calculate points per vehicle
  const pointsPerVehicle = Math.max(1, Math.floor(nonDepotPoints.length / vehicleCount));
  
  // Create path for each vehicle
  for (let i = 0; i < vehicleCount; i++) {
    // Calculate start and end index for this vehicle's points
    const startIdx = i * pointsPerVehicle;
    const endIdx = i === vehicleCount - 1 ? nonDepotPoints.length : (i + 1) * pointsPerVehicle;
    
    // Skip if there are no points for this vehicle
    if (startIdx >= nonDepotPoints.length) break;
    
    // Get points for this vehicle
    const vehiclePoints = nonDepotPoints.slice(startIdx, endIdx);
    
    // Create path: start -> points -> start
    const vehiclePath = [startId, ...vehiclePoints, startId];
    
    // Map to coordinates
    const coordinates = vehiclePath.map(id => {
      const location = locations.find(location => location.id === id);
      return location ? [location.longitude, location.latitude] : null;
    }).filter(Boolean);
    
    if (coordinates.length >= 2) {
      features.push({
        type: 'Feature',
        properties: {
          pathType: 'custom',
          vehicle_id: i + 1,
          color: colors[i % colors.length]
        },
        geometry: {
          type: 'LineString',
          coordinates: coordinates
        }
      });
    }
  }
  
  // Update source with all features
  safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, {
    type: 'FeatureCollection',
    features: features,
    properties: {
      pathType: 'custom',
      vehicle_count: features.length,
      is_vrp: true
    }
  });
};

/**
 * Update custom path using GeoJSON data
 */
const updateGeoJsonCustomPath = (map, mapReady, sourcesReady, customPath, selectedVehicleIndex) => {
  console.log('[DEBUG-CUSTOM-PATH] Using direct GeoJSON data, features:', customPath.features.length);
  
  // Filter out the feature for the vehicle that's currently being edited
  const filteredFeatures = customPath.features.filter(feature => {
    // If selectedVehicleIndex is null, keep all features
    if (selectedVehicleIndex === null) return true;
    
    // Otherwise filter out the feature that matches the selectedVehicleIndex
    const vehicleId = feature.properties?.vehicle_id;
    // Note: vehicle_id in features is usually 1-based, selectedVehicleIndex is 0-based
    return vehicleId !== (selectedVehicleIndex + 1);
  });
  
  // Ensure all features have the custom path type property
  const features = filteredFeatures.map(feature => ({
    ...feature,
    properties: {
      ...feature.properties,
      pathType: 'custom'
    }
  }));
  
  // Update with complete GeoJSON
  safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, {
    type: 'FeatureCollection',
    features: features,
    properties: {
      ...(customPath.properties || {}),
      pathType: 'custom'
    }
  });
};

/**
 * Update custom path with multi-vehicle data
 */
const updateMultiVehicleCustomPath = (map, mapReady, sourcesReady, customPath, locations, vehiclePaths, selectedVehicleIndex) => {
  // Determine which vehicle paths to use
  const paths = vehiclePaths || customPath.vehiclePaths || [];
  
  console.log('[DEBUG-CUSTOM-PATH] Using vehicle paths, count:', paths.length, 'selected vehicle:', selectedVehicleIndex);
  
  // Create features array for GeoJSON
  const features = [];
  
  // Process each vehicle path
  paths.forEach((vehicle, idx) => {
    // Skip the vehicle that's currently being edited
    if (selectedVehicleIndex !== null && idx === selectedVehicleIndex) {
      console.log(`[DEBUG-CUSTOM-PATH] Skipping vehicle ${idx} as it's currently being edited`);
      return;
    }
    
    if (vehicle.path && vehicle.path.length >= 2) {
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
      
      // Only add valid paths (at least 2 points)
      if (vehicleCoordinates.length >= 2) {
        features.push({
          type: 'Feature',
          properties: {
            pathType: 'custom',
            vehicle_id: vehicle.id || vehicle.vehicle_id || idx + 1,
            color: vehicle.color || '#34A853', // Default green for custom paths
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
  
  // Update with FeatureCollection
  safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, {
    type: 'FeatureCollection',
    features: features,
    properties: {
      pathType: 'custom',
      vehicle_count: features.length,
      is_vrp: true
    }
  });
};

/**
 * Update custom path with single vehicle data
 */
const updateSingleVehicleCustomPath = (map, mapReady, sourcesReady, customPath, locations) => {
  // Find coordinates for each point in the path
  const pathCoordinates = customPath.map(id => {
    const location = locations.find(location => location.id === id);
    return location ? [location.longitude, location.latitude] : null;
  }).filter(Boolean);
  
  if (pathCoordinates.length < 2) {
    console.log('[DEBUG-CUSTOM-PATH] Insufficient path points:', pathCoordinates.length);
    return;
  }
  
  // Update with single-vehicle path
  safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      properties: {
        pathType: 'custom',
        vehicle_id: 1,
        color: '#34A853' // Green
      },
      geometry: {
        type: 'LineString',
        coordinates: pathCoordinates
      }
    }],
    properties: {
      pathType: 'custom',
      vehicle_count: 1
    }
  });
  
  console.log('[DEBUG-CUSTOM-PATH] Using single vehicle path, points:', pathCoordinates.length);
}; 