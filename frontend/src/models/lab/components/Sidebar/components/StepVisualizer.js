import React from 'react';

/**
 * Step visualization component for shortest path calculation
 * 
 * @param {Object} props Component properties
 * @param {Array} props.steps Step-by-step calculation data
 * @param {number} props.currentStepIndex Current step index
 * @param {Function} props.setCurrentStepIndex Function to update current step
 * @returns {JSX.Element} Step visualization UI
 */
const StepVisualizer = ({ steps, currentStepIndex, setCurrentStepIndex }) => {
  const currentStep = steps[currentStepIndex];
  
  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };
  
  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  return (
    <div className="step-visualizer">
      <div className="step-navigation">
        <span className="step-counter">Step {currentStep.step} of {steps.length}</span>
        <div className="step-controls">
          <button 
            onClick={handlePrev} 
            disabled={currentStepIndex === 0}
            className="nav-button"
          >
            &lt; Prev
          </button>
          <button 
            onClick={handleNext} 
            disabled={currentStepIndex === steps.length - 1}
            className="nav-button"
          >
            Next &gt;
          </button>
        </div>
      </div>
      
      <div className="step-info">
        <p><strong>Current Node:</strong> {currentStep.current_node}</p>
        
        <div className="algorithm-steps">
          <p><strong>Algorithm Logic:</strong></p>
          {currentStep.final ? (
            // Final step template - constructing the final path
            <ul>
              <li>Algorithm has found the shortest path from start to end</li>
              <li>Building complete path using predecessor nodes</li>
              <li>Final path calculation complete</li>
              <li>Total distance: {currentStep.distances[currentStep.current_node.toString()]}</li>
            </ul>
          ) : currentStep.neighbors_updated && currentStep.neighbors_updated.length > 0 ? (
            // Node exploration template - when neighbors are being updated
            <ul>
              <li>Current position: Node {currentStep.current_node}</li>
              <li>Selected node with minimum distance from queue for processing</li>
              <li>Updated neighbor nodes: {currentStep.neighbors_updated.map(n => n.node).join(", ")}</li>
              <li>Added updated neighbors to priority queue</li>
            </ul>
          ) : (
            // Node processing template - when node is being added to visited set
            <ul>
              <li>Current position: Node {currentStep.current_node}</li>
              <li>Shortest path to this node is confirmed</li>
              <li>Checking neighbor nodes, but no distance updates needed</li>
              <li>Marking node {currentStep.current_node} as visited</li>
            </ul>
          )}
        </div>
        
        <p className="distance-explanation">
          <small>Distances shown in the table represent the shortest known path from the start node to each node.</small>
        </p>
      </div>
      
      <div className="step-table-container">
        <table className="step-table">
          <thead>
            <tr>
              <th>Node</th>
              <th>Distance</th>
              <th>Previous</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(currentStep.distances).map(([node, distance]) => {
              const status = 
                parseInt(node) === currentStep.current_node ? "current" :
                currentStep.previous[node] !== undefined ? "visited" : "unvisited";
              
              return (
                <tr key={node} className={status}>
                  <td>{node}</td>
                  <td>{distance}</td>
                  <td>{currentStep.previous[node] || "-"}</td>
                  <td>{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {currentStep.neighbors_updated && currentStep.neighbors_updated.length > 0 && (
        <div className="step-neighbors">
          <p><strong>Updated neighbors:</strong></p>
          <ul>
            {currentStep.neighbors_updated.map((neighbor, index) => (
              <li key={index}>
                Node {neighbor.node}: Edge weight = {neighbor.new_distance - currentStep.distances[currentStep.current_node.toString()]} | Total distance = {neighbor.new_distance}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default StepVisualizer; 