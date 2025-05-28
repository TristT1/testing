/**
 * Mode Services Module
 * Provides mode switching, mode state management and mode-specific functionality
 */

// Import mode management service functionality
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

// Export all mode service functionality
export {
  // Mode constants and types
  MODES,
  SETUP_SUBMODES,
  
  // Mode management functionality
  useModeSwitching,
  getActiveModeName,
  
  // Mode check functionality
  isAutoMode,
  isCustomMode,
  isSetupMode,
  isCompareMode
}; 