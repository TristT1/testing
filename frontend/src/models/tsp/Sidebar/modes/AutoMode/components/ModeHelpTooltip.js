import React from 'react';
import '../../../styles/modes/autoMode.css';

/**
 * Help tooltip component for Auto Mode
 * 
 * @param {Object} props
 * @param {Function} props.onClose - Function to close the tooltip
 * @returns {JSX.Element}
 */
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Auto Path Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, the system automatically calculates the shortest possible tour using advanced TSP algorithms.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Make sure you have set up points and selected a start point in "Setup Points" mode</li>
            <li>Select an algorithm from the dropdown menu</li>
            <li>Click "Auto Solve" button to calculate the optimal path</li>
            <li>Review the results showing total distance, estimated time, and the complete route</li>
            <li>The map will display the optimized path between all points</li>
            <li>You can save this solution for later comparison</li>
          </ol>
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Multiple Algorithms:</strong> Choose from different optimization techniques</li>
            <li><strong>Performance Metrics:</strong> See total distance and estimated travel time</li>
            <li><strong>Path Visualization:</strong> View the complete optimized tour on the map</li>
            <li><strong>Solution Details:</strong> Examine the exact sequence of points visited</li>
          </ul>
          <p><strong>Algorithm Options:</strong></p>
          <ul>
            <li><strong>Nearest Neighbor:</strong> A greedy algorithm that always visits the closest unvisited point</li>
            <li><strong>2-Opt:</strong> Improves an initial tour by swapping pairs of connections</li>
            <li><strong>Genetic Algorithm:</strong> Evolutionary approach that mimics natural selection to find optimal routes</li>
            <li><strong>Simulated Annealing:</strong> Probabilistic technique that avoids local optima by accepting occasional worse solutions</li>
          </ul>
          <p><strong>Tips:</strong></p>
          <ul>
            <li>Different algorithms perform differently depending on the number and distribution of points</li>
            <li>Try multiple algorithms to find the best solution for your specific problem</li>
            <li>Genetic Algorithm and Simulated Annealing typically produce better results but may take longer</li>
            <li>Compare the auto-generated solution with your custom path in Compare Mode</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 