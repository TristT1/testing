import React, { useState, useEffect, useRef } from 'react';
import LocationList from '../LocationList';
import '../styles/modes/autoMode.css';

// Import sub-components
import ModeHelpTooltip from './ModeHelpTooltip';
import AlgorithmDetails from './AlgorithmDetails';
import SolveResult from './SolveResult';
import SolverActions from './SolverActions';
import ErrorDisplay from './ErrorDisplay';

// Import custom hooks
import { useAlgorithms } from './hooks/useAlgorithms';
import { useSolveMto } from './hooks/useSolveMto';

// Import utilities
import { getAlgorithmOptions } from './utils';

// Import from service module
import { isAutoMode, calculatePathDistance } from '../../Services';

export default function AutoMode({ 
  locations, 
  startId, 
  setLocations, 
  setStartId, 
  setPath, 
  path,
  currentModeRef
}) {
  // Used to record previous locations and startId for change detection
  const prevLocationsRef = useRef(null);
  const prevStartIdRef = useRef(null);
  
  // Help tooltip state
  const [showModeHelp, setShowModeHelp] = useState(false);
  
  // Use custom hooks
  const { 
    algorithms, 
    isLoadingAlgorithms, 
    selectedAlgorithm, 
    handleAlgorithmChange 
  } = useAlgorithms();
  
  const { 
    isSolving, 
    solveError, 
    solveResult, 
    setSolveResult, 
    solvePath 
  } = useSolveMto(setPath);
  
  
  const algorithmInfo = algorithms[selectedAlgorithm] || algorithms['nearest_neighbor'];
  
  const toggleModeHelp = () => setShowModeHelp(!showModeHelp);
  
  useEffect(() => {
    if (prevLocationsRef.current !== null && prevStartIdRef.current !== null) {
      const locationsChanged = 
        prevLocationsRef.current.length !== locations.length ||
        JSON.stringify(prevLocationsRef.current) !== JSON.stringify(locations);
      
      const startIdChanged = prevStartIdRef.current !== startId;
      
      if ((locationsChanged || startIdChanged) && path && path.length > 0) {
        if (currentModeRef && isAutoMode(currentModeRef.current)) {
          setPath([]);
          setSolveResult(null);
        }
      }
    }
    
    // Update reference values for next comparison
    prevLocationsRef.current = [...locations];
    prevStartIdRef.current = startId;
  }, [locations, startId, path, setPath, currentModeRef, setSolveResult]);
  
  // Update solveResult when path or locations change
  useEffect(() => {
    if (path && path.length > 1 && locations && locations.length > 0) {
      const distance = calculatePathDistance(path, locations);
      // Estimate time (assuming average speed of 40km/h)
      const avgSpeed = 40; // km/h
      const time = distance / avgSpeed * 60; // Convert to minutes
      
      // Get vehicle path data (if exists)
      const vehiclePaths = path.vehiclePaths || [];
      
      setSolveResult({
        path: path,
        distance: distance,
        time: time,
        algorithm: selectedAlgorithm,
        vehiclePaths: vehiclePaths,
        vehicleCount: vehiclePaths.length || 0 // Use vehicle count returned from API
      });
    } else {
      setSolveResult(null);
    }
  }, [path, locations, selectedAlgorithm, setSolveResult]);
  
  // Solve path handler
  const handleSolve = () => {
    solvePath(locations, startId, selectedAlgorithm);
  };
  
  return (
    <div className="auto-mode-container">
      <div className="mode-description">
        <div className="mode-title-container">
          <h3>Auto Find Path</h3>
          <button 
            className="mode-help-button"
            onClick={toggleModeHelp}
            title="Help for Auto Path mode"
          >
            ?
          </button>
        </div>
        <p>Use algorithms to automatically find optimal or near-optimal paths.</p>
      </div>
      
      {/* Mode help tooltip */}
      {showModeHelp && <ModeHelpTooltip onClose={() => setShowModeHelp(false)} />}
      
      {/* Display location list, allow editing type and start point, but not deletion */}
      <LocationList 
        locations={locations}
        startId={startId}
        mode="Auto Find Path"
        readOnly={false}
        showActions={true}
        allowDelete={false}
        allowSetStart={true}
        onLocationChange={setLocations}
        onStartIdChange={setStartId}
        showMaxCapacity={false}
      />
      
      {locations.length > 0 ? (
        <div className="auto-path-solver">
          {/* Display solve result - moved to top */}
          <SolveResult 
            solveResult={solveResult} 
            algorithms={algorithms} 
            locations={locations} 
          />
          
          {/* Solve button and algorithm selector */}
          <SolverActions 
            locations={locations}
            startId={startId}
            isSolving={isSolving}
            isLoadingAlgorithms={isLoadingAlgorithms}
            selectedAlgorithm={selectedAlgorithm}
            handleAlgorithmChange={handleAlgorithmChange}
            solvePath={handleSolve}
            getAlgorithmOptions={() => getAlgorithmOptions(algorithms)}
          />
          
          {/* Display error message */}
          <ErrorDisplay solveError={solveError} />
          
          {/* Algorithm details panel - moved to bottom */}

          <AlgorithmDetails 
            algorithmInfo={algorithmInfo} 
            isLoadingAlgorithms={isLoadingAlgorithms} 
          />
        </div>
      ) : null}
    </div>
  );
} 