import React from 'react';
import './StepVisualizer.css';

/**
 * Step-by-Step Algorithm Visualization Component
 * 
 * Shows the current state of algorithm execution including:
 * - Current node being processed
 * - Visited nodes
 * - Distance updates
 * - Queue state
 */
const StepVisualizer = ({ 
  currentStep, 
  totalSteps, 
  onStepChange, 
  stepData,
  nodes 
}) => {
  if (!stepData) return null;

  const { 
    current_node: current, 
    distances = {}, 
    visited, 
    queue = [], 
    neighbors_updated = [] 
  } = stepData;
  
  // Ensure visited is always an array
  const visitedNodes = visited || [];

  const getNodeLabel = (nodeId) => {
    const node = nodes.find(n => n.id === nodeId);
    return node ? node.label : nodeId;
  };

  const formatDistance = (distance) => {
    if (distance === undefined || distance === null) return '∞';
    if (distance === Infinity || distance === 'Infinity') return '∞';
    return distance.toString();
  };

  return (
    <div className="step-visualizer">
      <div className="step-header">
        <h3>Algorithm Execution</h3>
        <div className="step-navigation">
          <button 
            onClick={() => onStepChange(currentStep - 1)}
            disabled={currentStep <= 0}
            className="step-btn"
          >
            ← Previous
          </button>
          <span className="step-counter">
            Step {currentStep + 1} of {totalSteps}
          </span>
          <button 
            onClick={() => onStepChange(currentStep + 1)}
            disabled={currentStep >= totalSteps - 1}
            className="step-btn"
          >
            Next →
          </button>
        </div>
      </div>

      <div className="step-content">
        <div className="current-state">
          <h4>Current State</h4>
          <div className="state-grid">
            <div className="state-item">
              <strong>Current Node:</strong>
              <span className="current-node">
                {getNodeLabel(current)}
              </span>
            </div>
            <div className="state-item">
              <strong>Visited Nodes:</strong>
                             <span className="visited-nodes">
                 {visitedNodes.length > 0 ? visitedNodes.map(id => getNodeLabel(id)).join(', ') : 'None'}
               </span>
            </div>
          </div>
        </div>

        <div className="distances-section">
          <h4>Node Distances</h4>
          <div className="distances-grid">
            {Object.entries(distances).map(([nodeId, distance]) => (
              <div 
                key={nodeId} 
                className={`distance-item ${
                  parseInt(nodeId) === current ? 'current' : ''
                                 } ${
                   visitedNodes.includes(parseInt(nodeId)) ? 'visited' : ''
                 }`}
              >
                <span className="node-label">{getNodeLabel(parseInt(nodeId))}</span>
                <span className="distance-value">{formatDistance(distance)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="queue-section">
          <h4>Priority Queue</h4>
          <div className="queue-items">
            {queue.length > 0 ? (
              queue.map((item, index) => (
                <div key={index} className="queue-item">
                  <span className="queue-node">{getNodeLabel(item.node)}</span>
                  <span className="queue-distance">({formatDistance(item.distance)})</span>
                </div>
              ))
            ) : (
              <span className="empty-queue">Queue is empty</span>
            )}
          </div>
        </div>

        {neighbors_updated && neighbors_updated.length > 0 && (
          <div className="updates-section">
            <h4>Recent Updates</h4>
            <div className="updates-list">
              {neighbors_updated.map((update, index) => (
                <div key={index} className="update-item">
                  <span className="update-node">
                    {getNodeLabel(update.node)}
                  </span>
                  <span className="update-change">
                    {formatDistance(update.old_distance)} → {formatDistance(update.new_distance)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StepVisualizer;
