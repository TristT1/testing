/**
 * TP Services Module Unified Export
 * Export all functionality from various specialized service modules
 */

// Import various service modules
import * as DataServices from './DataServices';
import * as MapServices from './MapServices';
import * as PathServices from './PathServices';
import * as ModeServices from './ModeServices';
import * as UtilityServices from './UtilityServices';

// Unified export of all functionality - Data Services
export const {
  exportLocationsToJson,
  importLocationsFromJson,
  importLocationsFromCsv
} = DataServices;

// Unified export of all functionality - Map Services
export const {
  getVisiblePaths,
  shouldShowAutoPath,
  shouldShowCustomPath,
  shouldShowDistanceLabels,
  hasPathsToShow,
  getMapContainerClassName,
  useMapPointSelect,
  isMapClickAddPointEnabled,
  isPointSelectionEnabled
} = MapServices;

// Unified export of all functionality - Path Services
export const {
  formatDistance,
  calculatePathDistance,
  haversineDistance,
  usePathManagement,
  getActivePathByMode,
  solveTp,
  getTpMethods,
  deletePath
} = PathServices;

// Unified export of all functionality - Mode Services
export const {
  // Mode constants and types
  MODES,
  
  // Mode management functionality
  useModeSwitching,
  getActiveModeName,
  
  // Mode check functionality
  isAutoMode,
  isCustomMode,
  isSetupMode,
  isCompareMode
} = ModeServices;

// Unified export of all functionality - Utility Services
export const {
  saveCustomPathToPermanent
} = UtilityServices;

// Note: Session storage functionality has been removed
// TP now relies purely on in-memory state management 