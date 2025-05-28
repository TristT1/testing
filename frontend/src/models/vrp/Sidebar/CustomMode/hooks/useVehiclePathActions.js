import { useCallback } from 'react';
import { isPointInAnyPath, addStartPointToPathEnd } from '../utils';
import { createPathGeoJson } from '../../../Services/DataServices/DataIOService';
import { clearSessionPaths } from '../../../Services/UtilityServices';

/**
 * Vehicle Path Actions Hook
 * Provides various methods for operating on vehicle paths: select path, add points, delete points, reset paths, etc.
 */
export const useVehiclePathActions = ({
  vehiclePaths,
  setVehiclePaths,
  selectedVehicleIndex,
  setSelectedVehicleIndex,
  startId,
  locations,
  setMapPointSelect,
  activeCallbackIndexRef,
  isHandlingMapPointRef,
  lastSelectedPointRef,
  updatePathThrottled,
  setPath,
  setPathComplete,
  findLocationById
}) => {
  // Handle map point selection function, separated from state update
  const handleMapPointSelection = useCallback((point, vehicleIndex) => {
    if (vehicleIndex === null || vehicleIndex >= vehiclePaths.length) {
      return;
    }
    
    // Check if point already exists in other vehicle paths (excluding start point)
    if (point.id !== startId && isPointInAnyPath(point.id, vehiclePaths, startId)) {
      alert(`${point.name} has already been added to the path of other vehicles. Each point can only be added to one path.`);
      return;
    }
    
    // Use functional update to ensure based on latest state
    setVehiclePaths(currentPaths => {
      // Create new path array, retain existing path points
      const newPaths = [...currentPaths];
      const currentVehicle = {...newPaths[vehicleIndex]};
      const currentPath = [...currentVehicle.path];
      
      // Check if point already exists in path of this vehicle
      const pointIndex = currentPath.findIndex(p => p && p.id === point.id);
      
      if (pointIndex >= 0) {
        // If point exists in path, truncate to that point
        currentVehicle.path = currentPath.slice(0, pointIndex + 1);
      } else {
        // Otherwise, add to path end, retain existing points
        currentVehicle.path = [...currentPath, point];
      }
      
      newPaths[vehicleIndex] = currentVehicle;
      
      // Create GeoJSON for unfinished path visualization
      const geoJson = createPathGeoJson(
        newPaths.map(v => v.path.map(p => p.id)).flat(),
        locations,
        newPaths
      );
      
      // Path update immediately triggered within functional update
      setTimeout(() => {
        if (currentVehicle.path.length >= 2) {
          const pathIds = currentVehicle.path.map(p => p ? p.id : null).filter(Boolean);
          
          // Only update if path has different points
          if (new Set(pathIds).size > 1) {
            updatePathThrottled(newPaths);
          }
        }
      }, 0);
      
      return newPaths;
    });
  }, [vehiclePaths, startId, updatePathThrottled, setVehiclePaths, locations]);

  // Select vehicle path and handle map point selection callbacks
  const selectVehiclePath = useCallback((index) => {
    console.log(`[DEBUG-CUSTOM] useVehiclePathActions.js: Selecting vehicle path ${index}, current selected: ${selectedVehicleIndex}`);
    
    // First clear any existing callbacks to prevent multiple callbacks
    if (setMapPointSelect) {
      console.log(`[DEBUG-CUSTOM] Clearing previous map point selection callback`);
      setMapPointSelect(null);
      activeCallbackIndexRef.current = null;
    }
    
    // If clicking on the currently selected path, just deselect
    if (selectedVehicleIndex === index) {
      console.log(`[DEBUG-CUSTOM] Deselecting vehicle path ${index}`);
      setSelectedVehicleIndex(null);
    } else {
      console.log(`[DEBUG-CUSTOM] Selecting new vehicle path: ${index}`);
      setSelectedVehicleIndex(index);
      
      // Set map point selection callback to add points to the selected vehicle path
      if (setMapPointSelect) {
        console.log(`[DEBUG-CUSTOM] Setting map point selection callback for vehicle ${index}`);
        
        // Create a stable callback function with additional check for active vehicle
        const callbackFn = (point) => {
          console.log(`[DEBUG-CUSTOM] Map point selection callback triggered with:`, point);
          
          // Only process if this is still the active callback for the selected vehicle
          if (activeCallbackIndexRef.current !== index) {
            console.log(`[DEBUG-CUSTOM] Ignoring callback, not for active vehicle ${index}, active=${activeCallbackIndexRef.current}`);
            return;
          }
          
          // Check if we're currently handling a map point to prevent double-processing
          if (isHandlingMapPointRef.current) {
            console.log(`[DEBUG-CUSTOM] Already handling a map point, skipping`);
            return;
          }
          
          // Record map point selection status
          isHandlingMapPointRef.current = true;
          lastSelectedPointRef.current = {...point};
          
          // Use functional update to ensure latest state is obtained
          handleMapPointSelection(point, index);
          
          // Set a delay to reset the handling state
          setTimeout(() => {
            isHandlingMapPointRef.current = false;
          }, 500);
        };
        
        // Update active callback index reference BEFORE setting the callback
        activeCallbackIndexRef.current = index;
        
        // Save callback function reference
        setMapPointSelect(callbackFn);
        console.log(`[DEBUG-CUSTOM] Map point selection callback set successfully for vehicle ${index}`);
      } else {
        console.warn(`[DEBUG-CUSTOM] setMapPointSelect is not available!`);
      }
    }
  }, [selectedVehicleIndex, setSelectedVehicleIndex, setMapPointSelect, activeCallbackIndexRef, 
      isHandlingMapPointRef, lastSelectedPointRef, handleMapPointSelection]);
  
  // Reset specific vehicle path
  const resetVehiclePath = useCallback((vehicleIndex) => {
    if (vehicleIndex === null || vehicleIndex >= vehiclePaths.length) {
      return;
    }
    
    // Use functional update
    setVehiclePaths(currentPaths => {
      const newPaths = [...currentPaths];
      // Only retain start point and original color
      newPaths[vehicleIndex] = {
        ...newPaths[vehicleIndex],
        path: startId ? [findLocationById(startId)] : []
        // Keep existing color
      };
      
      // Path update immediately triggered within functional update
      setTimeout(() => {
        updatePathThrottled(newPaths);
      }, 0);
      
      return newPaths;
    });
    
    // 确保清除会话存储中的路径数据
    console.log('[DEBUG-CUSTOM] Clearing session paths after resetting vehicle path');
    clearSessionPaths()
      .then(() => console.log('[DEBUG-CUSTOM] Session paths cleared successfully after resetting vehicle path'))
      .catch(err => console.error('[DEBUG-CUSTOM] Failed to clear session paths after resetting vehicle path:', err));
    
    setPathComplete(false);
  }, [vehiclePaths.length, startId, findLocationById, updatePathThrottled, setVehiclePaths, setPathComplete]);
  
  // Reset all vehicle paths
  const resetAllPaths = useCallback(() => {
    console.log('[DEBUG-CUSTOM] Reset all paths called');
    
    // 创建带有起始点的重置路径
    const resetPaths = vehiclePaths.map(vehicle => ({
      ...vehicle,
      path: startId ? [findLocationById(startId)] : []
      // Keep existing colors
    }));
    
    // 立即清除地图上的路径线条
    console.log('[DEBUG-CUSTOM] Clearing map path lines');
    setPath([], { vehiclePaths: resetPaths });
    
    // 立即清除会话存储的路径数据
    console.log('[DEBUG-CUSTOM] Clearing session paths');
    clearSessionPaths()
      .then(() => console.log('[DEBUG-CUSTOM] Session paths cleared successfully'))
      .catch(err => console.error('[DEBUG-CUSTOM] Failed to clear session paths:', err));
    
    // 立即更新UI中的路径状态
    console.log('[DEBUG-CUSTOM] Updating vehicle paths state');
    setVehiclePaths(resetPaths);
    
    // 延迟调用路径更新以确保状态已更新
    setTimeout(() => {
      console.log('[DEBUG-CUSTOM] Triggering throttled path update');
      updatePathThrottled(resetPaths);
    }, 50);
    
    // 重置路径完成状态
    setPathComplete(false);
  }, [vehiclePaths, startId, findLocationById, setPath, updatePathThrottled, setVehiclePaths, setPathComplete]);
  
  // Remove point from path
  const removePointFromPath = useCallback((vehicleIndex, pointIndex) => {
    if (vehicleIndex === null || vehicleIndex >= vehiclePaths.length) {
      return;
    }
    
    // Check if point is start point before removing
    const isStartPoint = pointIndex === 0 && 
                         vehiclePaths[vehicleIndex].path[0] && 
                         vehiclePaths[vehicleIndex].path[0].id === startId;
                         
    if (isStartPoint) {
      return;
    }
    
    // Use functional update
    setVehiclePaths(currentPaths => {
      const newPaths = [...currentPaths];
      const currentVehicle = {...newPaths[vehicleIndex]};
      const currentPath = [...currentVehicle.path];
      
      // Check once to ensure pointIndex is within valid range
      if (pointIndex < 0 || pointIndex >= currentPath.length) {
        return currentPaths; // Return original path, no changes
      }
      
      // Remove specified point
      currentVehicle.path = [
        ...currentPath.slice(0, pointIndex),
        ...currentPath.slice(pointIndex + 1)
      ];
      
      newPaths[vehicleIndex] = currentVehicle;
      
      // Path update immediately triggered within functional update
      setTimeout(() => {
        updatePathThrottled(newPaths);
      }, 0);
      
      return newPaths;
    });
    
    // 确保清除会话存储中的路径数据
    console.log('[DEBUG-CUSTOM] Clearing session paths after removing point');
    clearSessionPaths()
      .then(() => console.log('[DEBUG-CUSTOM] Session paths cleared successfully after removing point'))
      .catch(err => console.error('[DEBUG-CUSTOM] Failed to clear session paths after removing point:', err));
    
    setPathComplete(false);
  }, [vehiclePaths, startId, updatePathThrottled, setVehiclePaths, setPathComplete]);
  
  // 撤销最后一个路径点的函数
  const undoLastPoint = useCallback((vehicleIndex) => {
    if (vehicleIndex === null || vehicleIndex >= vehiclePaths.length) {
      return;
    }
    
    const currentVehicle = vehiclePaths[vehicleIndex];
    
    // 如果路径不存在或只有一个点（起始点）或为空，则不能撤销
    if (!currentVehicle.path || currentVehicle.path.length <= 1) {
      return;
    }
    
    // 使用函数式更新以确保基于最新状态
    setVehiclePaths(currentPaths => {
      const newPaths = [...currentPaths];
      const updatedVehicle = {...newPaths[vehicleIndex]};
      
      // 移除最后一个点
      updatedVehicle.path = updatedVehicle.path.slice(0, -1);
      
      newPaths[vehicleIndex] = updatedVehicle;
      
      // 在函数式更新内立即触发路径更新
      setTimeout(() => {
        updatePathThrottled(newPaths);
      }, 0);
      
      return newPaths;
    });
    
    // 确保清除会话存储中的路径数据
    console.log('[DEBUG-CUSTOM] Clearing session paths after undoing last point');
    clearSessionPaths()
      .then(() => console.log('[DEBUG-CUSTOM] Session paths cleared successfully after undoing last point'))
      .catch(err => console.error('[DEBUG-CUSTOM] Failed to clear session paths after undoing last point:', err));
    
    // 设置路径为未完成状态
    setPathComplete(false);
    
    console.log(`[DEBUG-CUSTOM] Undid last point for vehicle ${vehicleIndex}`);
  }, [vehiclePaths, updatePathThrottled, setVehiclePaths, setPathComplete]);
  
  // Add point to vehicle path function (for clicking button to add point)
  const addPointToSelectedVehicle = useCallback((point) => {
    if (selectedVehicleIndex === null || selectedVehicleIndex >= vehiclePaths.length) {
      return;
    }
    
    // Check if point already exists in other vehicle paths (excluding start point)
    if (point.id !== startId && isPointInAnyPath(point.id, vehiclePaths, startId)) {
      alert(`${point.name} has already been added to the path of other vehicles. Each point can only be added to one path.`);
      return;
    }
    
    // Use functional update to ensure based on latest state
    setVehiclePaths(currentPaths => {
      // Create new path array
      const newPaths = [...currentPaths];
      const currentVehicle = {...newPaths[selectedVehicleIndex]};
      
      // Add point to end of path
      currentVehicle.path = [...currentVehicle.path, point];
      newPaths[selectedVehicleIndex] = currentVehicle;
      
      // Path update immediately triggered within functional update
      setTimeout(() => {
        if (currentVehicle.path.length >= 2) {
          updatePathThrottled(newPaths);
        }
      }, 0);
      
      return newPaths;
    });
    
    // 确保清除会话存储中的路径数据
    console.log('[DEBUG-CUSTOM] Clearing session paths after adding point');
    clearSessionPaths()
      .then(() => console.log('[DEBUG-CUSTOM] Session paths cleared successfully after adding point'))
      .catch(err => console.error('[DEBUG-CUSTOM] Failed to clear session paths after adding point:', err));
    
    setPathComplete(false);
  }, [selectedVehicleIndex, vehiclePaths, startId, updatePathThrottled, setVehiclePaths, setPathComplete]);
  
  // Confirm all paths
  const confirmAllPaths = useCallback(() => {
    try {
      // 增加防重复点击保护
      console.log('[DEBUG-CUSTOM] confirmAllPaths called');
      const confirmingRef = { current: true };
      
      // Check if each path has at least start point
      const allPathsValid = vehiclePaths.every(vehicle => 
        vehicle.path.length > 0 && vehicle.path[0] && vehicle.path[0].id === startId
      );
      
      if (!allPathsValid) {
        alert("Please ensure all vehicle paths have at least a start point");
        return;
      }

      // Check if all location points are already assigned to paths
      const allPathPoints = new Set(
        vehiclePaths.flatMap(vehicle => 
          vehicle.path.map(point => point ? point.id : null).filter(Boolean)
        )
      );
      
      // Check if all location points are already included in paths
      const allLocationsIncluded = locations.every(loc => allPathPoints.has(loc.id));
      
      if (!allLocationsIncluded) {
        alert("Please ensure all location points are already added to paths");
        return;
      }
      
      // 添加起点到每个路径的终点（如果尚未添加）
      console.log('[DEBUG-CUSTOM] Adding start point to path end for all paths');
      const updatedVehiclePaths = addStartPointToPathEnd(vehiclePaths, startId, locations);
      
      // Get all path point ID array from updated paths
      const allPathIds = updatedVehiclePaths.flatMap(vehicle => {
        const pathIds = vehicle.path.map(point => point ? point.id : null).filter(Boolean);
        
        // Skip paths with only start point, avoid generating zero distance paths
        if (pathIds.length <= 1) {
          return [];
        }
        
        return pathIds;
      });
      
      // 将数据分离为独立对象，避免引用冲突
      console.log('[DEBUG-CUSTOM] Creating path metadata');
      const vehiclePathsCopy = JSON.parse(JSON.stringify(updatedVehiclePaths));
      const vehicleCount = vehiclePathsCopy.length;
      
      // 首先清除会话数据，然后再进行状态更新
      clearSessionPaths()
        .then(() => {
          if (!confirmingRef.current) return;
          console.log('[DEBUG-CUSTOM] Session cleared, now updating UI');
          
          // 更新视图状态
          setPathComplete(true);
          setVehiclePaths(updatedVehiclePaths);
          
          // 使用setTimeout确保状态更新在不同的更新周期内执行
          window.setTimeout(() => {
            if (!confirmingRef.current) return;
            console.log('[DEBUG-CUSTOM] Delayed path update');
            
            try {
              // 使用简化版的路径数据和元数据，避免循环引用
              const simplifiedPathIds = [...allPathIds];
              
              // 设置路径
              setPath(simplifiedPathIds, { 
                vehiclePaths: vehiclePathsCopy,
                customVehicleCount: vehicleCount
              });
              
              console.log('[DEBUG-CUSTOM] Path confirmed with vehicle count:', vehicleCount);
            } catch (innerErr) {
              console.error('[DEBUG-CUSTOM] Error in delayed path update:', innerErr);
              alert("An error occurred while confirming paths. Please try resetting paths.");
            }
          }, 300);
        })
        .catch(err => {
          console.error('[DEBUG-CUSTOM] Failed to clear session:', err);
          alert("Failed to save paths. Please try again.");
        })
        .finally(() => {
          // 设置一个较长的延迟取消确认状态
          window.setTimeout(() => {
            confirmingRef.current = false;
          }, 1000);
        });
    } catch (err) {
      console.error('[DEBUG-CUSTOM] Error in confirmAllPaths:', err);
      alert("An unexpected error occurred. Please try resetting paths.");
    }
  }, [vehiclePaths, startId, locations, setPath, setVehiclePaths, setPathComplete]);
  
  return {
    selectVehiclePath,
    handleMapPointSelection,
    resetVehiclePath,
    resetAllPaths,
    removePointFromPath,
    addPointToSelectedVehicle,
    confirmAllPaths,
    undoLastPoint
  };
}; 