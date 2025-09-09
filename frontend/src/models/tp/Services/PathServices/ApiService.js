/**
 * TP Path API Service
 * Handles interactions with backend TP (Transportation Problem) APIs
 */
import axios from 'axios';
import { 
  TP_SOLVE_API,
  DELETE_PATH_API,
  TP_OSM_DISTANCE_MATRIX_API,
  TP_OSM_SOLVE_API,
  TP_OSM_NETWORK_GEOJSON_API
} from '../../../../config';

/**
 * Solve TP problem
 * @param {Array} costs - Cost matrix (2D array)
 * @param {Array} supply - Supply array
 * @param {Array} demand - Demand array
 * @param {string} method - Solver method (vam, nwc, minimum_cost)
 * @param {Array} forbidden - Forbidden routes (optional, array of [i,j] pairs)
 * @param {boolean} log - Enable logging (optional)
 * @returns {Object} - Result containing allocations, total cost and steps
 */
export const solveTp = async (costs, supply, demand, method = "vam", forbidden = null, log = false) => {
  try {
    const requestData = {
      costs: costs,
      supply: supply,
      demand: demand,
      method: method,
      log: log
    };
    
    if (forbidden && forbidden.length > 0) {
      requestData.forbidden = forbidden;
    }

    const response = await axios.post(TP_SOLVE_API, requestData);

    if (response.status === 200 && response.data) {
      const data = response.data;
      return {
        method: data.method || method,
        allocations: data.allocations || [],
        total_cost: data.total_cost || 0,
        steps: data.steps || [],
        lp_optimal_cost: data.lp_optimal_cost,
        lp_optimal_allocations: data.lp_optimal_allocations,
        notes: data.notes
      };
    } else {
      throw new Error(response.data.error || 'Error solving TP');
    }
  } catch (error) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error(`Unexpected error solving TP: ${error.message}`);
  }
};

/**
 * Get TP available methods information
 * @returns {Array} - Array of method objects
 */
export const getTpMethods = async () => {
  try {
    // TP methods are typically hardcoded as they are well-defined
    const methods = [
      { 
        name: 'vam', 
        display_name: 'Vogel\'s Approximation Method', 
        description: 'VAM heuristic method for better initial solution' 
      },
      { 
        name: 'nwc', 
        display_name: 'North-West Corner', 
        description: 'Simple allocation method starting from top-left' 
      },
      { 
        name: 'minimum_cost', 
        display_name: 'Minimum Cost Method', 
        description: 'Greedy minimum cost allocation method' 
      }
    ];
    return methods;
  } catch (error) {
    console.error('Error getting TP methods:', error);
    throw new Error(`Failed to get TP method information: ${error.message}`);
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

// ================== OSM Related API Functions ==================

/**
 * Calculate distance matrix using OSM real road network
 * @param {Array} locations - Array of {latitude, longitude, name} objects
 * @param {Object} networkConfig - Network configuration {place_name or bbox, network_type}
 * @param {string} weight - Weight type ("length" or "travel_time")
 * @returns {Object} - Distance matrix response
 */
export const calculateOsmDistanceMatrix = async (locations, networkConfig, weight = "length") => {
  try {
    const requestData = {
      locations: locations,
      network_config: networkConfig,
      weight: weight
    };

    const response = await axios.post(TP_OSM_DISTANCE_MATRIX_API, requestData);

    if (response.status === 200 && response.data) {
      return response.data;
    } else {
      throw new Error(response.data.error || 'Error calculating OSM distance matrix');
    }
  } catch (error) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error(`Unexpected error calculating OSM distance matrix: ${error.message}`);
  }
};

/**
 * Solve TP problem using OSM real road network
 * @param {Array} supplyLocations - Supply location objects
 * @param {Array} demandLocations - Demand location objects
 * @param {Array} supply - Supply amounts
 * @param {Array} demand - Demand amounts
 * @param {Object} networkConfig - Network configuration
 * @param {string} method - Solver method
 * @param {string} weight - Weight type
 * @param {Array} forbidden - Forbidden routes (optional)
 * @param {boolean} log - Enable logging (optional)
 * @returns {Object} - OSM transport solution
 */
export const solveOsmTransport = async (
  supplyLocations, 
  demandLocations, 
  supply, 
  demand, 
  networkConfig, 
  method = "vam", 
  weight = "length",
  forbidden = null, 
  log = false
) => {
  try {
    const requestData = {
      supply_locations: supplyLocations,
      demand_locations: demandLocations,
      supply: supply,
      demand: demand,
      network_config: networkConfig,
      method: method,
      weight: weight,
      log: log
    };
    
    if (forbidden && forbidden.length > 0) {
      requestData.forbidden = forbidden;
    }

    const response = await axios.post(TP_OSM_SOLVE_API, requestData);

    if (response.status === 200 && response.data) {
      return response.data;
    } else {
      throw new Error(response.data.error || 'Error solving OSM transport problem');
    }
  } catch (error) {
    console.error('OSM Transport API Error:', error);
    
    if (error.response) {
      // Server responded with error status
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      
      if (error.response.data && error.response.data.detail) {
        throw new Error(error.response.data.detail);
      } else if (error.response.data && error.response.data.error) {
        throw new Error(error.response.data.error);
      } else {
        throw new Error(`Server error ${error.response.status}: ${error.response.statusText}`);
      }
    } else if (error.request) {
      // Request was made but no response received
      console.error('No response received:', error.request);
      throw new Error('No response from server. Please check if the backend is running.');
    } else {
      // Something else happened
      console.error('Request setup error:', error.message);
      throw new Error(`Request error: ${error.message}`);
    }
  }
};



/**
 * Get OSM network as GeoJSON for visualization
 * @param {string} placeName - Place name (optional)
 * @param {string} bbox - Bounding box "north,south,east,west" (optional)  
 * @param {string} networkType - Network type ("drive", "walk", "bike", "all")
 * @returns {Object} - Network GeoJSON data
 */
export const getOsmNetworkGeojson = async (placeName = null, bbox = null, networkType = "drive") => {
  try {
    const params = {
      network_type: networkType
    };
    
    if (placeName) {
      params.place_name = placeName;
    } else if (bbox) {
      params.bbox = bbox;
    } else {
      throw new Error("Either place_name or bbox must be provided");
    }

    const response = await axios.get(TP_OSM_NETWORK_GEOJSON_API, { params });

    if (response.status === 200 && response.data) {
      return response.data;
    } else {
      throw new Error(response.data.error || 'Error getting OSM network GeoJSON');
    }
  } catch (error) {
    if (error.response && error.response.data && error.response.data.detail) {
      throw new Error(error.response.data.detail);
    }
    throw new Error(`Unexpected error getting OSM network GeoJSON: ${error.message}`);
  }
};