/**
 * Mode Service Module
 * Provides mode switching, mode state management, and mode-specific functionality
 */

// Import mode management service functions
import {
  MODES,
  SETUP_SUBMODES,
  useModeSwitching,
  getActiveModeName,
  isAutoMode,
  isCustomMode,
  isSetupMode,
  isCompareMode
} from './ModeServices';

// Export all mode service functions
export {
  // Mode constants and types
  MODES,
  SETUP_SUBMODES,
  
  // Mode management functions
  useModeSwitching,
  getActiveModeName,
  
  // Mode check functions
  isAutoMode,
  isCustomMode,
  isSetupMode,
  isCompareMode
}; 