/**
 * Vehicle Path Service
 * Provides utilities for vehicle path management
 */

/**
 * Calculates total distance for all vehicle paths
 * @param {Array} vehiclePaths - Array of vehicle path objects
 * @returns {number} - Total distance
 */
export const calculateTotalVehiclePathsDistance = (vehiclePaths) => {
  if (!vehiclePaths || !Array.isArray(vehiclePaths)) {
    return 0;
  }
  
  return vehiclePaths.reduce((total, vehiclePath) => {
    return total + (vehiclePath.distance || 0);
  }, 0);
};

/**
 * Get vehicle path by ID
 * @param {Array} vehiclePaths - Array of vehicle path objects
 * @param {string|number} vehicleId - Vehicle ID to find
 * @returns {Object|null} - Found vehicle path or null
 */
export const getVehiclePathById = (vehiclePaths, vehicleId) => {
  if (!vehiclePaths || !Array.isArray(vehiclePaths) || vehiclePaths.length === 0) {
    return null;
  }
  
  return vehiclePaths.find(vp => vp.vehicle_id.toString() === vehicleId.toString()) || null;
};

/**
 * Convert vehicle paths to GeoJSON format for map display
 * @param {Array} vehiclePaths - Array of vehicle path objects
 * @returns {Object} - GeoJSON FeatureCollection
 */
export const vehiclePathsToGeoJson = (vehiclePaths) => {
  if (!vehiclePaths || !Array.isArray(vehiclePaths) || vehiclePaths.length === 0) {
    return {
      type: 'FeatureCollection',
      features: []
    };
  }
  
  const features = vehiclePaths.flatMap(vehiclePath => {
    if (!vehiclePath.path || vehiclePath.path.length < 2) {
      return [];
    }
    
    // Create LineString for the vehicle path
    const pathFeature = {
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: vehiclePath.path.map(point => [
          point.longitude,
          point.latitude
        ])
      },
      properties: {
        vehicle_id: vehiclePath.vehicle_id,
        color: vehiclePath.color || '#2196F3', // Color managed by frontend color system
        distance: vehiclePath.distance || 0
      }
    };
    
    // Create Point features for each stop in the path
    const pointFeatures = vehiclePath.path.map((point, index) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [point.longitude, point.latitude]
      },
      properties: {
        id: point.id,
        name: point.name || `Stop ${index + 1}`,
        vehicle_id: vehiclePath.vehicle_id,
        point_index: index,
        is_first: index === 0,
        is_last: index === vehiclePath.path.length - 1
      }
    }));
    
    return [pathFeature, ...pointFeatures];
  });
  
  return {
    type: 'FeatureCollection',
    features,
    properties: {
      is_vrp: true,
      vehicle_count: vehiclePaths.length,
      total_distance: calculateTotalVehiclePathsDistance(vehiclePaths)
    }
  };
}; 