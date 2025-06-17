/**
 * Session Management Service
 * Handles path storage functionality related to user sessions
 */
import axios from 'axios';
import { 
  API_BASE_URL,
  VRP_SESSION_SAVE_AUTO_PATH,
  VRP_SESSION_SAVE_CUSTOM_PATH,
  VRP_SESSION_GET_PATHS,
  VRP_SESSION_CLEAR_ALL,
  VRP_SESSION_CLEAR_AUTO_PATH,
  VRP_SESSION_CLEAR_CUSTOM_PATH
} from '../../../../config';

// Path distance calculation function copied from PathServices to avoid circular dependencies
const calculatePathDistance = (path, locations) => {
  if (!path || path.length < 2 || !locations || locations.length === 0) {
    return 0;
  }

  let totalDistance = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const currentId = path[i];
    const nextId = path[i + 1];
    
    const currentLocation = locations.find(loc => loc.id === currentId);
    const nextLocation = locations.find(loc => loc.id === nextId);
    
    if (currentLocation && nextLocation) {
      const distance = haversineDistance(
        currentLocation.latitude, 
        currentLocation.longitude, 
        nextLocation.latitude, 
        nextLocation.longitude
      );
      totalDistance += distance;
    }
  }
  
  return totalDistance;
};

// Haversine distance calculation function copied from PathServices to avoid circular dependencies
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  // Convert degrees to radians
  function toRad(x) {
    return x * Math.PI / 180;
  }
  
  const R = 6371; // Earth radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  
  return d;
};

/**
 * Save auto path to session
 * @param {Array} path - Path ID sequence
 * @param {number} distance - Path distance
 * @returns {Object} - Saved path data
 */
export const saveAutoPathToSession = async (path, distance) => {
  try {
    const response = await axios.post(VRP_SESSION_SAVE_AUTO_PATH, {
      path: path,
      distance: distance
    });
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from save auto path to session API:', response.data.error);
      throw new Error(response.data.error || 'Error saving auto path to session');
    }
  } catch (error) {
    console.error('Error calling save auto path to session API:', error);
    throw error;
  }
};

/**
 * Save custom path to session
 * @param {Array} path - Path ID sequence
 * @param {number} distance - Path distance
 * @param {Object|Array} metadata - Path metadata (vehiclePaths, customVehicleCount, etc.)
 * @returns {Object} - Saved path data
 */
export const saveCustomPathToSession = async (path, distance, metadata = null) => {
  try {
    const requestData = {
      path: path,
      distance: distance
    };
    
    // If metadata is an array, assume it's vehiclePaths
    if (Array.isArray(metadata)) {
      requestData.vehiclePaths = metadata;
    } 
    // If metadata is an object, add all its properties
    else if (metadata && typeof metadata === 'object') {
      // If vehiclePaths property exists, add to request
      if (metadata.vehiclePaths) {
        requestData.vehiclePaths = metadata.vehiclePaths;
      }
      
      // If customVehicleCount property exists, add to request
      if (metadata.customVehicleCount) {
        requestData.customVehicleCount = metadata.customVehicleCount;
      }
      
      // Add any other potential metadata properties
      Object.keys(metadata).forEach(key => {
        if (!['path', 'distance', 'vehiclePaths', 'customVehicleCount'].includes(key)) {
          requestData[key] = metadata[key];
        }
      });
    }
    
    console.log('[DEBUG-SESSION] Saving custom path with request data:', {
      pathLength: path.length,
      hasVehiclePaths: Boolean(requestData.vehiclePaths),
      vehiclePathsCount: requestData.vehiclePaths ? requestData.vehiclePaths.length : 0,
      customVehicleCount: requestData.customVehicleCount
    });
    
    const response = await axios.post(VRP_SESSION_SAVE_CUSTOM_PATH, requestData);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from save custom path to session API:', response.data.error);
      throw new Error(response.data.error || 'Error saving custom path to session');
    }
  } catch (error) {
    console.error('Error calling save custom path to session API:', error);
    throw error;
  }
};

/**
 * Get paths from session
 * @returns {Object} - Object containing auto path and custom path
 */
export const getSessionPaths = async () => {
  try {
    const response = await axios.get(VRP_SESSION_GET_PATHS);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from get session paths API:', response.data.error);
      throw new Error(response.data.error || 'Error getting session paths');
    }
  } catch (error) {
    console.error('Error calling get session paths API:', error);
    throw error;
  }
};

/**
 * Clear all paths from session
 * @returns {boolean} - Whether clearing was successful
 */
export const clearSessionPaths = async () => {
  try {
    const response = await axios.post(VRP_SESSION_CLEAR_ALL);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Error returned from clear session paths API:', response.data.error);
      throw new Error(response.data.error || 'Error clearing session paths');
    }
  } catch (error) {
    console.error('Error calling clear session paths API:', error);
    throw error;
  }
};

/**
 * Clear auto path from session
 * @returns {boolean} - Whether clearing was successful
 */
export const clearSessionAutoPath = async () => {
  try {
    const response = await axios.post(VRP_SESSION_CLEAR_AUTO_PATH);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Error returned from clear session auto path API:', response.data.error);
      throw new Error(response.data.error || 'Error clearing session auto path');
    }
  } catch (error) {
    console.error('Error calling clear session auto path API:', error);
    throw error;
  }
};

/**
 * Clear custom path from session
 * @returns {boolean} - Whether clearing was successful
 */
export const clearSessionCustomPath = async () => {
  try {
    const response = await axios.post(VRP_SESSION_CLEAR_CUSTOM_PATH);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Error returned from clear session custom path API:', response.data.error);
      throw new Error(response.data.error || 'Error clearing session custom path');
    }
  } catch (error) {
    console.error('Error calling clear session custom path API:', error);
    throw error;
  }
};

/**
 * Delete group and all its paths
 * @param {string} groupId - Group ID
 * @returns {Object} - Object containing deletion count
 */
export const deleteGroup = async (groupId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/api/storage/paths/group/${groupId}`);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from delete group API:', response.data.error);
      throw new Error(response.data.error || 'Error deleting group');
    }
  } catch (error) {
    console.error('Error calling delete group API:', error);
    throw error;
  }
};

/**
 * Clean up VRP session data and backend group data
 * Called during initial page load to clear old data
 * @returns {Promise<void>}
 */
export const cleanupVrpSession = async () => {
  try {
    // Clear session data - directly call clear API, no longer need to find specific group ID
    await clearSessionPaths();
    console.log('Successfully cleared session data');
    
    // No longer need to get and delete specific group ID from localStorage, as filename is now fixed
  } catch (error) {
    console.error('Error cleaning up storage data:', error);
  }
};

/**
 * Save auto path to session - optimized version
 * Checks if path is same as previously saved path to avoid unnecessary save operations
 * @param {Array} path - Path ID sequence
 * @param {Array} locations - Array of location points
 * @param {Array} prevPath - Previously saved path (optional)
 * @returns {Promise<boolean>} - Whether save was successful
 */
export const saveOptimizedAutoPath = async (path, locations, prevPath = null) => {
  try {
    // Extract path ID array and metadata
    const pathIds = Array.isArray(path) ? path : [];
    const metadata = path && path.vehiclePaths ? { vehiclePaths: path.vehiclePaths } : null;
    
    // Calculate path distance
    const distance = calculatePathDistance(pathIds, locations);
    
    // Check if path is same as previous path
    if (prevPath && 
        Array.isArray(prevPath) && 
        prevPath.length === pathIds.length && 
        prevPath.every((id, index) => id === pathIds[index])) {
      console.log('Auto path unchanged, skipping save');
      return true;
    }
    
    // Save to session
    await saveAutoPathToSession(pathIds, distance);
    
    // If there is metadata, save it separately
    if (metadata) {
      await saveCustomPathToSession(pathIds, distance, metadata.vehiclePaths);
    }
    
    return true;
  } catch (error) {
    console.error('Error saving optimized auto path:', error);
    throw error;
  }
};

/**
 * Save custom path to session - optimized version
 * Checks if path is same as previously saved path to avoid unnecessary save operations
 * @param {Array} path - Path ID sequence
 * @param {Array} locations - Array of location points
 * @param {Array} prevPath - Previously saved path (optional)
 * @returns {Promise<boolean>} - Whether save was successful
 */
export const saveOptimizedCustomPath = async (path, locations, prevPath = null) => {
  try {
    // Extract path ID array and metadata
    const pathIds = Array.isArray(path) ? path : [];
    const metadata = {};
    
    // Extract vehiclePaths
    if (path && path.vehiclePaths) {
      metadata.vehiclePaths = path.vehiclePaths;
    }
    
    // Extract customVehicleCount
    if (path && path.customVehicleCount) {
      metadata.customVehicleCount = path.customVehicleCount;
      console.log('[DEBUG-SAVE-PATH] Using customVehicleCount from path:', path.customVehicleCount);
    } else if (metadata.vehiclePaths && metadata.vehiclePaths.length > 0) {
      metadata.customVehicleCount = metadata.vehiclePaths.length;
      console.log('[DEBUG-SAVE-PATH] Calculated customVehicleCount from vehiclePaths:', metadata.vehiclePaths.length);
    }
    
    // Calculate path distance
    const distance = calculatePathDistance(pathIds, locations);
    
    // Check if path is same as previous path
    if (prevPath && 
        Array.isArray(prevPath) && 
        prevPath.length === pathIds.length && 
        prevPath.every((id, index) => id === pathIds[index])) {
      console.log('Custom path unchanged, skipping save');
      return true;
    }
    
    // Print data to be saved
    console.log('[DEBUG-SAVE-PATH] Saving custom path with:', {
      pathLength: pathIds.length,
      vehiclePathsCount: metadata.vehiclePaths ? metadata.vehiclePaths.length : 0,
      customVehicleCount: metadata.customVehicleCount
    });
    
    // Build save request data
    const saveData = {
      path: pathIds,
      distance: distance
    };
    
    // Add metadata
    if (metadata.vehiclePaths) {
      saveData.vehiclePaths = metadata.vehiclePaths;
    }
    
    if (metadata.customVehicleCount) {
      saveData.customVehicleCount = metadata.customVehicleCount;
    }
    
    // Save to session
    await saveCustomPathToSession(saveData.path, saveData.distance, saveData);
    
    return true;
  } catch (error) {
    console.error('Error saving optimized custom path:', error);
    throw error;
  }
};

/**
 * Save user path
 * @param {string} groupId - Group ID
 * @param {Array} path - Path ID sequence
 * @param {number} distance - Path distance
 * @param {Object|Array} metadata - Path metadata (vehiclePaths, customVehicleCount, etc.)
 * @returns {string} - Saved path ID
 */
export const saveUserPath = async (groupId, path, distance, metadata = {}) => {
  try {
    const requestData = {
      group_id: groupId,
      module: "vrp",
      path: path,
      distance: distance
    };

    // If metadata is an array, assume it's vehiclePaths
    if (Array.isArray(metadata)) {
      requestData.vehicle_paths = metadata;
    }
    // If metadata is an object, add all its properties
    else if (metadata && typeof metadata === 'object') {
      // If vehiclePaths property exists, add to request
      if (metadata.vehiclePaths) {
        requestData.vehicle_paths = metadata.vehiclePaths;
      }
      
      // If customVehicleCount property exists, add to request
      if (metadata.customVehicleCount) {
        requestData.custom_vehicle_count = metadata.customVehicleCount;
      }
      
      // Add any other potential metadata properties
      Object.entries(metadata).forEach(([key, value]) => {
        if (!['vehiclePaths', 'customVehicleCount'].includes(key)) {
          requestData[key] = value;
        }
      });
    }
    
    console.log('[DEBUG-SESSION] Saving custom path with request data:', {
      pathLength: path.length,
      hasVehiclePaths: Boolean(requestData.vehicle_paths),
      vehiclePathsCount: requestData.vehicle_paths ? requestData.vehicle_paths.length : 0,
      customVehicleCount: requestData.custom_vehicle_count
    });
    
    const response = await axios.post(VRP_SESSION_SAVE_CUSTOM_PATH, requestData);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from save custom path to session API:', response.data.error);
      throw new Error(response.data.error || 'Error saving custom path to session');
    }
  } catch (error) {
    console.error('Error calling save custom path to session API:', error);
    throw error;
  }
}; 