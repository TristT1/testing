/**
 * Shortest Path Section Component
 * Provides controls and display for shortest path calculation,
 * including start/end node selection, algorithm choice, and results display.
 */
import React, { useState, useEffect } from 'react';
import ShortestPathHelp from './components/ShortestPathHelp';
import StepVisualizer from './components/StepVisualizer';

/**
 * Shortest path calculation section with controls and results display
 * @param {Object} props - Component properties
 * @param {number|null} props.startNode - Selected start node ID
 * @param {number|null} props.endNode - Selected end node ID
 * @param {Function} props.setStartNode - Handler for start node change
 * @param {Function} props.setEndNode - Handler for end node change
 * @param {Function} props.handleSubmit - Handler for path calculation
 * @param {Function} props.handleResetAuto - Handler for resetting results
 * @param {Array<number>} props.shortestPath - Calculated shortest path
 * @param {number} props.shortestCost - Total cost of shortest path
 * @param {string} props.algorithm - Selected algorithm
 * @param {Function} props.setAlgorithm - Handler for algorithm change
 * @param {Object} props.availableAlgorithms - Available algorithm options
 * @param {boolean} props.isLoading - Loading state
 * @param {string|null} props.error - Error message if any
 * @param {Array} props.steps - Step-by-step calculation data
 * @param {Function} props.onStepChange - Handler for step change
 * @param {Function} props.onStepsToggle - Handler for steps visibility toggle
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
  const [showHelp, setShowHelp] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showSteps, setShowSteps] = useState(false);
  
  // Notify parent component when step changes
  useEffect(() => {
    if (onStepChange) {
      onStepChange(currentStepIndex);
    }
  }, [currentStepIndex, onStepChange]);
  
  // Notify parent component when steps visibility changes
  useEffect(() => {
    if (onStepsToggle) {
      onStepsToggle(showSteps);
    }
  }, [showSteps, onStepsToggle]);
  
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  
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