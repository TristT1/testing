/**
 * Path API Service
 * Handles interactions with backend path APIs
 */
import axios from 'axios';
import { 
  PATHS_GET_API, 
  DELETE_PATH_API,
  USER_PATH_COST_API,
  COMPARE_PATHS_API,
} from '../../../../config';

/**
 * Get path history for specific group
 * @param {string} groupId - Group ID
 * @param {string} module - Module type (optional, defaults to "vrp")
 * @returns {Object} - Object containing user and system paths
 */
export const getPathsByGroup = async (groupId, module = "vrp") => {
  try {
    const response = await axios.get(`${PATHS_GET_API}/${groupId}?module=${module}`);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from get path history API:', response.data.error);
      throw new Error(response.data.error || 'Error getting path history');
    }
  } catch (error) {
    console.error('Error calling get path history API:', error);
    throw error;
  }
};

/**
 * Save user path
 * @param {string} groupId - Group ID
 * @param {Array} path - Array of path points
 * @param {number} distance - Path distance
 * @param {Object} metadata - Additional metadata (optional)
 * @returns {Object} - Saved path object
 */
export const saveUserPath = async (groupId, path, distance, metadata = {}) => {
  try {
    const requestData = {
      group_id: groupId,
      path: path,
      distance: distance,
      module: "vrp",
      metadata: metadata
    };
    
    const response = await axios.post(USER_PATH_COST_API, requestData);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from save user path API:', response.data.error);
      throw new Error(response.data.error || 'Error saving user path');
    }
  } catch (error) {
    console.error('Error calling save user path API:', error);
    throw error;
  }
};

/**
 * Delete a path
 * @param {string} pathId - Path ID to delete
 * @returns {boolean} - Success status
 */
export const deletePath = async (pathId) => {
  try {
    const response = await axios.delete(`${DELETE_PATH_API}/${pathId}`);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Error returned from delete path API:', response.data.error);
      throw new Error(response.data.error || 'Error deleting path');
    }
  } catch (error) {
    console.error('Error calling delete path API:', error);
    throw error;
  }
};

/**
 * Compare paths by ID
 * @param {string} groupId - Group ID
 * @param {string} userPathId - User path ID
 * @param {string} systemPathId - System path ID
 * @param {string} module - Module type (optional, defaults to "vrp")
 * @returns {Object} - Comparison result
 */
export const comparePathsById = async (groupId, userPathId, systemPathId, module = "vrp") => {
  try {
    const requestData = {
      group_id: groupId,
      user_path_id: userPathId,
      system_path_id: systemPathId,
      module: module
    };
    
    const response = await axios.post(COMPARE_PATHS_API, requestData);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from compare paths API:', response.data.error);
      throw new Error(response.data.error || 'Error comparing paths');
    }
  } catch (error) {
    console.error('Error calling compare paths API:', error);
    throw error;
  }
}; 