import { UNFINISHED_PATH_SOURCE } from './constants';
import { safeSetSourceData } from './utils';

/**
 * Update unfinished path data on the map using GeoJSON format
 * Visualizes paths that are currently being built/edited
 * 
 * Unified path renderer that supports both complete and incomplete states
 */
export const updateUnfinishedPath = ({
  map,
  mapReady,
  sourcesReady,
  vehiclePaths,
  locations,
  selectedVehicleIndex,
  shouldShowUnfinishedPath,
  pathComplete = false // Add path completion status parameter
}) => {
  if (!map || !mapReady || !sourcesReady) return;
  
  // Clear path if it shouldn't be shown or no paths exist
  if (!shouldShowUnfinishedPath || !vehiclePaths || vehiclePaths.length === 0) {
    safeSetSourceData(map, mapReady, sourcesReady, UNFINISHED_PATH_SOURCE, {
      type: 'FeatureCollection',
      features: [],
      properties: { pathType: 'unfinished' }
    });
    return;
  }
  
  try {
    // Create an array of features containing all vehicle paths
    const features = [];
    
    // Process paths for all vehicles
    vehiclePaths.forEach((vehicle, vehicleIndex) => {
      // Skip vehicles with no path or empty path
      if (!vehicle || !vehicle.path || vehicle.path.length < 1) {
        return;
      }
      
      // Extract coordinates for this vehicle's path
      const vehicleCoordinates = vehicle.path
        .map(point => {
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
      
      // Only add when path has at least one point
      if (vehicleCoordinates.length >= 1) {
        // Determine if this path is currently selected
        const isSelected = vehicleIndex === selectedVehicleIndex;
        
        // Create a Feature for this vehicle's path
        features.push({
          type: 'Feature',
          properties: {
            pathType: pathComplete ? 'completed' : 'unfinished',
            vehicle_id: vehicle.id || vehicle.vehicle_id || vehicleIndex + 1,
            color: vehicle.color || '#34A853', // Use vehicle color or default green
            isBeingEdited: !pathComplete && isSelected, // Only mark as being edited if incomplete and selected
            isSelected: !pathComplete && isSelected, // Only highlight selected path in incomplete state
            isCompleted: pathComplete, // Mark whether path is completed
            lineWidth: (!pathComplete && isSelected) ? 4 : 2 // Thicker line for incomplete and selected path
          },
          geometry: {
            type: 'LineString',
            coordinates: vehicleCoordinates
          }
        });
      }
    });
    
    // Update GeoJSON data
    safeSetSourceData(map, mapReady, sourcesReady, UNFINISHED_PATH_SOURCE, {
      type: 'FeatureCollection',
      features: features,
      properties: {
        pathType: pathComplete ? 'completed' : 'unfinished',
        is_building: !pathComplete,
        is_completed: pathComplete,
        vehicle_count: features.length,
        selected_vehicle_index: selectedVehicleIndex
      }
    });
    
    console.log(`[DEBUG-PATH-RENDERER] Updated ${pathComplete ? 'completed' : 'unfinished'} paths for all vehicles, count:`, features.length);
    return;
  } catch (error) {
    console.error('Error updating path:', error);
    
    // Clear path on error
    safeSetSourceData(map, mapReady, sourcesReady, UNFINISHED_PATH_SOURCE, {
      type: 'FeatureCollection',
      features: [],
      properties: { pathType: 'unfinished' }
    });
  }
}; 