/**
 * Vehicle Services Module
 * Exports all vehicle-related service functionality
 */

// Import vehicle API service functionality
import { 
  solveVrp,
  getVrpAlgorithms
} from './VehicleApiService';

// Import vehicle path service functionality
import {
  calculateTotalVehiclePathsDistance,
  getVehiclePathById,
  vehiclePathsToGeoJson
} from './VehiclePathService';

// Export all vehicle service functionality
export {
  // Vehicle API Services
  solveVrp,
  getVrpAlgorithms,
  
  // Vehicle Path Services
  calculateTotalVehiclePathsDistance,
  getVehiclePathById,
  vehiclePathsToGeoJson
}; 