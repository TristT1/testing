/**
 * Session Management Service
 * Handles path storage functionality related to user sessions
 */
import axios from 'axios';
import { 
  API_BASE_URL,
  TSP_SESSION_SAVE_AUTO_PATH,
  TSP_SESSION_SAVE_CUSTOM_PATH,
  TSP_SESSION_GET_PATHS,
  TSP_SESSION_CLEAR_ALL,
  TSP_SESSION_CLEAR_AUTO_PATH,
  TSP_SESSION_CLEAR_CUSTOM_PATH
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
    const response = await axios.post(TSP_SESSION_SAVE_AUTO_PATH, {
      path: path,
      distance: distance
    });
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Save auto path to session API returned error:', response.data.error);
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
 * @returns {Object} - Saved path data
 */
export const saveCustomPathToSession = async (path, distance) => {
  try {
    const response = await axios.post(TSP_SESSION_SAVE_CUSTOM_PATH, {
      path: path,
      distance: distance
    });
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Save custom path to session API returned error:', response.data.error);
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
    const response = await axios.get(TSP_SESSION_GET_PATHS);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Get session paths API returned error:', response.data.error);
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
    const response = await axios.post(TSP_SESSION_CLEAR_ALL);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Clear session paths API returned error:', response.data.error);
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
    const response = await axios.post(TSP_SESSION_CLEAR_AUTO_PATH);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Clear session auto path API returned error:', response.data.error);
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
    const response = await axios.post(TSP_SESSION_CLEAR_CUSTOM_PATH);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Clear session custom path API returned error:', response.data.error);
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
      console.error('Delete group API returned error:', response.data.error);
      throw new Error(response.data.error || 'Error deleting group');
    }
  } catch (error) {
    console.error('Error calling delete group API:', error);
    throw error;
  }
};

/**
 * Clean up TSP session data and backend group data
 * Called during initial page load to clear old data
 * @returns {Promise<void>}
 */
export const cleanupTspSession = async () => {
  try {
    // Clear session data - Directly call clear API, no longer need to find specific group ID
    await clearSessionPaths();
    console.log('Successfully cleared session data');
    
    // No longer need to get and delete specific group ID from localStorage as filename is now fixed
  } catch (error) {
    console.error('Error cleaning up storage data:', error);
  }
};

/**
 * Save auto path to session - Optimized version
 * Checks if path is same as previously saved path to avoid unnecessary save operations
 * @param {Array} path - Path ID sequence
 * @param {Array} locations - Array of location points
 * @param {Array} prevPath - Previously saved path (optional)
 * @returns {Promise<boolean>} - Whether save was successful
 */
export const saveOptimizedAutoPath = async (path, locations, prevPath = null) => {
  try {
    // If path hasn't changed, don't save
    if (prevPath && path && 
        prevPath.length === path.length && 
        prevPath.every((id, index) => id === path[index])) {
      return true;
    }
    
    // Calculate path distance
    const distance = calculatePathDistance(path, locations);
    
    // Save to session
    await saveAutoPathToSession(path, distance);
    return true;
  } catch (error) {
    console.error('Error saving optimized auto path:', error);
    throw error;
  }
};

/**
 * Save custom path to session - Optimized version
 * Checks if path is same as previously saved path to avoid unnecessary save operations
 * @param {Array} path - Path ID sequence
 * @param {Array} locations - Array of location points
 * @param {Array} prevPath - Previously saved path (optional)
 * @returns {Promise<boolean>} - Whether save was successful
 */
export const saveOptimizedCustomPath = async (path, locations, prevPath = null) => {
  try {
    // If path hasn't changed, don't save
    if (prevPath && path && 
        prevPath.length === path.length && 
        prevPath.every((id, index) => id === path[index])) {
      return true;
    }
    
    // Calculate path distance
    const distance = calculatePathDistance(path, locations);
    
    // Save to session
    await saveCustomPathToSession(path, distance);
    return true;
  } catch (error) {
    console.error('Error saving optimized custom path:', error);
    throw error;
  }
}; 