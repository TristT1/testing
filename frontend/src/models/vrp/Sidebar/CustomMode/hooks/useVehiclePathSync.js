import { useRef, useCallback, useEffect } from 'react';
import { clearSessionPaths } from '../../../Services/UtilityServices';

/**
 * Vehicle Path Sync Hook
 * Responsible for throttling path updates and synchronizing with external path state
 */
export const useVehiclePathSync = ({
  setPath,
  path,
  currentModeRef,
  isCustomMode
}) => {
  // Use refs to track external path and update status
  const pathRef = useRef(path);
  const isUpdatingRef = useRef(false);
  
  // Update ref value when path changes
  useEffect(() => {
    pathRef.current = path;
  }, [path]);
  
  // Throttled function to update external path - optimized with useCallback
  const updatePathThrottled = useCallback((newPaths) => {
    console.log('[DEBUG-SYNC] UpdatePathThrottled called with paths:', newPaths.map(v => v.path.length));
    
    // Add safety check
    if (!newPaths || !Array.isArray(newPaths)) {
      console.error('[DEBUG-SYNC] Invalid newPaths:', newPaths);
      return;
    }
    
    try {
      // Merge all vehicle paths into a flat array
      const allPathIds = newPaths.flatMap(vehicle => 
        vehicle && vehicle.path ? 
          vehicle.path.map(point => point ? point.id : null).filter(Boolean) : 
          []
      );
      
      console.log('[DEBUG-SYNC] Merged path IDs:', allPathIds.length, 'Current path:', pathRef.current.length);
      
      // Check if updating or path hasn't changed
      if (isUpdatingRef.current) {
        console.log('[DEBUG-SYNC] Already updating, skipping');
        return;
      }
      
      // Check if paths are identical
      const pathsEqual = Array.isArray(pathRef.current) && 
                        pathRef.current.length === allPathIds.length && 
                        pathRef.current.every((id, i) => id === allPathIds[i]);
      
      if (pathsEqual && allPathIds.length > 0) {
        console.log('[DEBUG-SYNC] Paths are identical, skipping update');
        return;
      }
      
      // Create deep copies of paths and vehicle paths to avoid reference issues
      let newPathsCopy;
      try {
        newPathsCopy = JSON.parse(JSON.stringify(newPaths));
      } catch (err) {
        console.error('[DEBUG-SYNC] Error deep copying paths:', err);
        // Fallback to shallow copy
        newPathsCopy = [...newPaths];
      }
      
      const onlyStartPoints = newPathsCopy.every(vehicle => !vehicle.path || vehicle.path.length <= 1);
      
      // Update path references
      pathRef.current = allPathIds;
      
      if (onlyStartPoints) {
        console.log('[DEBUG-SYNC] All paths have only start points, clearing path');
        // Clear paths but pass vehicle path info to keep UI in sync
        setPath([], { vehiclePaths: newPathsCopy });
        
        // Ensure session storage paths are cleared to avoid state inconsistency
        clearSessionPaths()
          .then(() => console.log('[DEBUG-SYNC] Session paths cleared successfully'))
          .catch(err => console.error('[DEBUG-SYNC] Failed to clear session paths:', err));
      } else if (allPathIds.length > 1) {
        // Normal update path: multiple points
        console.log('[DEBUG-SYNC] Updating normal path with', allPathIds.length, 'points');
        
        // Create new path ID array to avoid referencing original array
        const pathIdsCopy = [...allPathIds];
        
        // Delay update to avoid rapid consecutive updates
        setTimeout(() => {
          setPath(pathIdsCopy, { vehiclePaths: newPathsCopy });
        }, 50);
      } else {
        console.log('[DEBUG-SYNC] Path too short, not updating');
      }
      
      // Set timeout to allow other updates, extend timeout to avoid rapid consecutive updates
      setTimeout(() => {
        isUpdatingRef.current = false;
        console.log('[DEBUG-SYNC] Reset updating flag');
      }, 500);
    } catch (err) {
      console.error('[DEBUG-SYNC] Error in updatePathThrottled:', err);
      isUpdatingRef.current = false;
    }
  }, [setPath, currentModeRef, isCustomMode]);
  
  // Cleanup callback on unmount
  useEffect(() => {
    return () => {
      isUpdatingRef.current = false;
    };
  }, []);
  
  return {
    updatePathThrottled,
    pathRef,
    isUpdatingRef
  };
}; 