import React from 'react';

/**
 * Help information component for shortest path calculation
 * 
 * @param {Object} props Component properties
 * @param {Function} props.onClose Function to call when close button is clicked
 * @returns {JSX.Element} Help overlay with information
 */
const ShortestPathHelp = ({ onClose }) => {
  return (
    <div className="help-overlay">
      <div className="help-content">
        <h4>Shortest Path Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> The Shortest Path calculator uses graph algorithms to find the most efficient route between two nodes in your graph.</p>
          
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Enter the ID of your starting node in the "Start Node" field</li>
            <li>Enter the ID of your destination node in the "End Node" field</li>
            <li>Select an algorithm from the dropdown menu</li>
            <li>Click "Calculate Shortest Path" to find the optimal route</li>
            <li>Review the results showing the node sequence and total distance</li>
            <li>Use the "Show" button to view the step-by-step algorithm execution</li>
          </ol>
          
          <p><strong>Available Algorithms:</strong></p>
          <ul>
            <li><strong>Dijkstra's Algorithm:</strong> Efficiently finds shortest paths in weighted graphs without negative edges</li>
            <li><strong>Bellman-Ford:</strong> Handles graphs with negative edge weights, but slower than Dijkstra's</li>
            <li><strong>A* (A-Star):</strong> Uses heuristics to improve performance for many practical problems</li>
            <li><strong>Floyd-Warshall:</strong> Finds all shortest paths between all pairs of nodes at once</li>
          </ul>
          
          <p><strong>Understanding the Step Visualization:</strong></p>
          <ul>
            <li><strong>Current Node:</strong> The node being processed in the current step (highlighted)</li>
            <li><strong>Distance:</strong> The current shortest known distance from start to each node</li>
            <li><strong>Previous:</strong> The previous node in the current shortest path to each node</li>
            <li><strong>Status:</strong> Shows whether a node is:
              <ul>
                <li>Unvisited: Not yet processed</li>
                <li>Current: Being processed in this step</li>
                <li>Visited: Already processed and finalized</li>
              </ul>
            </li>
          </ul>
          
          <p><strong>Tips:</strong></p>
          <ul>
            <li>Dijkstra's algorithm is recommended for most cases with positive weights</li>
            <li>If your graph has negative weights, use Bellman-Ford instead</li>
            <li>The step visualization is a valuable educational tool to understand how pathfinding algorithms work</li>
            <li>Compare different algorithms on the same graph to see performance differences</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ShortestPathHelp; 