import React from 'react';
import { haversineDistance, formatDistance } from '../../Map/utils';

const VehiclePathCard = ({ 
  vehicle, 
  index, 
  selectedVehicleIndex, 
  maxCapacity, 
  startId, 
  pathComplete, 
  selectVehiclePath, 
  resetVehiclePath, 
  removePointFromPath,
  locations,
  undoLastPoint
}) => {
  const isSelected = selectedVehicleIndex === index;
  const customerPoints = vehicle.path.filter(p => p && p.id !== startId).length;
  const isCapacityExceeded = maxCapacity > 0 && customerPoints > maxCapacity;
  
  // 计算路径总距离
  const calculatePathDistance = () => {
    if (!vehicle.path || vehicle.path.length < 2) {
      return 0;
    }
    
    let totalDistance = 0;
    
    for (let i = 0; i < vehicle.path.length - 1; i++) {
      const current = vehicle.path[i];
      const next = vehicle.path[i + 1];
      
      if (current && next) {
        totalDistance += haversineDistance(
          current.latitude, 
          current.longitude, 
          next.latitude, 
          next.longitude
        );
      }
    }
    
    return totalDistance;
  };
  
  // 计算路径距离
  const pathDistance = calculatePathDistance();
  
  // 创建简洁的路径表示，例如 1 → 5 → 6 → 7 → 1
  const createPathSequence = () => {
    if (!vehicle.path || vehicle.path.length === 0) return "";
    
    return vehicle.path
      .map(point => point ? point.name : "")
      .filter(Boolean)
      .join(" → ");
  };
  
  const pathSequence = createPathSequence();

  // 检查是否可以撤销最后一个点
  const canUndoLastPoint = () => {
    // 如果路径至少有两个点（起点和至少一个其他点）
    return vehicle.path && vehicle.path.length > 1;
  };
  
  // 处理撤销最后一个点的操作
  const handleUndoLastPoint = (e) => {
    e.stopPropagation(); // 阻止事件冒泡
    if (canUndoLastPoint()) {
      undoLastPoint(index);
    }
  };
  
  return (
    <div 
      className={`vehicle-path-card ${isSelected ? 'selected' : ''} ${isCapacityExceeded ? 'capacity-exceeded' : ''}`}
      onClick={() => selectVehiclePath(index)}
      style={{borderColor: vehicle.color}}
    >
      {/* 车辆标题和距离 */}
      <div className="vehicle-path-header" style={{backgroundColor: vehicle.color}}>
        <span className="vehicle-number">Vehicle {index + 1}</span>
        <span className="path-distance-value">{pathDistance.toFixed(2)} km</span>
        <button 
          className="reset-vehicle-btn"
          onClick={(e) => {
            e.stopPropagation();
            resetVehiclePath(index);
          }}
          title="Reset this vehicle path"
        >
          ↺
        </button>
      </div>
      
      {/* 路径序列 */}
      <div className="vehicle-path-sequence">
        {vehicle.path.length <= 1 ? (
          <span className="empty-path-msg">No path set</span>
        ) : (
          <div className="path-sequence">
            {pathSequence}
          </div>
        )}
      </div>

      {/* 撤销最后一个点的按钮 */}
      {canUndoLastPoint() && (
        <div className="vehicle-path-actions">
          <button 
            className="undo-last-point-btn"
            onClick={handleUndoLastPoint}
            title="Remove the last point from this path"
          >
            <span className="undo-icon">↩</span>
            <span>Undo last point</span>
          </button>
        </div>
      )}
      
      {/* 显示容量状态 */}
      {maxCapacity > 0 && (
        <div className={`vehicle-path-status ${isCapacityExceeded ? 'capacity-warning' : ''}`}>
          <div className="path-count">
            <span className="customer-count">
              {customerPoints} points (excluding start)
              {isCapacityExceeded && (
                <span className="capacity-warning-badge">
                  <span className="warning-icon">⚠</span>
                  <span className="warning-text">Exceeds Max Capacity: {maxCapacity}</span>
                </span>
              )}
            </span>
            <span className="total-count">
              Total: {vehicle.path.length} points
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehiclePathCard; 