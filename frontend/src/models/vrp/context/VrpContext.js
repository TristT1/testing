import React, { createContext, useContext, useState, useRef, useCallback, useMemo } from 'react';
import { 
  getVisiblePaths, 
  useMapPointSelect,
  useModeSwitching,
  usePathManagement,
  saveOptimizedAutoPath,
  saveOptimizedCustomPath,
  clearSessionPaths,
  getSessionPaths,
  cleanupVrpSession,
  loadSessionPaths
} from '../Services';

// Create context
const VrpContext = createContext();

// Provide a hook to use the context
export const useVrp = () => {
  const context = useContext(VrpContext);
  if (!context) {
    throw new Error('useVrp must be used within a VrpProvider');
  }
  return context;
};

// Extract vehicle paths hook to manage the sidebar vehicle paths state
const useVehiclePathState = () => {
  // State for vehicle paths and selected vehicle
  const [vehiclePaths, setVehiclePaths] = useState([]);
  const [selectedVehicleIndex, setSelectedVehicleIndex] = useState(null);
  const [pathComplete, setPathComplete] = useState(false);
  // Custom path vehicle count
  const [customVehicleCount, setCustomVehicleCount] = useState(2);
  
  return {
    vehiclePaths, 
    setVehiclePaths,
    selectedVehicleIndex, 
    setSelectedVehicleIndex,
    pathComplete,
    setPathComplete,
    customVehicleCount,
    setCustomVehicleCount
  };
};

// Context provider component
export const VrpProvider = ({ children }) => {
  // Base state
  const [locations, setLocations] = useState([]);
  const [startId, setStartId] = useState('');
  const [showPanel, setShowPanel] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [maxCapacity, setMaxCapacity] = useState(0);

  // Use vehicle path state
  const {
    vehiclePaths,
    setVehiclePaths,
    selectedVehicleIndex,
    setSelectedVehicleIndex,
    pathComplete,
    setPathComplete,
    customVehicleCount,
    setCustomVehicleCount
  } = useVehiclePathState();

  // Use existing service hooks
  const { 
    currentMode, 
    setCurrentMode,
    currentModeRef,
    setupSubmode, 
    handleSubmodeSwitching
  } = useModeSwitching();

  // Use navigation management
  const isMountedRef = useRef(true);
  const isNavigatingRef = useRef(false);
  
  const goToHome = useCallback(() => {
    if (isMountedRef.current) {
      isNavigatingRef.current = true;
      window.location.href = '/';
    }
  }, []);

  // Use path management hook with enhanced return values
  const {
    autoPath,
    setAutoPath,
    customPath,
    setCustomPath,
    prevAutoPathRef,
    prevCustomPathRef,
    setPath,
    saveAutoPath,
    saveCustomPath
  } = usePathManagement(locations);

  // Use map point selection hook with enhanced return values
  const { 
    mapPointSelectCallback, 
    setMapPointSelect,
    clearMapPointSelect 
  } = useMapPointSelect();

  // Callback to clear all paths
  const clearAllPaths = useCallback(async () => {
    setAutoPath([]);
    setCustomPath([]);
    setPathComplete(false);
    try {
      await clearSessionPaths();
    } catch (err) {
      console.error('Failed to clear session paths:', err);
    }
  }, [setAutoPath, setCustomPath, setPathComplete]);

  // Initialize session data
  const initializeSession = useCallback(async () => {
    try {
      // Clean up session data and backend group data
      await cleanupVrpSession();
      
      // Then load session data (if any)
      setIsLoading(true);
      const sessionData = await getSessionPaths();
      
      // Use service to load path data
      loadSessionPaths(
        sessionData, 
        setAutoPath, 
        setCustomPath, 
        prevAutoPathRef, 
        prevCustomPathRef
      );
      
      // Consider path complete if custom path data exists
      if (sessionData && sessionData.custom && 
         (Array.isArray(sessionData.custom) && sessionData.custom.length > 0) || 
         (sessionData.custom.vehiclePaths && sessionData.custom.vehiclePaths.length > 0)) {
        setPathComplete(true);
      } else {
        setPathComplete(false);
      }
    } catch (error) {
      console.error('Failed to initialize session:', error);
      // If loading fails, clear paths
      setAutoPath([]);
      setCustomPath([]);
      setPathComplete(false);
    } finally {
      setIsLoading(false);
    }
  }, [setAutoPath, setCustomPath, prevAutoPathRef, prevCustomPathRef, setPathComplete]);

  // Calculate visible paths for current mode
  const visiblePaths = useMemo(() => {
    const paths = getVisiblePaths(currentMode, autoPath, customPath);
    
    // Add debug logging
    console.log('[DEBUG-VRPCONTEXT] Current mode:', currentMode, 'Custom vehicle count:', customVehicleCount);
    
    // Add detailed customPath info logging
    if (customPath) {
      console.log('[DEBUG-VRPCONTEXT-DETAIL] CustomPath details:', {
        isArray: Array.isArray(customPath),
        length: Array.isArray(customPath) ? customPath.length : 'N/A',
        hasVehiclePaths: Boolean(customPath.vehiclePaths),
        vehiclePathsCount: customPath.vehiclePaths ? customPath.vehiclePaths.length : 0,
        hasCustomVehicleCount: Boolean(customPath.customVehicleCount),
        customVehicleCountValue: customPath.customVehicleCount,
        contextVehicleCount: customVehicleCount
      });
    }
    
    // Handle different custom path formats
    if (customPath) {
      if (customPath.vehiclePaths && Array.isArray(customPath.vehiclePaths) && 
          (currentMode === 'Custom Path' || currentMode === 'Comparison Mode')) {
        // Use vehiclePaths format
        console.log('[DEBUG-PATHS] Detected vehiclePaths data in custom path:', customPath.vehiclePaths.length);
        
        // In comparison mode, ensure customPath data is correctly passed
        if (currentMode === 'Comparison Mode') {
          paths.custom = {...customPath};
          paths.customVehiclePaths = customPath.vehiclePaths;
          
          // Ensure correct vehicle count, prioritize value from customPath
          if (customPath.customVehicleCount) {
            paths.customVehicleCount = customPath.customVehicleCount;
            console.log('[DEBUG-PATHS-COMPARE] Using customVehicleCount from customPath:', customPath.customVehicleCount);
          } else if (customPath.vehiclePaths.length > 0) {
            paths.customVehicleCount = customPath.vehiclePaths.length;
            console.log('[DEBUG-PATHS-COMPARE] Using vehiclePaths.length as customVehicleCount:', customPath.vehiclePaths.length);
          } else {
            paths.customVehicleCount = customVehicleCount;
            console.log('[DEBUG-PATHS-COMPARE] Using customVehicleCount from context:', customVehicleCount);
          }
        } else {
          paths.vehiclePaths = customPath.vehiclePaths;
        }
      } else if (customPath.type === 'FeatureCollection' && currentMode === 'Comparison Mode') {
        // If in GeoJSON format, pass complete GeoJSON object in comparison mode
        console.log('[DEBUG-PATHS] Passing GeoJSON format custom path in comparison mode');
        paths.custom = customPath;
        paths.customVehicleCount = customVehicleCount;  // Add vehicle count information
        
        // Try to extract vehicle path data from GeoJSON
        if (customPath.features && Array.isArray(customPath.features)) {
          paths.customVehiclePaths = customPath.features.map((feature, index) => ({
            id: feature.properties?.vehicle_id || index + 1,
            vehicle_id: feature.properties?.vehicle_id || index + 1,
            color: feature.properties?.color || '#FF5722',
            distance: feature.properties?.distance || 0,
            path: feature.properties?.path_ids || []
          }));
        }
      } else if (Array.isArray(customPath) && currentMode === 'Comparison Mode') {
        // When customPath is a simple array, also add vehicle count info
        paths.customVehicleCount = customVehicleCount;
      }
    }
    
    return paths;
  }, [currentMode, autoPath, customPath, customVehicleCount]);  // Add dependencies

  // Initialize component on mount
  const initialize = useCallback(() => {
    isMountedRef.current = true;
    isNavigatingRef.current = false;
    initializeSession();
    
    return () => {
      isMountedRef.current = false;
    };
  }, [initializeSession]);

  // Value provided to context
  const contextValue = {
    // Base state
    locations,
    setLocations,
    startId,
    setStartId,
    showPanel,
    setShowPanel,
    isLoading,
    maxCapacity,
    setMaxCapacity,
    
    // Navigation
    goToHome,
    isMountedRef,
    isNavigatingRef,
    initialize,
    
    // Mode management
    currentMode,
    setCurrentMode,
    currentModeRef,
    setupSubmode,
    handleSubmodeSwitching,
    
    // Path management
    autoPath,
    setAutoPath,
    customPath,
    setCustomPath,
    prevAutoPathRef,
    prevCustomPathRef,
    setPath: (path) => setPath(path, currentMode),
    saveAutoPath,
    saveCustomPath,
    clearAllPaths,
    visiblePaths,
    
    // Vehicle path management - for unfinished path visualization
    vehiclePaths,
    setVehiclePaths,
    selectedVehicleIndex,
    setSelectedVehicleIndex,
    pathComplete,
    setPathComplete,
    customVehicleCount,
    setCustomVehicleCount,
    
    // Map interaction
    mapPointSelectCallback,
    setMapPointSelect,
    clearMapPointSelect
  };

  return (
    <VrpContext.Provider value={contextValue}>
      {children}
    </VrpContext.Provider>
  );
}; 