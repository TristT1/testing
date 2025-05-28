import { useEffect } from 'react';
import { updateAutoPath } from '../AutoPathRenderer';
import { updateUnfinishedPath } from '../UnfinishedPathRenderer';
import { 
  AUTO_PATH_LAYER, 
  CUSTOM_PATH_LAYER,
  UNFINISHED_PATH_LAYER,
  DISTANCE_LABELS_LAYER 
} from '../constants';

/**
 * Custom hook to manage path visibility
 * Updates layers visibility and path data
 */
export const usePathVisibility = ({
  map, 
  mapReady, 
  sourcesReadyRef,
  showAutoPath, 
  showCustomPath,
  showUnfinishedPath,
  showDistanceLabels,
  paths,
  locations,
  vehiclePaths,
  selectedVehicleIndex,
  pathComplete = false
}) => {
  // Update all path visibility based on mode
  useEffect(() => {
    if (!map.current || !mapReady) return;

    // Toggle auto path visibility
    if (map.current.getLayer(AUTO_PATH_LAYER)) {
      map.current.setLayoutProperty(
        AUTO_PATH_LAYER,
        'visibility',
        showAutoPath ? 'visible' : 'none'
      );
    }

    // 自定义路径图层不再使用
    if (map.current.getLayer(CUSTOM_PATH_LAYER)) {
      map.current.setLayoutProperty(
        CUSTOM_PATH_LAYER,
        'visibility',
        'none' // 始终隐藏，因为我们现在统一使用未完成路径渲染器
      );
    }
    
    // 更新未完成路径图层的可见性控制 - 现在同时处理完成和未完成状态
    if (map.current.getLayer(UNFINISHED_PATH_LAYER)) {
      map.current.setLayoutProperty(
        UNFINISHED_PATH_LAYER,
        'visibility',
        (showUnfinishedPath && !pathComplete) || (showCustomPath && pathComplete) ? 'visible' : 'none'
      );
    }

    // Toggle distance labels visibility
    if (map.current.getLayer(DISTANCE_LABELS_LAYER)) {
      map.current.setLayoutProperty(
        DISTANCE_LABELS_LAYER,
        'visibility',
        showDistanceLabels ? 'visible' : 'none'
      );
    }
  }, [map, mapReady, showAutoPath, showCustomPath, showUnfinishedPath, showDistanceLabels, pathComplete]);

  // Update auto path data
  useEffect(() => {
    if (!map.current || !mapReady || !sourcesReadyRef.current) return;
    if (!paths || !paths.auto) return;

    updateAutoPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      autoPath: paths.auto,
      locations,
      shouldShowAutoPath: showAutoPath
    });
  }, [map, mapReady, sourcesReadyRef, showAutoPath, paths.auto, locations]);

  // 移除自定义路径更新效果
  
  // 统一更新路径数据 - 同时处理完成和未完成状态
  useEffect(() => {
    if (!map.current || !mapReady || !sourcesReadyRef.current) return;
    if (!vehiclePaths) return;
    
    // 根据不同的状态决定是否应该显示路径
    const shouldShowPath = pathComplete ? showCustomPath : showUnfinishedPath;
    
    updateUnfinishedPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      vehiclePaths,
      locations,
      selectedVehicleIndex,
      shouldShowUnfinishedPath: shouldShowPath,
      pathComplete: pathComplete // 传递路径完成状态
    });
  }, [map, mapReady, sourcesReadyRef, showUnfinishedPath, showCustomPath, vehiclePaths, locations, selectedVehicleIndex, pathComplete]);
}; 