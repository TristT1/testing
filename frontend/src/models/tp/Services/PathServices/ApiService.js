/**
 * TP Path API Service
 * Handles interactions with backend TP (Transportation Problem) APIs
 */
import axios from 'axios';
import { TP_SOLVE_API, DELETE_PATH_API } from '../../../../config';

/**
 * Solve TP problem
 * @param {Object} requestData - Request data containing costs, supply, demand, method, etc.
 * @returns {Object} - Result containing allocations, total cost and steps
 */
export const solveTransport = async (requestData) => {
  try {
    const response = await axios.post(TP_SOLVE_API, requestData);

    if (response.status === 200 && response.data) {
      return response.data;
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
 * Legacy function for backward compatibility
 */
export const solveTp = async (costs, supply, demand, method = "vam", forbidden = null, log = false) => {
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

  return solveTransport(requestData);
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
        name: "nw", 
        display_name: "Northwest Corner",
        description: "Start from top-left corner and allocate maximum possible",
        complexity: "O(m+n)",
        quality: "Basic feasible solution"
      },
      { 
        name: "lc", 
        display_name: "Least Cost Method",
        description: "Always allocate to the cell with minimum cost first",
        complexity: "O(mn log(mn))",
        quality: "Better than NW, considers costs"
      },
      { 
        name: "vam", 
        display_name: "Vogel's Approximation Method",
        description: "Use penalties to make better allocation decisions",
        complexity: "O(mn)",
        quality: "Near-optimal solutions"
      },
      { 
        name: "vam+modi", 
        display_name: "VAM + MODI Optimization",
        description: "VAM initial solution optimized with MODI method",
        complexity: "O(mn)",
        quality: "Optimal or near-optimal"
      },
      { 
        name: "lp", 
        display_name: "Linear Programming",
        description: "Exact optimal solution using LP solver",
        complexity: "Polynomial",
        quality: "Guaranteed optimal"
      }
    ];
    return methods;
  } catch (error) {
    console.error('Error getting TP methods:', error);
    return [];
  }
};

/**
 * Delete a path
 * @param {string} pathId - ID of the path to delete
 * @returns {Object} - Deletion result
 */
export const deletePath = async (pathId) => {
  try {
    const response = await axios.delete(`${DELETE_PATH_API}/${pathId}`);
    
    if (response.status === 200) {
      return {
        success: true,
        message: response.data.message || 'Path deleted successfully'
      };
    } else {
      throw new Error(response.data.error || 'Error deleting path');
    }
  } catch (error) {
    console.error('Error deleting path:', error);
    throw new Error(`Unexpected error deleting path: ${error.message}`);
  }
};