/**
 * Path Management Service
 * Handles functionality related to path management
 */
import { useState, useCallback, useRef, useEffect } from 'react';
// Use root-level imports to avoid circular dependencies
import { 
  saveOptimizedAutoPath, 
  saveOptimizedCustomPath,
  clearSessionPaths,
  clearSessionAutoPath,
  clearSessionCustomPath,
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
  
  // Save auto path to session - using optimized service function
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

  // Save custom path to session - using optimized service function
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
  const setPath = useCallback((path, currentMode, metadata = null) => {
    // 专门处理路径清除情况
    if (path.length === 0) {
      console.log(`[DEBUG-PATH] Clearing path in mode: ${currentMode}, with metadata:`, metadata);
      
      // 如果明确指定了清除自动路径
      if (metadata && metadata.isAutoPath) {
        console.log('[DEBUG-PATH] Explicitly clearing auto path');
        setAutoPath([]);
        // 清除自动路径会话数据
        clearSessionAutoPath().catch(err => console.error('Failed to clear auto path session:', err));
        return;
      }
      
      // 如果明确指定了清除自定义路径
      if (metadata && metadata.vehiclePaths) {
        console.log('[DEBUG-PATH] Explicitly clearing custom path with vehiclePaths');
        setCustomPath([]);
        // 清除自定义路径会话数据
        clearSessionCustomPath().catch(err => console.error('Failed to clear custom path session:', err));
        return;
      }
      
      // 如果当前在设置模式或未指定模式，清除所有路径
      if (isSetupMode(currentMode) || !currentMode) {
        console.log('[DEBUG-PATH] Clearing all paths in setup mode');
        setAutoPath([]);
        setCustomPath([]);
        // 清除会话数据
        clearSessionPaths().catch(err => console.error('Failed to clear all session paths:', err));
        return;
      }
      
      // 在其他模式下，确保清除当前模式的路径
      if (isAutoMode(currentMode)) {
        console.log('[DEBUG-PATH] Clearing auto path in auto mode');
        setAutoPath([]);
        clearSessionAutoPath().catch(err => console.error('Failed to clear auto path session:', err));
      } else if (isCustomMode(currentMode)) {
        console.log('[DEBUG-PATH] Clearing custom path in custom mode');
        setCustomPath([]);
        clearSessionCustomPath().catch(err => console.error('Failed to clear custom path session:', err));
      }
      
      return;
    }
    
    // 正常的路径设置逻辑
    if (isAutoMode(currentMode)) {
      // Handle multi-vehicle path metadata - similar to customPath handling
      if (metadata && metadata.vehiclePaths) {
        // Check if path already has vehiclePaths attached
        if (!path.vehiclePaths) {
          // Save vehiclePaths metadata to path
          const pathWithMetadata = Array.isArray(path) ? path : [];
          pathWithMetadata.vehiclePaths = metadata.vehiclePaths;
          setAutoPath(pathWithMetadata);
        } else {
          // If path already contains vehiclePaths, use it directly
          setAutoPath(path);
        }
      } else {
        // Check if path itself contains vehiclePaths
        if (path && path.vehiclePaths) {
          setAutoPath(path);
        } else {
          setAutoPath(path);
        }
      }
      
      // Save to session
      if (path && path.length > 1) {
        saveAutoPath(path);
      }
    } else if (isCustomMode(currentMode)) {
      // Handle multi-vehicle path metadata
      if (metadata && metadata.vehiclePaths) {
        try {
          console.log('[DEBUG-PATH-MGMT] Setting custom path with vehicle paths', 
            'Path length:', path.length,
            'Vehicles:', metadata.vehiclePaths.length
          );
          
          // Save vehiclePaths metadata to customPath's related properties
          // This allows other components to access this data
          const pathWithMetadata = Array.isArray(path) ? [...path] : [];
          
          // 使用JSON深拷贝避免引用问题
          try {
            pathWithMetadata.vehiclePaths = JSON.parse(JSON.stringify(metadata.vehiclePaths));
          } catch (err) {
            console.error('[DEBUG-PATH-MGMT] Error copying vehiclePaths:', err);
            // 回退到浅拷贝
            pathWithMetadata.vehiclePaths = [...metadata.vehiclePaths];
          }
          
          // 保存车辆数量信息，确保使用基本类型
          if (metadata.customVehicleCount) {
            pathWithMetadata.customVehicleCount = Number(metadata.customVehicleCount);
            console.log('[DEBUG-PATH-MGMT] Setting custom vehicle count:', pathWithMetadata.customVehicleCount);
          } else if (metadata.vehiclePaths.length > 0) {
            pathWithMetadata.customVehicleCount = metadata.vehiclePaths.length;
            console.log('[DEBUG-PATH-MGMT] Calculated custom vehicle count:', pathWithMetadata.customVehicleCount);
          }
          
          // 设置自定义路径
          setCustomPath(pathWithMetadata);
          
          // Save to session - 使用延迟避免状态冲突
          if (pathWithMetadata.length > 1) {
            setTimeout(() => {
              try {
                saveCustomPath(pathWithMetadata);
              } catch (saveErr) {
                console.error('[DEBUG-PATH-MGMT] Error saving custom path:', saveErr);
              }
            }, 100);
          }
        } catch (err) {
          console.error('[DEBUG-PATH-MGMT] Error setting custom path with vehiclePaths:', err);
        }
      } else {
        // Preserve previous vehiclePaths metadata if it exists
        setCustomPath(prevPath => {
          const newPath = Array.isArray(path) ? path : [];
          
          // If previous path had vehiclePaths metadata, preserve it
          if (prevPath && prevPath.vehiclePaths) {
            newPath.vehiclePaths = prevPath.vehiclePaths;
            
            // 保持customVehicleCount
            if (prevPath.customVehicleCount) {
              newPath.customVehicleCount = prevPath.customVehicleCount;
            } else if (prevPath.vehiclePaths.length > 0) {
              newPath.customVehicleCount = prevPath.vehiclePaths.length;
            }
          }
          
          // If path itself has customVehicleCount (directly attached), preserve it
          if (path && path.customVehicleCount) {
            newPath.customVehicleCount = path.customVehicleCount;
            console.log('[DEBUG-PATH-MGMT] Using path custom vehicle count:', path.customVehicleCount);
          }
          
          // Save to session
          if (newPath.length > 1) {
            saveCustomPath(newPath);
          }
          
          return newPath;
        });
      }
    } else if (isSetupMode(currentMode)) {
      // In setup path points mode, clear all paths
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
  
  console.log('[DEBUG-LOAD-PATHS] Loading session data:', {
    hasAutoPath: Boolean(sessionData.auto?.path),
    hasCustomPath: Boolean(sessionData.custom?.path),
    hasVehiclePaths: Boolean(sessionData.custom?.vehiclePaths),
    customVehicleCount: sessionData.custom?.customVehicleCount
  });
  
  // Load auto path
  if (sessionData.auto && sessionData.auto.path) {
    setAutoPath(sessionData.auto.path);
    if (prevAutoPathRef && prevAutoPathRef.current !== undefined) {
      prevAutoPathRef.current = [...sessionData.auto.path];
    }
  }
  
  // Load custom path
  if (sessionData.custom && sessionData.custom.path) {
    // Check if there is vehiclePaths metadata
    let customPathData = [...sessionData.custom.path];
    
    // If session data has vehiclePaths metadata, preserve it
    if (sessionData.custom.vehiclePaths) {
      customPathData.vehiclePaths = sessionData.custom.vehiclePaths;
      console.log('[DEBUG-LOAD-PATHS] Loaded vehiclePaths:', customPathData.vehiclePaths.length);
    }
    
    // If session data has customVehicleCount, preserve it
    if (sessionData.custom.customVehicleCount) {
      customPathData.customVehicleCount = sessionData.custom.customVehicleCount;
      console.log('[DEBUG-LOAD-PATHS] Loaded customVehicleCount:', customPathData.customVehicleCount);
    } 
    // 如果没有customVehicleCount但有vehiclePaths，计算vehiclePaths的长度
    else if (customPathData.vehiclePaths && customPathData.vehiclePaths.length > 0) {
      customPathData.customVehicleCount = customPathData.vehiclePaths.length;
      console.log('[DEBUG-LOAD-PATHS] Calculated customVehicleCount from vehiclePaths:', customPathData.customVehicleCount);
    }
    
    setCustomPath(customPathData);
    if (prevCustomPathRef && prevCustomPathRef.current !== undefined) {
      prevCustomPathRef.current = [...sessionData.custom.path];
    }
  }
}; 