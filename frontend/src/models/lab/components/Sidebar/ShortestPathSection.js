/**
 * @fileoverview Shortest Path Calculation Section Component
 * 
 * This module provides the interface for shortest path calculation
 * and visualization in the LogiSim laboratory environment. It includes:
 * - Node selection controls
 * - Algorithm selection
 * - Path calculation
 * - Step-by-step visualization
 * - Results display
 * 
 * The component supports multiple pathfinding algorithms and
 * provides interactive visualization of the calculation process.
 * 
 * @module ShortestPathSection
 * @requires react
 * @requires ./components/ShortestPathHelp
 * @requires ./components/StepVisualizer
 */

import React, { useState, useEffect } from 'react';
import ShortestPathHelp from './components/ShortestPathHelp';
import StepVisualizer from './components/StepVisualizer';

/**
 * @typedef {Object} Algorithm
 * @property {string} id - Algorithm identifier
 * @property {string} name - Display name
 * @property {string} description - Algorithm description
 */

/**
 * @typedef {Object} Step
 * @property {string} description - Step description
 * @property {Array<number>} visitedNodes - Nodes processed in this step
 * @property {Array<number>} currentPath - Current path being considered
 * @property {Object} distances - Current distance calculations
 */

/**
 * @typedef {Object} ShortestPathSectionProps
 * @property {number|null} startNode - Selected start node ID
 * @property {number|null} endNode - Selected end node ID
 * @property {Function} setStartNode - Start node setter
 * @property {Function} setEndNode - End node setter
 * @property {Function} handleSubmit - Path calculation trigger
 * @property {Function} handleResetAuto - Results reset handler
 * @property {Array<number>} shortestPath - Calculated shortest path
 * @property {number} shortestCost - Total path cost
 * @property {string} algorithm - Selected algorithm ID
 * @property {Function} setAlgorithm - Algorithm setter
 * @property {Object<string, string>} availableAlgorithms - Available algorithms
 * @property {boolean} isLoading - Loading state flag
 * @property {string|null} error - Error message
 * @property {Array<Step>} steps - Algorithm execution steps
 * @property {Function} onStepChange - Step change handler
 * @property {Function} onStepsToggle - Steps visibility toggle handler
 */

/**
 * Shortest path calculation and visualization component
 * 
 * This component provides the interface for calculating and
 * visualizing shortest paths in the graph. Features:
 * 
 * 1. Path Configuration
 *    - Start/end node selection
 *    - Algorithm selection
 *    - Input validation
 * 
 * 2. Calculation Control
 *    - Path calculation trigger
 *    - Reset functionality
 *    - Loading state handling
 * 
 * 3. Results Display
 *    - Path sequence
 *    - Total distance
 *    - Error messages
 * 
 * 4. Step Visualization
 *    - Algorithm execution steps
 *    - Interactive step navigation
 *    - Visual state tracking
 * 
 * Styling:
 * - Uses 'sidebar-section' for container
 * - Uses 'control-row' for input groups
 * - Uses 'button-row' for action buttons
 * - Uses 'results-section' for output display
 * - Uses 'steps-section' for algorithm visualization
 * 
 * @component
 * @param {ShortestPathSectionProps} props - Component properties
 * 
 * @example
 * return (
 *   <ShortestPathSection
 *     startNode={1}
 *     endNode={5}
 *     setStartNode={setStart}
 *     setEndNode={setEnd}
 *     handleSubmit={calculatePath}
 *     shortestPath={[1, 3, 5]}
 *     shortestCost={12}
 *     algorithm="dijkstra"
 *     availableAlgorithms={{
 *       dijkstra: "Dijkstra's Algorithm",
 *       bellmanFord: "Bellman-Ford Algorithm"
 *     }}
 *     steps={algorithmSteps}
 *     onStepChange={handleStepChange}
 *   />
 * );
 */
const ShortestPathSection = ({
  startNode,
  endNode,
  setStartNode,
  setEndNode,
  handleSubmit,
  handleResetAuto,
  shortestPath,
  shortestCost,
  algorithm,
  setAlgorithm,
  availableAlgorithms,
  isLoading,
  error,
  steps = [],
  onStepChange,
  onStepsToggle
}) => {
  // State for help overlay visibility
  const [showHelp, setShowHelp] = useState(false);
  
  // State for step visualization
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showSteps, setShowSteps] = useState(false);
  
  /**
   * Notifies parent component of step changes
   * Ensures visualization state is synchronized
   */
  useEffect(() => {
    if (onStepChange) {
      onStepChange(currentStepIndex);
    }
  }, [currentStepIndex, onStepChange]);
  
  /**
   * Notifies parent component of steps visibility changes
   * Controls the display of step visualization
   */
  useEffect(() => {
    if (onStepsToggle) {
      onStepsToggle(showSteps);
    }
  }, [showSteps, onStepsToggle]);
  
  /**
   * Toggles help overlay visibility
   * Controls the display of the comprehensive help documentation
   */
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  
  /**
   * Toggles step visualization visibility
   * Controls the display of algorithm execution steps
   */
  const toggleSteps = () => {
    setShowSteps(!showSteps);
  };
  
  return (
    <div className="sidebar-section">
      <div className="section-header">
      <h3>Shortest Path Calculation</h3>
        <button 
          className="help-button"
          onClick={toggleHelp}
          title="Show help information"
        >
          ?
        </button>
      </div>
      
      {showHelp && <ShortestPathHelp onClose={toggleHelp} />}
      
      <div className="control-row">
        <label htmlFor="start-node">Start Node:</label>
        <input
          id="start-node"
          type="number"
          value={startNode || ''}
          onChange={(e) => setStartNode(e.target.value ? Number(e.target.value) : null)}
          placeholder="Enter node ID"
          min="1"
          max="24"
        />
      </div>
      
      <div className="control-row">
        <label htmlFor="end-node">End Node:</label>
        <input
          id="end-node"
          type="number"
          value={endNode || ''}
          onChange={(e) => setEndNode(e.target.value ? Number(e.target.value) : null)}
          placeholder="Enter node ID"
          min="1"
          max="24"
        />
      </div>
      
      <div className="control-row">
        <label htmlFor="algorithm-select">Algorithm:</label>
        <select
          id="algorithm-select"
          value={algorithm}
          onChange={(e) => setAlgorithm(e.target.value)}
        >
          {Object.entries(availableAlgorithms).map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </div>
      
      <div className="button-row">
        <button 
          onClick={handleSubmit} 
          disabled={isLoading || !startNode || !endNode}
        >
          {isLoading ? 'Calculating...' : 'Calculate Shortest Path'}
        </button>
        <button 
          onClick={handleResetAuto} 
          className="reset"
          disabled={shortestPath.length === 0}
        >
          Reset
        </button>
      </div>
      
      {error && <p style={{ color: 'red' }}>{error}</p>}
      
      {shortestPath.length > 0 && (
        <div className="results-section">
          <p>Shortest Path: {shortestPath.join(' → ')}</p>
          <p>Total Distance: {shortestCost}</p>
          
          {steps && steps.length > 0 && (
            <div className="steps-section">
              <div className="steps-header">
                <h4>Algorithm Steps</h4>
                <button 
                  onClick={toggleSteps}
                  className="toggle-steps-button"
                >
                  {showSteps ? 'Hide' : 'Show'}
                </button>
              </div>
              
              {showSteps && (
                <StepVisualizer 
                  steps={steps}
                  currentStepIndex={currentStepIndex}
                  setCurrentStepIndex={setCurrentStepIndex}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ShortestPathSection; 