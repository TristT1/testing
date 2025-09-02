/**
 * Path Service Module
 * Provides path calculation, path management, and path optimization related functionality
 */

// Import path calculation service functions
import { 
  formatDistance, 
  calculatePathDistance, 
  haversineDistance 
} from './PathCalculationService';

// Import path management service functions
import {
  usePathManagement,
  getActivePathByMode
} from './PathManagementService';

// Import path-related functions from API
import { 
  solveTp, 
  getTpMethods,
  deletePath
} from './ApiService';

// Export all path service functions
export {
  // Path calculation services
  formatDistance,
  calculatePathDistance,
  haversineDistance,
  
  // Path management services
  usePathManagement,
  getActivePathByMode,
  
  // Path API services
  solveTp,
  getTpMethods,
  deletePath
}; 