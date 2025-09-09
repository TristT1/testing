import React, { useState } from 'react';
import LocationList from '../../LocationList';
import ModeHelpTooltip from './components/ModeHelpTooltip';
import { useTp } from '../../../context/TpContext';
import { solveOsmTransport } from '../../../Services/PathServices/ApiService';
import '../../styles/modes/customMode.css';

export default function CustomMode() {
  const { 
    locations, setLocations,
    addPointType, toggleAddPointType,
    defaultQuantity, setDefaultQuantity
  } = useTp();

  const [showHelp, setShowHelp] = useState(false);
  const [solveLoading, setSolveLoading] = useState(false);
  const [solveError, setSolveError] = useState('');
  const [solveResult, setSolveResult] = useState(null);

  const handleSolveClick = async () => {
    setSolveError(''); setSolveResult(null); setSolveLoading(true);
    try {
      const supplies = locations.filter(l => (l.tpType || '').toLowerCase() === 'supply');
      const demands  = locations.filter(l => (l.tpType || '').toLowerCase() === 'demand');
      if (!supplies.length || !demands.length) throw new Error('Need at least one Supply and one Demand');

      const supplyLocs = supplies.map(l => ({ latitude: l.latitude, longitude: l.longitude, name: l.name }));
      const demandLocs = demands.map(l => ({ latitude: l.latitude, longitude: l.longitude, name: l.name }));
      const supply = supplies.map(l => Number(l.quantity || 0));
      const demand = demands.map(l => Number(l.quantity || 0));
      const res = await solveOsmTransport(
        supplyLocs, demandLocs, supply, demand,
        { place_name: 'Melbourne, Australia', network_type: 'drive' },
        'vam+modi', 'length', null, true
      );
      setSolveResult(res);
    } catch (e) {
      setSolveError(e.message || 'Failed to solve');
    } finally {
      setSolveLoading(false);
    }
  };

  return (
    <div className="custom-mode-container">
      <div className="mode-description">
        <div className="mode-title-container" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <h3>Custom Path</h3>
          <button className="mode-help-button" onClick={() => setShowHelp(true)} title="Help">?</button>
        </div>
        <p>Select supply and demand points manually by clicking the map. Then solve with VAM+MODI.</p>
      </div>

      {showHelp && <ModeHelpTooltip onClose={() => setShowHelp(false)} />}

      {/* --- Pretty controls --- */}
      <div className="tp-controls">
        <button
          type="button"
          className={`btn toggle ${addPointType === 'supply' ? 'supply' : ''}`}
          onClick={toggleAddPointType}
          title="Toggle between adding Supply and Demand points"
        >
          Add: {addPointType === 'supply' ? 'Supply' : 'Demand'}
          <span className="badge">{addPointType === 'supply' ? 'S' : 'D'}</span>
        </button>

        <input
          className="qty-input"
          type="number"
          min={0}
          step={1}
          value={defaultQuantity}
          onChange={(e) => setDefaultQuantity(Number(e.target.value))}
          placeholder="Quantity"
          title="Default quantity for newly added points"
        />

        <button
          type="button"
          className="btn btn-success solve-btn"
          onClick={handleSolveClick}
          disabled={solveLoading || locations.length === 0}
          title="Solve TP using real-road distances (OSM)"
        >
          {solveLoading ? 'Calculating…' : 'Calculate'}
        </button>
      </div>

      {solveError && <div className="error-message" style={{ marginTop: 8 }}>Solve Error: {solveError}</div>}

      {solveResult && (
        <div className="solve-result-card" style={{ marginTop: 12 }}>
          <h4>Transportation Cost Result</h4>
          <p><strong>Total Cost:</strong> {solveResult.total_cost}</p>
          <p><strong>Method:</strong> {solveResult.method}</p>
          <p><strong>Allocations matrix size:</strong> {solveResult.allocations?.length || 0} × {solveResult.allocations?.[0]?.length || 0}</p>
          <details style={{ marginTop: 8 }}>
            <summary>View allocations</summary>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(solveResult.allocations, null, 2)}</pre>
          </details>
          {Array.isArray(solveResult.routes) && solveResult.routes.length > 0 && (
            <details style={{ marginTop: 8 }}>
              <summary>View routes ({solveResult.routes.length})</summary>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(solveResult.routes, null, 2)}</pre>
            </details>
          )}
        </div>
      )}

      {/* Points list */}
      <div className="location-points-card">
        <LocationList
          locations={locations}
          mode="Custom Path"
          readOnly={false}
          showActions={true}
          allowDelete={true}
          onLocationChange={(next) => { setLocations(next); setSolveResult(null); setSolveError(''); }}
        />
      </div>
    </div>
  );
}
