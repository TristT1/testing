/**
 * Get vehicle paths from custom path data
 */
export const getVehiclePathsFromCustomPath = (customPath, vehiclePaths) => {
  if (!customPath || customPath.length === 0) {
    return [];
  }
  
  // Case 1: customPath already has vehiclePaths property (most direct)
  if (customPath.vehiclePaths && Array.isArray(customPath.vehiclePaths) && customPath.vehiclePaths.length > 0) {
    return customPath.vehiclePaths;
  }
  
  // Case 2: Direct vehiclePaths parameter passed
  if (vehiclePaths && Array.isArray(vehiclePaths) && vehiclePaths.length > 0) {
    return vehiclePaths;
  }
  
  // Case 3: customPath has vehicle_paths property
  if (customPath.vehicle_paths && Array.isArray(customPath.vehicle_paths) && customPath.vehicle_paths.length > 0) {
    return customPath.vehicle_paths;
  }
  
  // Case 4: customPath is a GeoJSON with vehicle path features
  if (customPath.type === 'FeatureCollection' && customPath.features && customPath.features.length > 0) {
    // Try to extract vehicle paths from GeoJSON features
    const vehicleIds = new Set();
    customPath.features.forEach(feature => {
      if (feature.properties && feature.properties.vehicle_id) {
        vehicleIds.add(feature.properties.vehicle_id);
      }
    });
    
    if (vehicleIds.size > 0) {
      // If there are vehicle IDs, construct vehicle paths
      const extractedPaths = Array.from(vehicleIds).map(vehicleId => {
        // Find features for this vehicle
        const vehicleFeatures = customPath.features.filter(
          feature => feature.properties && feature.properties.vehicle_id === vehicleId
        );
        
        return {
          id: vehicleId,
          vehicle_id: vehicleId,
          color: vehicleFeatures[0]?.properties?.color || '#4285F4',
          path: [] // Would need coordinates to points conversion, simplified here
        };
      });
      
      return extractedPaths;
    }
  }
  
  // No vehicle paths found
  return [];
};