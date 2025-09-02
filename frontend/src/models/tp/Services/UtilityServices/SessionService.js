/**
 * TSP Utility Service  
 * Provides core utility functions for TSP operations
 * NOTE: Session storage functionality has been removed - TSP now uses pure memory state
 */
import axios from 'axios';
import { TSP_SAVE_CUSTOM_PATH } from '../../../../config';

/**
 * Haversine formula to calculate distance between two points on Earth
 * @param {number} lat1 - Latitude of first point
 * @param {number} lon1 - Longitude of first point 
 * @param {number} lat2 - Latitude of second point
 * @param {number} lon2 - Longitude of second point
 * @returns {number} Distance in kilometers
 */
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  
  return d;
};

/**
 * Calculate path distance based on Haversine formula
 * @param {Array} path - Path ID sequence
 * @param {Array} locations - Array of location objects
 * @returns {number} - Total distance in kilometers
 */
export const calculatePathDistance = (path, locations) => {
  if (!path || !locations || path.length < 2) return 0;
  
  let totalDistance = 0;
  
  for (let i = 0; i < path.length - 1; i++) {
    const currentLocation = locations.find(loc => loc.id === path[i]);
    const nextLocation = locations.find(loc => loc.id === path[i + 1]);
    
    if (currentLocation && nextLocation) {
      totalDistance += haversineDistance(
        currentLocation.latitude, currentLocation.longitude,
        nextLocation.latitude, nextLocation.longitude
      );
    }
  }
  
  return totalDistance;
};

/**
 * Save custom path to permanent storage
 * @param {Array} path - Path ID sequence
 * @param {number} distance - Path distance
 * @returns {Object} - Saved path data
 */
export const saveCustomPathToPermanent = async (path, distance) => {
  try {
    const requestData = {
      path: path,
      distance: distance
    };
    const response = await axios.post(TSP_SAVE_CUSTOM_PATH, requestData);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Save custom path API returned error:', response.data.error);
      throw new Error(response.data.error || 'Error saving custom path');
    }
  } catch (error) {
    console.error('Error calling save custom path API:', error);
    throw error;
  }
}; 