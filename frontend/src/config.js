/**
 * Frontend Application Configuration
 */

// API server base URL, set according to environment
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Other global configurations
export const APP_CONFIG = {
  title: "LogiSim TSP",
  version: "1.0.0",
};

export const USER_PATH_COST_API = `${API_BASE_URL}/api/paths`;
export const TSP_SOLVE_API = `${API_BASE_URL}/api/tsp/solve`;
export const TSP_ALGORITHMS_API = `${API_BASE_URL}/api/tsp/algorithms`;
export const VRP_SOLVE_API = `${API_BASE_URL}/api/vrp/solve`;
export const VRP_ALGORITHMS_API = `${API_BASE_URL}/api/vrp/algorithms`;
export const PATHS_GET_API = `${API_BASE_URL}/api/paths`;
export const DELETE_PATH_API = (id) => `${API_BASE_URL}/api/paths/${id}`;
export const CLEAR_PATHS_API = `${API_BASE_URL}/api/paths/group`;
export const COMPARE_PATHS_API = `${API_BASE_URL}/api/compare`;

// TSP session storage APIs
export const TSP_SESSION_SAVE_AUTO_PATH = `${API_BASE_URL}/api/storage/session/tsp/auto`;
export const TSP_SESSION_SAVE_CUSTOM_PATH = `${API_BASE_URL}/api/storage/session/tsp/custom`;
export const TSP_SESSION_GET_PATHS = `${API_BASE_URL}/api/storage/session/tsp`;
export const TSP_SESSION_CLEAR_ALL = `${API_BASE_URL}/api/storage/session/tsp/clear`;
export const TSP_SESSION_CLEAR_AUTO_PATH = `${API_BASE_URL}/api/storage/session/tsp/clear/auto`;
export const TSP_SESSION_CLEAR_CUSTOM_PATH = `${API_BASE_URL}/api/storage/session/tsp/clear/custom`;

// VRP session storage APIs
export const VRP_SESSION_SAVE_AUTO_PATH = `${API_BASE_URL}/api/storage/session/vrp/auto`;
export const VRP_SESSION_SAVE_CUSTOM_PATH = `${API_BASE_URL}/api/storage/session/vrp/custom`;
export const VRP_SESSION_GET_PATHS = `${API_BASE_URL}/api/storage/session/vrp`;
export const VRP_SESSION_CLEAR_ALL = `${API_BASE_URL}/api/storage/session/vrp/clear`;
export const VRP_SESSION_CLEAR_AUTO_PATH = `${API_BASE_URL}/api/storage/session/vrp/clear/auto`;
export const VRP_SESSION_CLEAR_CUSTOM_PATH = `${API_BASE_URL}/api/storage/session/vrp/clear/custom`;

// Mapbox configuration
export const MAPBOX_ACCESS_TOKEN = process.env.REACT_APP_MAPBOX_ACCESS_TOKEN;
// Using the most common base style, this style has access to most tokens
export const MAPBOX_STYLE = "mapbox://styles/mapbox/navigation-day-v1";