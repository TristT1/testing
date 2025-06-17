// Helper function: Calculate distance between two points (unit: kilometers)
export const calculateDistance = (point1, point2) => {
  const R = 6371; // Earth radius in kilometers
  const dLat = toRad(point2.latitude - point1.latitude);
  const dLon = toRad(point2.longitude - point1.longitude);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(point1.latitude)) * Math.cos(toRad(point2.latitude)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
};

// Helper function: Convert degrees to radians
export const toRad = (value) => {
  return value * Math.PI / 180;
};

// Calculate path details
export const calculatePathDetails = (path, locations) => {
  let totalDistance = 0;
  const segments = [];
  
  for (let i = 0; i < path.length - 1; i++) {
    const loc1 = locations.find(loc => loc.id === path[i]);
    const loc2 = locations.find(loc => loc.id === path[i + 1]);
    
    if (loc1 && loc2) {
      const distance = calculateDistance(loc1, loc2);
      totalDistance += distance;
      
      segments.push({
        from: loc1,
        to: loc2,
        distance: distance,
        fromIndex: i,
        toIndex: i + 1
      });
    }
  }
  
  return { distance: totalDistance, segments: segments };
};

// Get autoPath vehicle path information
export const getAutoVehiclePaths = (autoPath) => {
  if (!autoPath) return null;
  
  // Check if autoPath has vehiclePaths property
  if (autoPath.vehiclePaths && Array.isArray(autoPath.vehiclePaths) && autoPath.vehiclePaths.length > 0) {
    return autoPath.vehiclePaths;
  }
  
  return null;
};

// Helper function: Calculate path distance given an array of points
const calculatePathDistance = (path, locations) => {
  let distance = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const loc1 = locations.find(loc => loc.id === path[i]);
    const loc2 = locations.find(loc => loc.id === path[i + 1]);
    if (loc1 && loc2) {
      distance += calculateDistance(loc1, loc2);
    }
  }
  return distance;
};

// Array of unique colors for vehicles
const vehicleColors = [
  '#2196F3', // Blue
  '#F44336', // Red
  '#4CAF50', // Green
  '#FF9800', // Orange
  '#9C27B0', // Purple
  '#795548', // Brown
  '#607D8B', // Blue Grey
  '#E91E63', // Pink
  '#FF5722', // Deep Orange
  '#00BCD4', // Cyan
];

// Flag variable to limit log frequency
let lastLogTime = 0;
const LOG_THROTTLE_MS = 2000; // Log at most once every 2 seconds

// Create a throttled logging function
const throttledLog = (message, data) => {
  const now = Date.now();
  if (now - lastLogTime > LOG_THROTTLE_MS) {
    console.log(message, data);
    lastLogTime = now;
  }
};

// Get customPath vehicle path information
export const getCustomVehiclePaths = (customPath, locations, vehicleCount = 2) => {
  if (!customPath) return null;
  
  // Add detailed log to record vehicle count information for customPath
  console.log('[DEBUG-COMPARE-UTILS] Data received by getCustomVehiclePaths:', {
    customPathType: customPath ? (typeof customPath === 'object' ? (Array.isArray(customPath) ? 'array' : 'object') : typeof customPath) : 'null',
    hasVehiclePaths: Boolean(customPath.vehiclePaths),
    vehiclePathsCount: customPath.vehiclePaths ? customPath.vehiclePaths.length : 0,
    hasCustomVehicleCount: Boolean(customPath.customVehicleCount),
    customVehicleCountValue: customPath.customVehicleCount,
    receivedVehicleCount: vehicleCount
  });
  
  // Priority check - check if customPath has vehiclePaths property (passed from internal state)
  if (customPath.vehiclePaths && Array.isArray(customPath.vehiclePaths) && customPath.vehiclePaths.length > 0) {
    throttledLog('[DEBUG-COMPARE] Getting vehicle paths from customPath.vehiclePaths:', customPath.vehiclePaths.length);
    
    // Ensure each vehicle has a unique color
    const usedColors = new Set();
    return customPath.vehiclePaths.map((vehicle, index) => {
      // If vehicle already has a color and it's not used yet, keep it
      let color = vehicle.color;
      
      // If color is already used or not defined, assign a new one
      if (!color || usedColors.has(color)) {
        // Find the first available color
        for (const availableColor of vehicleColors) {
          if (!usedColors.has(availableColor)) {
            color = availableColor;
            break;
          }
        }
        
        // If all colors are used, generate a random one
        if (!color || usedColors.has(color)) {
          color = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
        }
      }
      
      // Mark this color as used
      usedColors.add(color);
      
      return {
        ...vehicle,
        color: color
      };
    });
  }
  
  // Check if it's GeoJSON format - support extracting vehicle paths from exported GeoJSON file
  if (customPath.type === 'FeatureCollection' && customPath.features && Array.isArray(customPath.features)) {
    throttledLog('[DEBUG-COMPARE] Extracting vehicle paths from GeoJSON:', customPath.features.length);
    
    // Ensure each vehicle has a unique color
    const usedColors = new Set();
    
    return customPath.features.map((feature, index) => {
      // Extract required information from feature
      const vehicleId = feature.properties?.vehicle_id || index + 1;
      let color = feature.properties?.color || '';
      const distance = feature.properties?.distance || 0;
      
      // If color is already used or not defined, assign a new one
      if (!color || usedColors.has(color)) {
        // Find the first available color
        for (const availableColor of vehicleColors) {
          if (!usedColors.has(availableColor)) {
            color = availableColor;
            break;
          }
        }
        
        // If all colors are used, generate a random one
        if (!color || usedColors.has(color)) {
          color = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
        }
      }
      
      // Mark this color as used
      usedColors.add(color);
      
      // Extract path point array, prioritize path_ids
      let pathIds = feature.properties?.path_ids || [];
      
      // If no path_ids but has coordinates, try to match coordinates to nearest location points
      if (pathIds.length === 0 && feature.geometry?.coordinates?.length > 0) {
        // This case usually requires mapping coordinates back to location point IDs, which needs complex coordinate matching logic
        // Simplified handling: only return path information, without specific points
        console.log('[DEBUG-COMPARE] GeoJSON feature has no path_ids property, cannot display detailed path');
      }
      
      return {
        id: vehicleId,
        vehicle_id: vehicleId,
        color: color,
        distance: distance,
        path: pathIds.map(id => {
          // Convert ID to object containing location information
          const location = locations.find(loc => loc.id === id);
          return location || { id };
        })
      };
    });
  }
  
  // Check if customPath contains vehicle_paths property (from API return)
  if (customPath.vehicle_paths && Array.isArray(customPath.vehicle_paths) && customPath.vehicle_paths.length > 0) {
    throttledLog('[DEBUG-COMPARE] Getting vehicle paths from customPath.vehicle_paths:', customPath.vehicle_paths.length);
    
    // Ensure each vehicle has a unique color
    const usedColors = new Set();
    
    return customPath.vehicle_paths.map((vehicle, index) => {
      // If vehicle already has a color and it's not used yet, keep it
      let color = vehicle.color;
      
      // If color is already used or not defined, assign a new one
      if (!color || usedColors.has(color)) {
        // Find the first available color
        for (const availableColor of vehicleColors) {
          if (!usedColors.has(availableColor)) {
            color = availableColor;
            break;
          }
        }
        
        // If all colors are used, generate a random one
        if (!color || usedColors.has(color)) {
          color = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
        }
      }
      
      // Mark this color as used
      usedColors.add(color);
      
      return {
        ...vehicle,
        color: color,
        path: Array.isArray(vehicle.path) ? vehicle.path.map(pointId => {
          const location = locations.find(loc => loc.id === pointId);
          return location || { id: pointId };
        }) : []
      };
    });
  }
  
  // If it's single vehicle path array format - create vehicleCount vehicle paths for better visualization
  if (Array.isArray(customPath) && customPath.length >= 2) {
    throttledLog('[DEBUG-COMPARE] Creating multiple vehicle paths from array format:', customPath.length);
    
    // Find the depot/start ID (usually "1")
    const depotId = customPath[0];
    
    // Get all points except the starting point
    const nonDepotPoints = customPath.filter(id => id !== depotId);
    
    // Calculate approximate number of points per vehicle, at least 1 point
    const pointsPerVehicle = Math.max(1, Math.floor(nonDepotPoints.length / vehicleCount));
    
    // Create paths for multiple vehicles
    const vehiclePaths = [];
    const usedColors = new Set();
    
    for (let i = 0; i < vehicleCount; i++) {
      // Calculate start and end indexes for this vehicle
      const startIdx = i * pointsPerVehicle;
      const endIdx = i === vehicleCount - 1 ? nonDepotPoints.length : (i + 1) * pointsPerVehicle;
      
      // Skip if not enough points left
      if (startIdx >= nonDepotPoints.length) break;
      
      // Assign points to this vehicle
      const vehiclePointIds = nonDepotPoints.slice(startIdx, endIdx);
      
      // Ensure each path starts and ends at the depot
      const vehiclePath = [depotId, ...vehiclePointIds, depotId];
      
      // Calculate total distance for this path
      const vehicleDistance = calculatePathDistance(vehiclePath, locations);
      
      // Select a color
      let color;
      for (const availableColor of vehicleColors) {
        if (!usedColors.has(availableColor)) {
          color = availableColor;
          usedColors.add(availableColor);
          break;
        }
      }
      
      // Generate a random color if all predefined colors are used
      if (!color) {
        color = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
      }
      
      // Add to path list
      vehiclePaths.push({
        id: i + 1,
        vehicle_id: i + 1,
        color: color,
        distance: vehicleDistance,
        path: vehiclePath.map(id => {
          const location = locations.find(loc => loc.id === id);
          return location || { id };
        })
      });
    }
    
    return vehiclePaths;
  }
  
  return null;
}; 