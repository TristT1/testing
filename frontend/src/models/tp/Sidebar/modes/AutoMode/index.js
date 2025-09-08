import React, { useState, useCallback } from 'react';
import { useTp } from '../../../context/TpContext';
import LocationList from '../../LocationList';
import ModeHelpTooltip from './components/ModeHelpTooltip';
import '../../styles/modes/autoMode.css';

/**
 * Auto Mode component for TP - Automatic transportation problem solver
 */
export default function AutoMode() {
  const { 
    locations, 
    setLocations
  } = useTp();
  
  // Component state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [solution, setSolution] = useState(null);
  const [algorithm, setAlgorithm] = useState('vam');
  const [showHelp, setShowHelp] = useState(false);

  // Toggle help tooltip
  const toggleHelp = (e) => {
    e.preventDefault();
    setShowHelp(!showHelp);
  };
  
  // Simple distance calculation using Haversine formula
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Solve transport problem
  const handleSolve = useCallback(async () => {
    if (locations.length < 2) {
      setError('Need at least 2 locations to solve transport problem');
      return;
    }
    
    const supplyLocs = locations.filter(loc => loc.type === 'supply');
    const demandLocs = locations.filter(loc => loc.type === 'demand');

    if (supplyLocs.length === 0 || demandLocs.length === 0) {
      setError('Need both supply and demand locations. Set location types in the location list.');
      return;
    }
    
    setLoading(true);
    setError(null);
    setSolution(null);
    
    try {
      // Build cost matrix using Haversine distance
      const costs = [];
      for (let i = 0; i < supplyLocs.length; i++) {
        costs[i] = [];
        for (let j = 0; j < demandLocs.length; j++) {
          const distance = calculateDistance(
            supplyLocs[i].latitude, supplyLocs[i].longitude,
            demandLocs[j].latitude, demandLocs[j].longitude
          );
          costs[i][j] = distance;
        }
      }

      // Default supply and demand quantities
      const supply = supplyLocs.map(() => 100);
      const demand = demandLocs.map(() => 100);

      // Call backend API
      const response = await fetch('http://localhost:8000/api/tp/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          costs,
          supply,
          demand,
          method: algorithm,
          log: true
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `API error: ${response.status}`);
      }

      const result = await response.json();
      setSolution(result);
      console.log('✅ Solution:', result);

    } catch (err) {
      console.error('❌ Solve error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [locations, algorithm]);
  
  return (
    <div className="auto-mode-container">
      <div className="mode-description">
        <div className="mode-title-container">
          <h3>Auto Transport Solver</h3>
          <button 
            className="mode-help-button"
            onClick={toggleHelp}
            title="Help for Auto Transport mode"
          >
            ?
          </button>
        </div>
        <p>Automatically solve transportation problems using various optimization algorithms.</p>
      </div>
      
      {/* Help tooltip */}
      {showHelp && (
        <ModeHelpTooltip 
          onClose={() => setShowHelp(false)}
          title="Auto Transport Help"
        >
            <div className="help-text">
            <p>This mode automatically solves transportation problems using distance-based cost calculation.</p>
            <h5>How to use:</h5>
            <ul>
              <li>Add locations using the map or import data</li>
              <li>Set location types (supply/demand) in the location list</li>
              <li>Choose an optimization algorithm</li>
              <li>Click "Solve Problem" to get the optimal allocation</li>
            </ul>
            <h5>Algorithms:</h5>
            <ul>
              <li><strong>VAM:</strong> Vogel's Approximation Method (recommended)</li>
              <li><strong>LC:</strong> Least Cost Method</li>
              <li><strong>NW:</strong> Northwest Corner Method</li>
              <li><strong>VAM+MODI:</strong> VAM with MODI optimization</li>
              <li><strong>LP:</strong> Linear Programming (optimal)</li>
              </ul>
            </div>
        </ModeHelpTooltip>
      )}

      {/* Algorithm Configuration */}
      <div className="algorithm-section">
        <h4>Algorithm Configuration Method:</h4>
        <select 
          value={algorithm} 
          onChange={(e) => setAlgorithm(e.target.value)}
          className="algorithm-select"
        >
          <option value="vam">VAM (Vogel's Approximation)</option>
          <option value="lc">LC (Least Cost)</option>
          <option value="nw">NW (Northwest Corner)</option>
          <option value="vam+modi">VAM + MODI Optimization</option>
          <option value="lp">LP (Linear Programming)</option>
        </select>
      </div>

      {/* Solve Action */}
      <div className="solve-section">
        <button 
          onClick={handleSolve}
          disabled={loading || locations.length < 2}
          className={`solve-button ${loading ? 'loading' : ''}`}
        >
          {loading ? '⏳ Solving...' : '🚀 Solve Problem'}
        </button>
        {locations.length < 2 && (
          <div className="solve-hint">
            Add at least 2 locations to enable solving
            </div>
          )}
      </div>

      {/* Location Management */}
      <LocationList 
        locations={locations}
        mode="Auto Transport"
        readOnly={false}
        showActions={true}
        onLocationChange={setLocations}
      />

      {/* Error Display */}
      {error && (
        <div className="error-display">
          <div className="error-icon">❌</div>
          <div className="error-message">{error}</div>
        </div>
      )}

      {/* Solution Display */}
      {solution && (
        <div className="solution-display">
          <div className="solution-header">
            <h4>✅ Solution Found</h4>
            <div className="solution-summary">
              <span className="method-tag">{solution.method?.toUpperCase()}</span>
              <span className="cost-value">{solution.total_cost?.toFixed(2)} km</span>
            </div>
          </div>
          
          {solution.lp_optimal_cost && (
            <div className="optimal-comparison">
              <strong>LP Optimal Cost:</strong> {solution.lp_optimal_cost.toFixed(2)} km
              <span className="efficiency-indicator">
                ({((solution.lp_optimal_cost / solution.total_cost) * 100).toFixed(1)}% efficiency)
              </span>
            </div>
          )}
          
          <div className="allocation-section">
            <h5>Allocation Matrix</h5>
            <div className="allocation-table-wrapper">
              <table className="allocation-table">
                <thead>
                  <tr>
                    <th></th>
                    {locations.filter(loc => loc.type === 'demand').map((loc, j) => (
                      <th key={j}>D{j+1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {solution.allocations?.map((row, i) => (
                    <tr key={i}>
                      <th>S{i+1}</th>
                      {row.map((cell, j) => (
                        <td key={j} className={cell > 0 ? 'allocated' : 'empty'}>
                          {cell.toFixed(1)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
                    </div>
                  </div>

          {solution.notes && solution.notes.length > 0 && (
            <div className="solution-notes">
              <h5>Notes</h5>
              <ul>
                {solution.notes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
              </div>
          )}
        </div>
      )}
    </div>
  );
}
