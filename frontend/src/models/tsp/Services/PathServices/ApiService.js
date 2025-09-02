/**
 * Path API Service
 * Handles interactions with backend path APIs
 */
import axios from 'axios';
import { 
  TSP_SOLVE_API, 
  TSP_ALGORITHMS_API,
  DELETE_PATH_API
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

      throw new Error(response.data.error || 'Error solving TSP');
    }
  } catch (error) {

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

      throw new Error(response.data.error || 'Failed to get TSP algorithm information');
    }
  } catch (error) {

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

      throw new Error(response.data.error || 'Error deleting path');
    }
  } catch (error) {

    throw error;
  }
}; 