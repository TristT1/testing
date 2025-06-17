// Colors pool for vehicle paths
export const COLORS_POOL = [
  '#4285F4', // Bright Blue
  '#EA4335', // Bright Red
  '#FBBC05', // Bright Yellow
  '#34A853', // Bright Green
  '#9C27B0', // Purple
  '#FF9800', // Orange
  '#00BCD4', // Cyan
  '#E91E63', // Pink
  '#673AB7', // Deep Purple
  '#009688'  // Teal
];

// Check if point already exists in any vehicle path
export const isPointInAnyPath = (pointId, vehiclePaths, startId) => {
  // Start point can exist in multiple paths
  if (pointId === startId) return false;
  
  return vehiclePaths.some(vehicle => 
    vehicle.path.some(point => point && point.id === pointId)
  );
};

// Add start point to vehicle path end if needed
export const addStartPointToPathEnd = (vehiclePaths, startId, locations) => {
  console.log('[DEBUG-UTILS] Adding start point to path ends, startId:', startId);
  
  // First find the start point location object
  const startPoint = locations.find(loc => loc.id === startId);
  if (!startPoint) {
    console.warn('[DEBUG-UTILS] Start point not found in locations with id:', startId);
    return vehiclePaths; // If start point not found, return original paths
  }
  
  const updatedPaths = vehiclePaths.map(vehicle => {
    // If path is empty or has only one point, no changes needed
    if (!vehicle.path || vehicle.path.length <= 1) {
      console.log('[DEBUG-UTILS] Path too short for vehicle', vehicle.id);
      return vehicle;
    }
    
    const path = [...vehicle.path];
    const lastPoint = path[path.length - 1];
    
    // If last point is not start point and path has start point, add start point to path end
    if (lastPoint && lastPoint.id !== startId) {
      console.log(`[DEBUG-UTILS] Adding start point to end of vehicle ${vehicle.id}'s path`);
      return { ...vehicle, path: [...path, startPoint] };
    } else if (lastPoint && lastPoint.id === startId) {
      console.log(`[DEBUG-UTILS] Vehicle ${vehicle.id}'s path already ends with start point`);
    }
    
    return vehicle;
  });
  
  // Print path information before and after update
  console.log('[DEBUG-UTILS] Path update summary:');
  vehiclePaths.forEach((v, i) => {
    const lastPoint = v.path && v.path.length > 0 ? v.path[v.path.length - 1]?.id : 'none';
    const updatedLastPoint = updatedPaths[i].path && updatedPaths[i].path.length > 0 ? 
                             updatedPaths[i].path[updatedPaths[i].path.length - 1]?.id : 'none';
    console.log(`Vehicle ${v.id}: Original last point: ${lastPoint}, Updated last point: ${updatedLastPoint}`);
  });
  
  return updatedPaths;
}; 