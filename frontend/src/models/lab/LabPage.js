/**
 * @fileoverview LogiSim Laboratory Environment Main Component
 * 
 * A comprehensive laboratory environment for experimenting with graph algorithms 
 * and network optimization. This component serves as the main container for the
 * LogiSim laboratory interface, integrating various features and functionalities.
 * 
 * Key Features:
 * - Interactive graph visualization and manipulation
 * - Multiple shortest path algorithm implementations
 * - Step-by-step algorithm visualization
 * - Network graph creation and editing capabilities
 * - Real-time path cost calculation and comparison
 * - Error handling and network status monitoring
 * 
 * @module LabPage
 * @requires react
 * @requires axios
 * @requires ./components/GraphVisualizer
 * @requires ./components/Sidebar
 * @requires ./hooks/useLabState
 * @requires ./utils/operations
 */

import React, { useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import GraphVisualizer from "./components/GraphVisualizer/index";
import Sidebar from "./components/Sidebar/index";
import { nodes as initialNodes, edges as initialEdges } from "./data/graphData";
import "./styles/index.css";
import { useLabState } from "./hooks/useLabState";
import { 
  graphOperations, 
  pathOperations, 
  resetOperations, 
  dataProcessing,
  errorHandling 
} from "./utils/operations";

/**
 * @constant {Object} MODES
 * @description Application operation modes
 * @property {string} VIEW - Enables path finding and algorithm visualization
 * @property {string} EDIT - Enables network graph creation and modification
 */
const MODES = {
  VIEW: "view",
  EDIT: "edit"
};

/**
 * @component LabPage
 * @description Main component for the LogiSim laboratory environment.
 * Provides an interactive interface for graph theory experimentation and learning.
 * 
 * State Management:
 * - Graph state (nodes, edges)
 * - Path finding state (user path, shortest path)
 * - Algorithm state (selected algorithm, visualization steps)
 * - UI state (mode, loading, errors)
 * 
 * Features:
 * - Graph visualization and editing
 * - Multiple algorithm support
 * - Path comparison
 * - Step-by-step visualization
 * - Error handling
 * 
 * @example
 * // Basic usage
 * <LabPage />
 * 
 * @returns {JSX.Element} The rendered laboratory environment
 */
const LabPage = () => {
  // State management through custom hook
  const {
    mode, setMode,
    userPath, setUserPath,
    userCost, setUserCost,
    shortestPath, setShortestPath,
    shortestCost, setShortestCost,
    startNode, setStartNode,
    endNode, setEndNode,
    algorithm, setAlgorithm,
    availableAlgorithms, setAvailableAlgorithms,
    isLoading, setIsLoading,
    error, setError,
    networkError, setNetworkError,
    steps, setSteps,
    currentStepIndex, setCurrentStepIndex,
    showingSteps, setShowingSteps,
    nodes, setNodes,
    edges, setEdges
  } = useLabState(initialNodes, initialEdges);

  /**
   * @effect
   * Initialize error handling system on component mount
   */
  useEffect(() => {
    errorHandling.setupErrorHandling(setError);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * @effect
   * Load available path-finding algorithms from the backend
   * Sets up the algorithm selection options and handles network errors
   */
  useEffect(() => {
    const fetchAlgorithms = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/lab/shortest-path/algorithms`);
        if (response.data.success) {
          setAvailableAlgorithms(response.data.data.algorithms);
        }
      } catch (error) {
        console.error("Failed to load available algorithms:", error.message || "Unknown error");
        setNetworkError(true);
      }
    };
    
    fetchAlgorithms();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * @function handleModeChange
   * @description Handles switching between VIEW and EDIT modes
   * Resets all paths and selections when changing modes
   * @param {string} newMode - The mode to switch to
   */
  const handleModeChange = (newMode) => {
    resetOperations.handleResetAll(
      () => resetOperations.handleResetManual(null, setUserPath, setUserCost),
      () => resetOperations.handleResetAuto({ setShortestPath, setShortestCost, setStartNode, setEndNode, setSteps })
    );
    setMode(newMode);
  };

  /**
   * Graph Operation Handlers
   * @function handleNewGraph - Creates a new empty graph
   * @function handleSaveGraph - Saves current graph to storage
   * @function handleLoadGraph - Loads a saved graph from storage
   */
  const handleNewGraph = () => graphOperations.handleNewGraph(setNodes, setEdges);
  const handleSaveGraph = () => graphOperations.handleSaveGraph(nodes, edges);
  const handleLoadGraph = () => graphOperations.handleLoadGraph(setNodes, setEdges, resetOperations.handleResetAll);
  
  /**
   * Path Operation Handlers
   * @function handlePathChange - Updates user-defined path and calculates cost
   * @function handleSubmit - Triggers shortest path calculation
   */
  const handlePathChange = (path, cost) => pathOperations.handlePathChange(path, cost, setUserPath, setUserCost);
  const handleSubmit = () => pathOperations.handleSubmit({
    nodes, edges, startNode, endNode, algorithm,
    setIsLoading, setError, setShortestPath, setShortestCost, setSteps
  });

  /**
   * Reset Operation Handlers
   * @function handleResetManual - Resets user-defined path
   * @function handleResetAuto - Resets algorithm-generated path
   * @function handleResetAll - Resets all paths and selections
   * @function handleResetGraph - Resets graph to initial state
   */
  const handleResetManual = (action) => resetOperations.handleResetManual(
    action, userPath, setUserPath, setUserCost,
    (from, to) => pathOperations.getEdgeCost(from, to, edges)
  );
  
  const handleResetAuto = () => resetOperations.handleResetAuto({
    setShortestPath, setShortestCost, setStartNode, setEndNode, setSteps
  });

  const handleResetAll = () => resetOperations.handleResetAll(handleResetManual, handleResetAuto);
  const handleResetGraph = () => { setNodes(initialNodes); setEdges(initialEdges); };

  /**
   * @function getComparisonRows
   * @description Generates comparison data between user path and shortest path
   * @returns {Array} Array of comparison data rows
   */
  const getComparisonRows = () => dataProcessing.getComparisonRows(
    userPath, shortestPath,
    (from, to) => pathOperations.getEdgeCost(from, to, edges)
  );

  /**
   * Algorithm Visualization Controls
   * @function handleStepsToggle - Toggles step visualization mode
   * @function handleStepChange - Updates current visualization step
   */
  const handleStepsToggle = (isShowing) => {
    setShowingSteps(isShowing);
    if (!isShowing) setCurrentStepIndex(0);
  };

  const handleStepChange = (stepIndex) => setCurrentStepIndex(stepIndex);

  // Network error handling UI
  if (networkError) {
    return (
      <div className="error-container">
        <h2>Network Error</h2>
        <p>Unable to connect to the backend server. Please ensure the server is running.</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="lab-container">
      <Sidebar
        mode={mode}
        onModeChange={handleModeChange}
        modes={MODES}
        userPath={userPath}
        userCost={userCost}
        startNode={startNode}
        endNode={endNode}
        setStartNode={setStartNode}
        setEndNode={setEndNode}
        handleSubmit={handleSubmit}
        handleResetManual={handleResetManual}
        handleResetAuto={handleResetAuto}
        handleResetAll={handleResetAll}
        handleResetGraph={handleResetGraph}
        shortestPath={shortestPath}
        shortestCost={shortestCost}
        comparisonRows={getComparisonRows()}
        algorithm={algorithm}
        setAlgorithm={setAlgorithm}
        availableAlgorithms={availableAlgorithms}
        isLoading={isLoading}
        error={error}
        onNewGraph={handleNewGraph}
        onSaveGraph={handleSaveGraph}
        onLoadGraph={handleLoadGraph}
        steps={steps}
        onStepChange={handleStepChange}
        onStepsToggle={handleStepsToggle}
      />
      <div className="graph-container">
        <GraphVisualizer
          graph={{ nodes: nodes, edges: edges }}
          onPathChange={handlePathChange}
          shortestPath={shortestPath}
          userPath={userPath}
          mode={mode}
          setNodes={setNodes}
          setEdges={setEdges}
          currentStep={showingSteps ? steps[currentStepIndex] : null}
        />
      </div>
    </div>
  );
};

export default LabPage; 