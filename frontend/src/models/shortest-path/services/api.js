/**
 * Shortest Path API Service
 * 
 * Handles all API communication with the backend shortest path module.
 * Provides a clean interface for algorithm execution and data retrieval.
 */

import axios from 'axios';

// API base URL - adjust based on your backend configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

/**
 * API client configuration
 */
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/shortest-path`,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Error handler for API requests
 */
const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    console.error('API Error Response:', {
      status: error.response.status,
      statusText: error.response.statusText,
      data: error.response.data,
      headers: error.response.headers
    });
    
    const message = error.response.data?.detail || 
                   error.response.data?.message || 
                   error.response.data?.error ||
                   `Server error: ${error.response.status} ${error.response.statusText}`;
    throw new Error(message);
  } else if (error.request) {
    // Network error
    console.error('Network Error:', error.request);
    throw new Error('Network error: Unable to connect to server');
  } else {
    // Other error
    console.error('Request Setup Error:', error.message);
    throw new Error(error.message || 'Unknown error occurred');
  }
};

/**
 * Calculate shortest path using backend algorithm
 */
export const calculateShortestPath = async (requestData) => {
  try {
    console.log('API Request Data:', JSON.stringify(requestData, null, 2));
    const response = await apiClient.post('/calculate', requestData);
    return response.data;
  } catch (error) {
    console.error('API Error Details:', error.response?.data);
    handleApiError(error);
  }
};

/**
 * Get available algorithms from backend
 */
export const getAvailableAlgorithms = async () => {
  try {
    const response = await apiClient.get('/algorithms');
    return response.data.algorithms || [];
  } catch (error) {
    handleApiError(error);
  }
};

/**
 * Get sample graphs from backend
 */
export const getSampleGraphs = async () => {
  try {
    const response = await apiClient.get('/sample-graphs');
    return response.data.data?.graphs || {};
  } catch (error) {
    handleApiError(error);
  }
};

/**
 * Health check for the shortest path module
 */
export const healthCheck = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

/**
 * Test API connectivity
 */
export const testApiConnection = async () => {
  try {
    await healthCheck();
    return { connected: true, message: 'API connection successful' };
  } catch (error) {
    return { connected: false, message: error.message };
  }
};

export default {
  calculateShortestPath,
  getAvailableAlgorithms,
  getSampleGraphs,
  healthCheck,
  testApiConnection,
};
