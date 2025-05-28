/**
 * Path API Service
 * Handles interactions with backend path APIs
 */
import axios from 'axios';
import { 
  TSP_SOLVE_API, 
  TSP_ALGORITHMS_API,
  PATHS_GET_API, 
  DELETE_PATH_API,
  USER_PATH_COST_API,
  COMPARE_PATHS_API,
} from '../../../../config';

/**
 * Solve TSP problem
 * @param {string} groupId - Group ID
 * @param {Array} locations - Array of location points
 * @param {string} startId - Start point ID (optional)
 * @param {string} algorithm - Algorithm name (optional, defaults to "nearest_neighbor")
 * @returns {Object} - Result containing path, distance and time
 */
export const solveTsp = async (groupId, locations, startId = null, algorithm = "nearest_neighbor") => {
  try {
    // Ensure each object in locations array matches backend Location model format
    // Map frontend latitude/longitude to backend expected lat/lng
    const formattedLocations = locations.map(loc => ({
      id: loc.id,
      lat: loc.latitude,
      lng: loc.longitude,
      name: loc.name
    }));

    const response = await axios.post(TSP_SOLVE_API, {
      group_id: groupId,
      params: {
        locations: formattedLocations,
        start_id: startId,
        algorithm: algorithm
      }
    });

    if (response.data.success) {
      return {
        path: response.data.data.path,
        distance: response.data.data.distance,
        time: response.data.data.duration,
        algorithm: response.data.data.algorithm || algorithm
      };
    } else {
      console.error('TSP solve API returned error:', response.data.error);
      throw new Error(response.data.error || 'Error solving TSP');
    }
  } catch (error) {
    console.error('Error calling TSP solve API:', error);
    throw error;
  }
};

/**
 * Get TSP available algorithm information
 * Returns all available algorithms and their details
 * @returns {Object} - Object containing list of available algorithms and algorithm details
 */
export const getTspAlgorithms = async () => {
  try {
    const response = await axios.get(TSP_ALGORITHMS_API);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Get TSP algorithms API returned error:', response.data.error);
      throw new Error(response.data.error || 'Failed to get TSP algorithm information');
    }
  } catch (error) {
    console.error('Error calling TSP algorithms API:', error);
    throw error;
  }
};

/**
 * Get path history for specific group
 * @param {string} groupId - Group ID
 * @param {string} module - Module type (optional, defaults to "tsp")
 * @returns {Object} - Object containing user and system paths
 */
export const getPathsByGroup = async (groupId, module = "tsp") => {
  try {
    const response = await axios.get(`${PATHS_GET_API}/${groupId}?module=${module}`);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Get path history API returned error:', response.data.error);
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
 * @param {Array} path - Path ID sequence
 * @param {number} distance - Path distance
 * @param {Object} metadata - Metadata (optional)
 * @returns {string} - Saved path ID
 */
export const saveUserPath = async (groupId, path, distance, metadata = {}) => {
  try {
    const response = await axios.post(USER_PATH_COST_API, {
      group_id: groupId,
      module: "tsp",
      path: path,
      distance: distance,
      metadata: metadata
    });
    
    if (response.data.success) {
      return response.data.data.path_id;
    } else {
      console.error('Save user path API returned error:', response.data.error);
      throw new Error(response.data.error || 'Error saving user path');
    }
  } catch (error) {
    console.error('Error calling save user path API:', error);
    throw error;
  }
};

/**
 * Delete path
 * @param {string} pathId - Path ID
 * @returns {boolean} - Whether deletion was successful
 */
export const deletePath = async (pathId) => {
  try {
    const response = await axios.delete(DELETE_PATH_API(pathId));
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Delete path API returned error:', response.data.error);
      throw new Error(response.data.error || 'Error deleting path');
    }
  } catch (error) {
    console.error('Error calling delete path API:', error);
    throw error;
  }
};

/**
 * Compare two paths
 * @param {string} groupId - Group ID
 * @param {string} userPathId - User path ID
 * @param {string} systemPathId - System path ID
 * @param {string} module - Module type (optional, defaults to "tsp")
 * @returns {Object} - Comparison results
 */
export const comparePathsById = async (groupId, userPathId, systemPathId, module = "tsp") => {
  try {
    const response = await axios.post(COMPARE_PATHS_API, {
      group_id: groupId,
      module: module,
      user_path_id: userPathId,
      system_path_id: systemPathId
    });
    
    if (response.data.success) {
      const comparison = response.data.data.comparison;
      return {
        user_distance: comparison.user_distance,
        system_distance: comparison.system_distance,
        difference_percent: comparison.difference_percent,
        overlap_rate: comparison.overlap_rate,
        score: comparison.score
      };
    } else {
      console.error('Compare paths API returned error:', response.data.error);
      throw new Error(response.data.error || 'Error comparing paths');
    }
  } catch (error) {
    console.error('Error calling compare paths API:', error);
    throw error;
  }
}; 