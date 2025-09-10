// Path comparison component for lab

import React, { useState } from 'react';

// Help overlay for path comparison
const ComparisonHelp = ({ onClose }) => {
  return (
    <div className="help-overlay">
      <div className="help-content">
        <h4>Comparison Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p>Compare your manual path with the algorithm-generated shortest path.</p>
          
          <p><strong>Steps:</strong></p>
          <ol>
            <li>Create a manual path by clicking nodes</li>
            <li>Calculate shortest path in the other section</li>
            <li>Review the comparison table and total costs</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

// Path comparison section component
const ComparisonSection = ({ comparisonRows, userCost, shortestCost, handleResetAll }) => {
  // State for help overlay visibility
  const [showHelp, setShowHelp] = useState(false);
  
  // Toggle help overlay
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  
  return (
    <div className="sidebar-section">
      <div className="section-header">
        <h3>Comparison</h3>
        <button 
          className="help-button"
          onClick={toggleHelp}
          title="Show help information"
        >
          ?
        </button>
      </div>
      
      {showHelp && <ComparisonHelp onClose={toggleHelp} />}
      
      <button 
        onClick={handleResetAll} 
        className="reset"
        disabled={comparisonRows.length === 0}
        style={{ marginBottom: '10px' }}
      >
        Reset All
      </button>
      <table className="comparison-table">
        <thead>
          <tr>
            <th>Step</th>
            <th>Your Path</th>
            <th>Your Cost</th>
            <th>System Path</th>
            <th>System Cost</th>
          </tr>
        </thead>
        <tbody>
          {comparisonRows.map((row) => (
            <tr key={row.step}>
              <td>{row.step}</td>
              <td>{row.userNode}</td>
              <td>{row.userCostStep}</td>
              <td>{row.systemNode}</td>
              <td>{row.systemCostStep}</td>
            </tr>
          ))}
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan={2}>Total</td>
            <td>{userCost}</td>
            <td></td>
            <td>{shortestCost}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ComparisonSection; 