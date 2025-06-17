import { useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

/**
 * Vehicle Path Initializer Hook
 * Responsible for handling path initialization and restoration from external path data
 */
export const useVehiclePathInitializer = ({
  vehiclePaths,
  setVehiclePaths,
  vehicleCount,
  locations,
  startId,
  path,
  getRandomColor,
  updateUsedColors,
  selectedVehicleIndex,
  setSelectedVehicleIndex,
  setMapPointSelect,
  activeCallbackIndexRef,
  setPathComplete
}) => {
  // Helper function to find location by ID
  const findLocationById = useCallback((id) => {
    return locations.find(loc => loc.id === id);
  }, [locations]);

  // Initialize paths based on vehicle count
  useEffect(() => {
    // If vehicle count changes, reinitialize vehicle paths
    if (vehiclePaths.length !== vehicleCount) {
      // Create empty vehicle paths
      const newVehiclePaths = Array(vehicleCount).fill(null).map((_, index) => {
        // Reuse existing vehicle colors when possible
        if (index < vehiclePaths.length && vehiclePaths[index]) {
          return {
            ...vehiclePaths[index],
            path: startId ? [findLocationById(startId)] : []
          };
        }
        
        // Get a unique color for new vehicles
        const color = getRandomColor();
        return {
          id: uuidv4(),
          path: startId ? [findLocationById(startId)] : [],
          color: color
        };
      });
      
      setVehiclePaths(newVehiclePaths);
      
      // If previously selected vehicle is outside new vehicle range, reset selection
      if (selectedVehicleIndex !== null && selectedVehicleIndex >= vehicleCount) {
        setSelectedVehicleIndex(null);
        
        // Clear map point selection callback
        if (setMapPointSelect) {
          setMapPointSelect(null);
          activeCallbackIndexRef.current = null;
        }
      }
    }
  }, [vehicleCount, vehiclePaths.length, startId, locations, selectedVehicleIndex, getRandomColor, 
      setMapPointSelect, activeCallbackIndexRef, setSelectedVehicleIndex, setVehiclePaths, findLocationById]);
  
  // Initialize vehicle paths from external path
  useEffect(() => {
    // Only process if there's path data and vehiclePaths is empty or uninitialized
    if (path && typeof path === 'object') {
      // Check if there's vehiclePaths metadata
      if (path.vehiclePaths && Array.isArray(path.vehiclePaths) && path.vehiclePaths.length > 0) {
        // Track colors that will be used
        const pathColors = new Set();
        path.vehiclePaths.forEach(vehicle => {
          if (vehicle.color) {
            pathColors.add(vehicle.color);
          }
        });
        
        // Update used colors state
        updateUsedColors(pathColors);
        
        setVehiclePaths(path.vehiclePaths);
        setPathComplete(true);
        return;
      }
    }
    
    // If there's a normal path array and vehiclePaths is uninitialized, try to assign points to vehicles
    if (Array.isArray(path) && path.length > 0 && 
        (vehiclePaths.length === 0 || vehiclePaths.every(v => v.path.length <= 1))) {
      
      // Helper function to distribute path points to vehicles
      const distributePathPoints = () => {
        // Create vehicle paths if not enough
        let newVehiclePaths = [...vehiclePaths];
        
        const startPoint = findLocationById(startId);
        if (!startPoint) return newVehiclePaths;
        
        const pathPoints = path.map(id => findLocationById(id)).filter(Boolean);
        
        // If there are path points, distribute them
        if (pathPoints.length > 0) {
          // Calculate approximate points per vehicle
          const pointsPerVehicle = Math.ceil(pathPoints.length / vehicleCount);
          
          // Assign points to each vehicle
          for (let i = 0; i < vehicleCount && i < newVehiclePaths.length; i++) {
            const vehiclePoints = [startPoint];
            
            // Calculate point range for this vehicle
            const startIdx = i * pointsPerVehicle;
            const endIdx = Math.min((i + 1) * pointsPerVehicle, pathPoints.length);
            
            // Add assigned points
            for (let j = startIdx; j < endIdx; j++) {
              if (pathPoints[j] && pathPoints[j].id !== startId) {
                vehiclePoints.push(pathPoints[j]);
              }
            }
            
            // If path has points and doesn't end with start point, add start point as end
            if (vehiclePoints.length > 1 && vehiclePoints[vehiclePoints.length - 1].id !== startId) {
              vehiclePoints.push(startPoint);
            }
            
            // Update vehicle path
            newVehiclePaths[i] = {
              ...newVehiclePaths[i],
              path: vehiclePoints
            };
          }
        }
        
        return newVehiclePaths;
      };
      
      // If not enough vehicle paths, create them first
      if (vehiclePaths.length < vehicleCount) {
        // Add missing vehicle paths
        const additionalPaths = Array(vehicleCount - vehiclePaths.length)
          .fill(null)
          .map(() => {
            const color = getRandomColor();
            return {
              id: uuidv4(),
              path: startId ? [findLocationById(startId)] : [],
              color: color
            };
          });
        
        const updatedPaths = [...vehiclePaths, ...additionalPaths];
        setVehiclePaths(updatedPaths);
        
        // Delay point distribution to ensure vehiclePaths is updated
        setTimeout(() => {
          const distributedPaths = distributePathPoints();
          setVehiclePaths(distributedPaths);
          setPathComplete(true);
        }, 0);
      } else {
        // Directly distribute path points
        const distributedPaths = distributePathPoints();
        setVehiclePaths(distributedPaths);
        setPathComplete(true);
      }
    }
  }, [path, vehiclePaths, locations, startId, vehicleCount, getRandomColor, 
      updateUsedColors, setVehiclePaths, setPathComplete, findLocationById]);
  
  // When start point changes, update start point for all vehicle paths
  useEffect(() => {
    if (!startId || locations.length === 0) return;
    
    const startPoint = findLocationById(startId);
    if (!startPoint) return;
    
    // Update start point for all vehicle paths
    setVehiclePaths(prev => prev.map(vehicle => {
      // If path is empty, directly add start point
      if (vehicle.path.length === 0) {
        return { ...vehicle, path: [startPoint] };
      }
      
      // If first point is already start point, no change needed
      if (vehicle.path[0] && vehicle.path[0].id === startId) {
        return vehicle;
      }
      
      // If path contains start point, move it to first position
      const startPointIndex = vehicle.path.findIndex(p => p && p.id === startId);
      if (startPointIndex > 0) {
        return {
          ...vehicle,
          path: [
            startPoint,
            ...vehicle.path.slice(0, startPointIndex),
            ...vehicle.path.slice(startPointIndex + 1)
          ]
        };
      }
      
      // If no start point in path, add it at beginning
      return {
        ...vehicle,
        path: [startPoint, ...vehicle.path]
      };
    }));
  }, [startId, locations, setVehiclePaths, findLocationById]);
  
  return {
    findLocationById
  };
}; 