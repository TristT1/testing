/**
 * Utility Services Module
 * Provides common utility functions and helper features
 * NOTE: Session storage functionality has been removed
 */

// Import utility service functionality
import { 
  calculatePathDistance,
  saveCustomPathToPermanent
} from './SessionService';

// Export all utility service functionality
export {
  // Path calculation utilities
  calculatePathDistance,
  // Permanent storage utilities
  saveCustomPathToPermanent
};