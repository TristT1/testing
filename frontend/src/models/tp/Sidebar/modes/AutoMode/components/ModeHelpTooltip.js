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
        <h4>Auto Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, the system automatically solves transportation problems to find the optimal allocation of goods from supply points to demand points.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Add locations on the map by clicking</li>
            <li>Set each location as "Supply" or "Demand" with quantities</li>
            <li>Choose a solving method from the dropdown</li>
            <li>Click "Calculate Distance Matrix" to compute distances between all locations</li>
            <li>Click "Solve Transport Problem" to get the optimal allocation solution</li>
          </ol>
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Multiple Algorithms:</strong> Choose from different optimization methods</li>
            <li><strong>Distance Matrix:</strong> See real distances between supply and demand points</li>
            <li><strong>Optimal Allocation:</strong> Find the minimum cost transportation plan</li>
            <li><strong>Route Visualization:</strong> View allocation routes on the map with quantities</li>
          </ul>
          <p><strong>Algorithm Options:</strong></p>
          <ul>
            <li><strong>Northwest Corner (NW):</strong> Simple method that allocates starting from top-left corner</li>
            <li><strong>Least Cost (LC):</strong> Allocates to the lowest cost cells first</li>
            <li><strong>Vogel's Approximation (VAM):</strong> Advanced method using penalty calculations</li>
            <li><strong>VAM + MODI:</strong> VAM with optimality testing and improvement</li>
            <li><strong>Linear Programming (LP):</strong> Mathematical optimization for exact solutions</li>
          </ul>
          <p><strong>Tips:</strong></p>
          <ul>
            <li>Ensure total supply equals total demand for balanced problems</li>
            <li>VAM and LP methods typically produce better solutions</li>
            <li>Check the allocation table and routes to understand the solution</li>
            <li>Compare different algorithms to see cost differences</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 