/**
 * Global Configuration for LogiSim Frontend Application
 * Contains API endpoints, environment settings, and feature configurations
 */

/**
 * Core Application Settings
 */
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const APP_CONFIG = {
  title: "LogiSim TSP",
  version: "1.0.0",
};

/**
 * Core API Endpoints
 * Base endpoints for path management and algorithm execution
 */
export const USER_PATH_COST_API = `${API_BASE_URL}/api/paths`;
export const TSP_SOLVE_API = `${API_BASE_URL}/api/tsp/solve`;
export const TSP_ALGORITHMS_API = `${API_BASE_URL}/api/tsp/algorithms`;
export const VRP_SOLVE_API = `${API_BASE_URL}/api/vrp/solve`;
export const VRP_ALGORITHMS_API = `${API_BASE_URL}/api/vrp/algorithms`;
export const PATHS_GET_API = `${API_BASE_URL}/api/paths`;
export const DELETE_PATH_API = (id) => `${API_BASE_URL}/api/paths/${id}`;
export const CLEAR_PATHS_API = `${API_BASE_URL}/api/paths/group`;
export const COMPARE_PATHS_API = `${API_BASE_URL}/api/compare`;

/**
 * TSP Session Management APIs
 * Endpoints for managing TSP solution paths and session data
 */
export const TSP_SESSION_SAVE_AUTO_PATH = `${API_BASE_URL}/api/session/tsp/auto`;
export const TSP_SESSION_SAVE_CUSTOM_PATH = `${API_BASE_URL}/api/session/tsp/custom`;
export const TSP_SESSION_GET_PATHS = `${API_BASE_URL}/api/session/tsp`;
export const TSP_SESSION_CLEAR_ALL = `${API_BASE_URL}/api/session/tsp/clear`;
export const TSP_SESSION_CLEAR_AUTO_PATH = `${API_BASE_URL}/api/session/tsp/clear/auto`;
export const TSP_SESSION_CLEAR_CUSTOM_PATH = `${API_BASE_URL}/api/session/tsp/clear/custom`;

/**
 * VRP Session Management APIs
 * Endpoints for managing VRP solution paths and session data
 */
export const VRP_SESSION_SAVE_AUTO_PATH = `${API_BASE_URL}/api/session/vrp/auto`;
export const VRP_SESSION_SAVE_CUSTOM_PATH = `${API_BASE_URL}/api/session/vrp/custom`;
export const VRP_SESSION_GET_PATHS = `${API_BASE_URL}/api/session/vrp`;
export const VRP_SESSION_CLEAR_ALL = `${API_BASE_URL}/api/session/vrp/clear`;
export const VRP_SESSION_CLEAR_AUTO_PATH = `${API_BASE_URL}/api/session/vrp/clear/auto`;
export const VRP_SESSION_CLEAR_CUSTOM_PATH = `${API_BASE_URL}/api/session/vrp/clear/custom`;

/**
 * Mapbox Configuration
 * Settings for map visualization features
 */
export const MAPBOX_ACCESS_TOKEN = process.env.REACT_APP_MAPBOX_ACCESS_TOKEN;
export const MAPBOX_STYLE = "mapbox://styles/mapbox/navigation-day-v1";