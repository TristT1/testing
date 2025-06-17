/**
 * Path Management Service
 * Handles path management related functionality
 */
import { useState, useCallback, useRef, useEffect } from 'react';
// Use root-level imports to avoid circular dependencies
import { 
  saveOptimizedAutoPath, 
  saveOptimizedCustomPath,
  clearSessionPaths,
  isAutoMode, 
  isCustomMode, 
  isSetupMode
} from '../../Services';

/**
 * Path Management Hook
 * Handles path setting and saving in different modes
 * @param {Array} locations - Array of location points
 * @returns {Object} Object containing path states and operation functions
 */
export const usePathManagement = (locations) => {
  // Path storage for different path modes
  const [autoPath, setAutoPath] = useState([]);
  const [customPath, setCustomPath] = useState([]);
  
  // Used to prevent circular updates
  const prevAutoPathRef = useRef(null);
  const prevCustomPathRef = useRef(null);
  const isSavingRef = useRef(false);
  
  // Save auto path to session - Using optimized service function
  const saveAutoPath = useCallback(async (path) => {
    if (!isSavingRef.current) {
      try {
        isSavingRef.current = true;
        await saveOptimizedAutoPath(path, locations, prevAutoPathRef.current);
        prevAutoPathRef.current = path ? [...path] : null;
      } finally {
        isSavingRef.current = false;
      }
    }
  }, [locations]);

  // Save custom path to session - Using optimized service function
  const saveCustomPath = useCallback(async (path) => {
    if (!isSavingRef.current) {
      try {
        isSavingRef.current = true;
        await saveOptimizedCustomPath(path, locations, prevCustomPathRef.current);
        prevCustomPathRef.current = path ? [...path] : null;
      } finally {
        isSavingRef.current = false;
      }
    }
  }, [locations]);

  // Set path for current mode
  const setPath = useCallback((path, currentMode, isFullPath = false) => {
    console.log('[DEBUG-PATH-MGMT] Setting path:', {
      pathLength: path?.length || 0,
      currentMode,
      isFullPath
    });
    
    // If path is an array, add _isFullPath flag
    let pathWithFlag = path;
    if (Array.isArray(path) && path.length > 0) {
      // Create a new array to preserve original path data, while adding the flag
      pathWithFlag = [...path];
      // Add isFullPath flag directly to the array object
      pathWithFlag._isFullPath = isFullPath;
    }
    
    if (isAutoMode(currentMode)) {
      setAutoPath(pathWithFlag);
      // Save to session
      if (pathWithFlag && pathWithFlag.length > 1) {
        saveAutoPath(pathWithFlag);
      }
    } else if (isCustomMode(currentMode)) {
      setCustomPath(pathWithFlag);
      // Save to session
      if (pathWithFlag && pathWithFlag.length > 1) {
        saveCustomPath(pathWithFlag);
      }
    } else if (isSetupMode(currentMode)) {
      // In setup points mode, clear all paths
      setAutoPath([]);
      setCustomPath([]);
      // Clear session
      clearSessionPaths().catch(err => console.error('Failed to clear session paths:', err));
    }
  }, [saveAutoPath, saveCustomPath]);

  return {
    autoPath,
    setAutoPath,
    customPath,
    setCustomPath,
    prevAutoPathRef,
    prevCustomPathRef,
    setPath,
    saveAutoPath,
    saveCustomPath
  };
};

/**
 * Get active path based on current mode
 * @param {string} currentMode - Current mode
 * @param {Array} autoPath - Auto path
 * @param {Array} customPath - Custom path
 * @returns {Array} Currently active path
 */
export const getActivePathByMode = (currentMode, autoPath, customPath) => {
  if (isAutoMode(currentMode)) {
    return autoPath;
  } else if (isCustomMode(currentMode)) {
    return customPath;
  }
  return [];
};

/**
 * Load saved path data
 * @param {Object} sessionData - Session data
 * @param {Function} setAutoPath - Function to set auto path
 * @param {Function} setCustomPath - Function to set custom path
 * @param {Object} prevAutoPathRef - Reference to previous auto path
 * @param {Object} prevCustomPathRef - Reference to previous custom path
 */
export const loadSessionPaths = (
  sessionData, 
  setAutoPath, 
  setCustomPath, 
  prevAutoPathRef, 
  prevCustomPathRef
) => {
  if (!sessionData) return;
  
  // Load auto path
  if (sessionData.auto && sessionData.auto.path) {
    setAutoPath(sessionData.auto.path);
    if (prevAutoPathRef && prevAutoPathRef.current !== undefined) {
      prevAutoPathRef.current = [...sessionData.auto.path];
    }
  }
  
  // Load custom path
  if (sessionData.custom && sessionData.custom.path) {
    setCustomPath(sessionData.custom.path);
    if (prevCustomPathRef && prevCustomPathRef.current !== undefined) {
      prevCustomPathRef.current = [...sessionData.custom.path];
    }
  }
}; 