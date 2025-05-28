import React, { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import LocationList from '../../LocationList';
import '../../styles/modes/autoMode.css';

// Import components
import ModeHelpTooltip from './components/ModeHelpTooltip';
import StepVisualizer from './components/StepVisualizer';
import AlgorithmDetails, { DEFAULT_ALGORITHMS } from './components/AlgorithmDetails';
import SolveResult from './components/SolveResult';

// Import utils
import { calculatePathDistance } from './utils/pathCalculations';

// Import from service modules
import { 
  solveTsp, 
  getTspAlgorithms,
  isAutoMode 
} from '../../../Services';

// Import context
import { useTsp } from '../../../context/TspContext';

/**
 * Auto Mode component for TSP
 * 
 * @returns {JSX.Element}
 */
export default function AutoMode() {

  const { 
    locations, 
    startId, 
    setLocations, 
    setStartId, 
    setPath, 
    autoPath: path,
    currentModeRef,
    handleUpdateVisiblePath: onUpdateVisiblePath
  } = useTsp();
  
  // Component state
  const [isSolving, setIsSolving] = useState(false);
  const [solveError, setSolveError] = useState('');
  const [solveResult, setSolveResult] = useState(null);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('nearest_neighbor');
  const [algorithms, setAlgorithms] = useState(DEFAULT_ALGORITHMS);
  const [isLoadingAlgorithms, setIsLoadingAlgorithms] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [showPathDetails, setShowPathDetails] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [currentVisiblePath, setCurrentVisiblePath] = useState([]);
  
  // References for tracking changes
  const prevLocationsRef = useRef(null);
  const prevStartIdRef = useRef(null);
  
  // Log props for debugging
  useEffect(() => {
    console.log("[AUTO-MODE-DEBUG] Component props:", {
      hasLocations: locations && locations.length > 0,
      locationsCount: locations ? locations.length : 0,
      hasStartId: Boolean(startId),
      hasPath: path && path.length > 0,
      pathLength: path ? path.length : 0,
      hasOnUpdateVisiblePath: typeof onUpdateVisiblePath === 'function'
    });
  }, [locations, startId, path, onUpdateVisiblePath]);
  
  // Toggle help tooltip
  const toggleHelp = (e) => {
    e.preventDefault();
    setShowHelp(!showHelp);
  };
  
  // Toggle path details section
  const togglePathDetails = (e) => {
    if (e) e.preventDefault();
    
    // Toggle detail visibility state
    const newShowPathDetails = !showPathDetails;
    
    console.log("[PATH-DEBUG] Toggle path details:", { 
      newShowPathDetails, 
      hasResult: !!solveResult,
      pathLength: solveResult?.path?.length || 0
    });
    
    // First update the UI state
    setShowPathDetails(newShowPathDetails);
    
    // Reset to first step when showing details
    if (newShowPathDetails) {
      setCurrentStepIndex(0);
      
      // When enabling path details, get the initial step path
      if (solveResult && solveResult.path) {
        // Get the first step's partial path (first point only)
        const partialPath = solveResult.path.slice(0, 1);
        setCurrentVisiblePath(partialPath);
        
        // Only update if paths are different
        if (partialPath.length > 0 && onUpdateVisiblePath && typeof onUpdateVisiblePath === 'function') {
          console.log("[PATH-DEBUG] Setting partial path for first step:", partialPath);
          onUpdateVisiblePath(partialPath);
        }
      }
    } else {
      // When disabling path details, restore full path
      if (solveResult && solveResult.path) {
        setCurrentVisiblePath(solveResult.path);
        
        // Notify parent component to restore full path visualization
        if (onUpdateVisiblePath && typeof onUpdateVisiblePath === 'function') {
          console.log("[PATH-DEBUG] Restoring full path, setting to null");
          // Pass null to indicate use original path
          onUpdateVisiblePath(null);
        }
      }
    }
  };
  
  // Handle step change with debounce
  const handleStepChange = useCallback((stepIndex) => {
    console.log("[PATH-DEBUG] Step changed to:", stepIndex);
    
    // Update current step index immediately for UI
    setCurrentStepIndex(stepIndex);
  }, []);
  
  // Get currently selected algorithm information
  const algorithmInfo = algorithms[selectedAlgorithm] || algorithms['nearest_neighbor'];
  
  // Get algorithm information
  useEffect(() => {
    const fetchAlgorithms = async () => {
      setIsLoadingAlgorithms(true);
      try {
        const algorithmsData = await getTspAlgorithms();
        if (algorithmsData && algorithmsData.algorithms_info) {
          setAlgorithms(algorithmsData.algorithms_info);
          
          // If currently selected algorithm doesn't exist in newly fetched list, reset to default
          if (selectedAlgorithm && !algorithmsData.algorithms_info[selectedAlgorithm]) {
            setSelectedAlgorithm(algorithmsData.available_algorithms[0] || 'nearest_neighbor');
          }
        }
      } catch (error) {
        console.error('Failed to fetch algorithm information:', error);
        // Keep default algorithm
      } finally {
        setIsLoadingAlgorithms(false);
      }
    };
    
    fetchAlgorithms();
  }, [selectedAlgorithm]);
  
  // Monitor changes in locations and startId, reset path if changed and path exists
  useEffect(() => {
    // Ensure we have previous values for comparison
    if (prevLocationsRef.current !== null && prevStartIdRef.current !== null) {
      // Check if locations changed (length or content)
      const locationsChanged = 
        prevLocationsRef.current.length !== locations.length ||
        JSON.stringify(prevLocationsRef.current) !== JSON.stringify(locations);
      
      // Check if startId changed
      const startIdChanged = prevStartIdRef.current !== startId;
      
      // If changed and current path exists, reset path
      if ((locationsChanged || startIdChanged) && path && path.length > 0) {
        console.log('Path points or start point changed, resetting auto path');
        // Ensure we only clear path in auto mode
        if (currentModeRef && isAutoMode(currentModeRef.current)) {
          setPath([]);
          setSolveResult(null);
          setShowPathDetails(false);
          setCurrentVisiblePath([]);
        }
      }
    }
    
    // Update reference values for next comparison
    prevLocationsRef.current = [...locations];
    prevStartIdRef.current = startId;
  }, [locations, startId, path, setPath, currentModeRef]);
  
  // Update solveResult when path or locations change
  useEffect(() => {
    if (path && path.length > 1 && locations && locations.length > 0) {
      console.log("[PATH-DEBUG] Path or locations changed:", {
        pathLength: path.length,
        locationsLength: locations.length,
        showingDetails: showPathDetails
      });
      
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
      setShowPathDetails(false);
      setCurrentVisiblePath([]);
    }
  }, [path, locations, selectedAlgorithm, showPathDetails]);
  
  // Handle algorithm selection change
  const handleAlgorithmChange = (e) => {
    const newAlgorithm = e.target.value;
    setSelectedAlgorithm(newAlgorithm);
    
    // If result exists, recalculate with new algorithm
    if (solveResult && path && path.length > 0) {
      setSolveResult({
        ...solveResult,
        algorithm: newAlgorithm
      });
    }
  };
  
  // Auto solve path
  const solvePath = async () => {
    if (locations.length < 2 || !startId) return;
    
    // Reset error and result
    setSolveError('');
    setIsSolving(true);
    setShowPathDetails(false);
    setCurrentVisiblePath([]);
    
    try {
      // Generate unique group ID
      const groupId = `tsp_${uuidv4()}`;
      
      // Call TSP solving API with selected algorithm
      const result = await solveTsp(groupId, locations, startId, selectedAlgorithm);
      
      // Update path
      setPath(result.path);
      setCurrentVisiblePath(result.path);
      
      console.log('TSP solving successful:', result);
    } catch (error) {
      console.error('TSP solving failed:', error);
      setSolveError(error.message || 'Error solving TSP');
    } finally {
      setIsSolving(false);
    }
  };
  
  // Get algorithm options list
  const getAlgorithmOptions = () => {
    return Object.entries(algorithms).map(([value, info]) => (
      <option key={value} value={value}>
        {info.name}
      </option>
    ));
  };
  
  // Add a cleanup effect to reset visualization when unmounting
  useEffect(() => {
    return () => {
      // Reset visualization when component unmounts
      if (onUpdateVisiblePath) {
        onUpdateVisiblePath(null);
      }
    };
  }, [onUpdateVisiblePath]);
  
  return (
    <div className="auto-mode-container">
      <div className="mode-description">
        <div className="mode-title-container">
          <h3>Auto Find Path</h3>
          <button 
            className="mode-help-button"
            onClick={toggleHelp}
            title="Help for Auto Path mode"
          >
            ?
          </button>
        </div>
        <p>Use algorithms to automatically find optimal or near-optimal paths.</p>
      </div>
      
      {/* Help tooltip */}
      {showHelp && <ModeHelpTooltip onClose={() => setShowHelp(false)} />}
      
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
      />
      
      {locations.length > 0 ? (
        <div className="auto-path-solver">
          {/* Display solving result */}
          <SolveResult
            solveResult={solveResult}
            locations={locations}
            algorithms={algorithms}
            showPathDetails={showPathDetails}
            togglePathDetails={togglePathDetails}
          />
          
          {/* Path details section - step by step visualization */}
          {showPathDetails && solveResult && (
            <div className="path-details-section">
              <h5>Path Details</h5>
              <StepVisualizer 
                steps={solveResult}
                currentStepIndex={currentStepIndex}
                onStepChange={handleStepChange}
                locations={locations}
                onPathVisualizationChange={onUpdateVisiblePath}
              />
            </div>
          )}
          
          {/* Solve button and algorithm selector */}
          <div className="solver-actions">
            <button 
              className="solve-button"
              onClick={solvePath}
              disabled={locations.length < 2 || !startId || isSolving || isLoadingAlgorithms}
            >
              {isSolving ? 'Solving...' : 'Auto Solve'}
            </button>
            
            {/* Algorithm selector */}
            <div className="algorithm-selector">
              <label htmlFor="algorithm-select">Select Algorithm:</label>
              <select
                id="algorithm-select"
                className="algorithm-select"
                value={selectedAlgorithm}
                onChange={handleAlgorithmChange}
                disabled={isSolving || isLoadingAlgorithms}
              >
                {isLoadingAlgorithms ? (
                  <option value="loading">Loading...</option>
                ) : (
                  getAlgorithmOptions()
                )}
              </select>
            </div>
            
            {/* Start point hint */}
            {locations.length >= 2 && !startId && (
              <p className="start-point-hint">Please set a start point before solving</p>
            )}
          </div>
          
          {/* Display error message */}
          {solveError && (
            <div className="solve-error">
              <p>{solveError}</p>
            </div>
          )}
          
          {/* Algorithm details panel */}
          <h4>Algorithm Information</h4>
          <AlgorithmDetails 
            algorithmInfo={algorithmInfo}
            isLoading={isLoadingAlgorithms}
          />
        </div>
      ) : null}
    </div>
  );
} 