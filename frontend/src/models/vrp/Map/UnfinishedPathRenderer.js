import { UNFINISHED_PATH_SOURCE } from './constants';
import { safeSetSourceData } from './utils';

/**
 * Update unfinished path data on the map using GeoJSON format
 * Visualizes paths that are currently being built/edited
 * 
 * 统一的路径渲染器，支持完成和未完成两种状态
 */
export const updateUnfinishedPath = ({
  map,
  mapReady,
  sourcesReady,
  vehiclePaths,
  locations,
  selectedVehicleIndex,
  shouldShowUnfinishedPath,
  pathComplete = false // 添加路径完成状态参数
}) => {
  if (!map || !mapReady || !sourcesReady) return;
  
  // 如果路径不应显示或没有路径，清除路径
  if (!shouldShowUnfinishedPath || !vehiclePaths || vehiclePaths.length === 0) {
    safeSetSourceData(map, mapReady, sourcesReady, UNFINISHED_PATH_SOURCE, {
      type: 'FeatureCollection',
      features: [],
      properties: { pathType: 'unfinished' }
    });
    return;
  }
  
  try {
    // 创建一个包含所有车辆路径的特征数组
    const features = [];
    
    // 处理所有车辆的路径
    vehiclePaths.forEach((vehicle, vehicleIndex) => {
      // 跳过没有路径或路径长度为0的车辆
      if (!vehicle || !vehicle.path || vehicle.path.length < 1) {
        return;
      }
      
      // 提取该车辆路径的坐标
      const vehicleCoordinates = vehicle.path
        .map(point => {
          if (!point) return null;
          
          // If point is an object without id, might be complete location object
          if (typeof point === 'object' && (point.longitude || point.lng)) {
            return [point.longitude || point.lng, point.latitude || point.lat];
          }
          
          // If point is an object with id, look up in locations
          if (typeof point === 'object' && point.id) {
            const loc = locations.find(l => l.id === point.id);
            return loc ? [loc.longitude || loc.lng, loc.latitude || loc.lat] : null;
          }
          
          // If point is a string (ID), look up in locations
          if (typeof point === 'string') {
            const loc = locations.find(l => l.id === point);
            return loc ? [loc.longitude || loc.lng, loc.latitude || loc.lat] : null;
          }
          
          return null;
        })
        .filter(Boolean);
      
      // 只有当路径有至少一个点时才添加
      if (vehicleCoordinates.length >= 1) {
        // 确定这条路径是否是当前选中的路径
        const isSelected = vehicleIndex === selectedVehicleIndex;
        
        // 为该车辆路径创建一个Feature
        features.push({
          type: 'Feature',
          properties: {
            pathType: pathComplete ? 'completed' : 'unfinished',
            vehicle_id: vehicle.id || vehicle.vehicle_id || vehicleIndex + 1,
            color: vehicle.color || '#34A853', // 使用车辆颜色或默认绿色
            isBeingEdited: !pathComplete && isSelected, // 只有未完成且选中的路径才标记为正在编辑
            isSelected: !pathComplete && isSelected, // 只有未完成状态才需要突出显示选中的路径
            isCompleted: pathComplete, // 标记路径是否已完成
            lineWidth: (!pathComplete && isSelected) ? 4 : 2 // 未完成且选中的路径线条更粗
          },
          geometry: {
            type: 'LineString',
            coordinates: vehicleCoordinates
          }
        });
      }
    });
    
    // 更新GeoJSON数据
    safeSetSourceData(map, mapReady, sourcesReady, UNFINISHED_PATH_SOURCE, {
      type: 'FeatureCollection',
      features: features,
      properties: {
        pathType: pathComplete ? 'completed' : 'unfinished',
        is_building: !pathComplete,
        is_completed: pathComplete,
        vehicle_count: features.length,
        selected_vehicle_index: selectedVehicleIndex
      }
    });
    
    console.log(`[DEBUG-PATH-RENDERER] Updated ${pathComplete ? 'completed' : 'unfinished'} paths for all vehicles, count:`, features.length);
    return;
  } catch (error) {
    console.error('Error updating path:', error);
    
    // 错误时清除路径
    safeSetSourceData(map, mapReady, sourcesReady, UNFINISHED_PATH_SOURCE, {
      type: 'FeatureCollection',
      features: [],
      properties: { pathType: 'unfinished' }
    });
  }
}; 