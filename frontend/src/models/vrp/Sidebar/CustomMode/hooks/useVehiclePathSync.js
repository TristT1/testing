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
    
    // 添加安全检查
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
      
      // 检查是否正在更新或者路径没有变化
      if (isUpdatingRef.current) {
        console.log('[DEBUG-SYNC] Already updating, skipping');
        return;
      }
      
      // 检查路径是否相同
      const pathsEqual = Array.isArray(pathRef.current) && 
                        pathRef.current.length === allPathIds.length && 
                        pathRef.current.every((id, i) => id === allPathIds[i]);
      
      if (pathsEqual && allPathIds.length > 0) {
        console.log('[DEBUG-SYNC] Paths are identical, skipping update');
        return;
      }
      
      // Ensure we only update path in custom path mode
      if (currentModeRef && currentModeRef.current && isCustomMode(currentModeRef.current)) {
        console.log('[DEBUG-SYNC] In custom mode, updating path');
        isUpdatingRef.current = true;
        
        // 创建路径和车辆路径的深拷贝，避免引用问题
        let newPathsCopy;
        try {
          newPathsCopy = JSON.parse(JSON.stringify(newPaths));
        } catch (err) {
          console.error('[DEBUG-SYNC] Error deep copying paths:', err);
          // 退回到浅拷贝
          newPathsCopy = [...newPaths];
        }
        
        const onlyStartPoints = newPathsCopy.every(vehicle => !vehicle.path || vehicle.path.length <= 1);
        
        // 更新路径引用
        pathRef.current = allPathIds;
        
        if (onlyStartPoints) {
          console.log('[DEBUG-SYNC] All paths have only start points, clearing path');
          // 清空路径，但传递车辆路径信息以保持UI同步
          setPath([], { vehiclePaths: newPathsCopy });
          
          // 确保清除会话存储中的路径数据，避免状态不一致
          clearSessionPaths()
            .then(() => console.log('[DEBUG-SYNC] Session paths cleared successfully'))
            .catch(err => console.error('[DEBUG-SYNC] Failed to clear session paths:', err));
        } else if (allPathIds.length > 1) {
          // 正常更新路径：有多个点时
          console.log('[DEBUG-SYNC] Updating normal path with', allPathIds.length, 'points');
          
          // 创建新的路径ID数组，避免引用原始数组
          const pathIdsCopy = [...allPathIds];
          
          // 延迟更新以避免快速连续更新
          setTimeout(() => {
            setPath(pathIdsCopy, { vehiclePaths: newPathsCopy });
          }, 50);
        } else {
          console.log('[DEBUG-SYNC] Path too short, not updating');
        }
        
        // 设置超时以允许其他更新，延长超时时间避免快速连续更新
        setTimeout(() => {
          isUpdatingRef.current = false;
          console.log('[DEBUG-SYNC] Reset updating flag');
        }, 500);
      } else {
        console.log('[DEBUG-SYNC] Not in custom mode, skipping update');
      }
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