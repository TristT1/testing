// Shortest path calculation component for lab

import React, { useState, useEffect } from 'react';
import ShortestPathHelp from './components/ShortestPathHelp';
import StepVisualizer from './components/StepVisualizer';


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