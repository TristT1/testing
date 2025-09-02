import { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { solveTp } from '../../../../Services/PathServices/ApiService';
import { isAutoMode } from '../../../../Services';
import { calculatePathDistance } from '../utils/pathCalculations';

export const usePathSolver = ({ 
  locations, 
  selectedAlgorithm,
  setPath,
  currentModeRef,
  showPathDetails,
  path
}) => {
  const [isSolving, setIsSolving] = useState(false);
  const [solveError, setSolveError] = useState('');
  const [solveResult, setSolveResult] = useState(null);
  const [currentVisiblePath, setCurrentVisiblePath] = useState([]);

  // References for tracking changes
  const prevLocationsRef = useRef(null);

  // Monitor changes in locations, reset path if changed and path exists
  useEffect(() => {
    // Ensure we have previous values for comparison
    if (prevLocationsRef.current !== null) {
      // Check if locations changed (length or content)
      const locationsChanged = 
        prevLocationsRef.current.length !== locations.length ||
        JSON.stringify(prevLocationsRef.current) !== JSON.stringify(locations);
      
      // If changed and current path exists, reset path
      if (locationsChanged && path && path.length > 0) {
        // Ensure we only clear path in auto mode
        if (currentModeRef && isAutoMode(currentModeRef.current)) {
          setPath([]);
          setSolveResult(null);
          setCurrentVisiblePath([]);
        }
      }
    }
    
    // Update reference values for next comparison
    prevLocationsRef.current = [...locations];
  }, [locations, path, setPath, currentModeRef]);

  // Update solveResult when path or locations change
  useEffect(() => {
    if (path && path.length > 1 && locations && locations.length > 0) {

      // Only update if not showing path details or if we have no visible path yet
      if (!showPathDetails) {
        const distance = calculatePathDistance(path, locations);
        // Estimate time (assuming average speed of 40km/h)
        const avgSpeed = 40; // km/h
        const time = distance / avgSpeed * 60; // Convert to minutes
        
        setSolveResult({
          path: path,
          distance: distance,
          time: time,
          algorithm: selectedAlgorithm
        });
        
        // Also update current visible path to match full path
        setCurrentVisiblePath(path);
      }
    } else {
      setSolveResult(null);
      setCurrentVisiblePath([]);
    }
  }, [path, locations, selectedAlgorithm, showPathDetails]);

  // Auto solve path
  const solvePath = async () => {
    if (locations.length < 2) return;
    
    // Reset error and result
    setSolveError('');
    setIsSolving(true);
    setCurrentVisiblePath([]);
    
    try {
      // Generate unique group ID
      const groupId = `tp_${uuidv4()}`;
      
      // Call TP solving API with selected method
      const result = await solveTp(groupId, locations, selectedAlgorithm);
      
      // Update path
      setPath(result.path);
      setCurrentVisiblePath(result.path);

    } catch (error) {
      console.error('TP solving failed:', error);
      setSolveError(error.message || 'Error solving TP');
    } finally {
      setIsSolving(false);
    }
  };

  return {
    isSolving,
    solveError,
    solveResult,
    currentVisiblePath,
    setCurrentVisiblePath,
    setSolveResult,
    solvePath
  };
}; 