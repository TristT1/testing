/**
 * Utility Services Module
 * Provides common utility functions and helper features
 */

// Import session management service functionality
import { 
  saveAutoPathToSession, 
  saveCustomPathToSession, 
  getSessionPaths, 
  clearSessionPaths, 
  clearSessionAutoPath, 
  clearSessionCustomPath,
  deleteGroup,
  cleanupTspSession,
  saveOptimizedAutoPath,
  saveOptimizedCustomPath
} from './SessionService';

// Export all utility service functionality
export {
  // Session management functionality
  saveAutoPathToSession, 
  saveCustomPathToSession, 
  getSessionPaths, 
  clearSessionPaths, 
  clearSessionAutoPath, 
  clearSessionCustomPath,
  deleteGroup,
  cleanupTspSession,
  saveOptimizedAutoPath,
  saveOptimizedCustomPath
}; 