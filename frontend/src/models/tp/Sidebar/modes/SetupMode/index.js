import React, { useState, useRef } from 'react';
import LocationList from '../../LocationList';
import ModeHelpTooltip from './components/ModeHelpTooltip';
import SetupActions from './components/SetupActions';
import { importLocationsFromCsv } from '../../../Services/DataServices/DataIOService';
import { TP_OSM_SOLVE_API } from '../../../../../config';
import { isSetupMode } from '../../../Services';
import { useTp } from '../../../context/TpContext';
import '../../styles/modes/setupMode.css';

export default function SetupMode() {
  const { 
    locations,
    setLocations,
    setStartId,
    setPath,
    currentModeRef
  } = useTp();
  
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef(null);
  const [showHelp, setShowHelp] = useState(false);

  // --- Solve states ---
  const [solveLoading, setSolveLoading] = useState(false);
  const [solveError, setSolveError] = useState('');
  const [solveResult, setSolveResult] = useState(null);

  
  // Use centralized API configuration instead of hardcoded URL
  // const SOLVE_URL = "http://localhost:8000/api/tp/osm/solve";


  const toggleHelp = (e) => {
    e.preventDefault();
    setShowHelp(!showHelp);
  };

  const handleImportClick = () => {
    setImportError('');
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const importedLocations = await importLocationsFromCsv(file);
      // Log what we actually imported to quickly verify tpType/quantity presence
      console.log('🔍 Imported locations:', importedLocations.map(l => ({
        name: l.name, tpType: l.tpType, qty: l.quantity, lat: l.latitude, lng: l.longitude
      })));
      setLocations(importedLocations);
      setStartId('');
      // clear previous results if new data loaded
      setSolveResult(null);
      setSolveError('');
      e.target.value = '';
    } catch (error) {
      console.error('Failed to import location points:', error);
      setImportError(error.message || 'Failed to import location points');
      e.target.value = '';
    }
  };

  // --- Call backend to solve TP over OSM ---
  const handleSolveClick = async () => {
    setSolveError('');
    setSolveResult(null);
    setSolveLoading(true);

    try {
      const supplies = locations.filter(l => (l.tpType || '').toLowerCase() === 'supply');
      const demands  = locations.filter(l => (l.tpType || '').toLowerCase() === 'demand');

      if (supplies.length === 0 || demands.length === 0) {
        throw new Error('Need at least one Supply and one Demand location');
      }

      // Use a small bbox so OSMnx work is quick (Melbourne CBD-ish).
      // Format: [north, south, east, west]
      const reqBody = {
        supply_locations: supplies.map(l => ({
          latitude: l.latitude,
          longitude: l.longitude,
          name: l.name
        })),
        demand_locations: demands.map(l => ({
          latitude: l.latitude,
          longitude: l.longitude,
          name: l.name
        })),
        supply: supplies.map(l => Number(l.quantity || 0)),
        demand: demands.map(l => Number(l.quantity || 0)),
        network_config: {
          bbox: [-37.8100, -37.8290, 144.9800, 144.9500],
          network_type: "drive"
        },
        method: "vam+modi",
        weight: "length",
        log: true
      };

      // Abort after 120s to allow for OSM network processing (increased from 40s)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000);

      const res = await fetch(TP_OSM_SOLVE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqBody),
        signal: controller.signal
      }).finally(() => clearTimeout(timeoutId));

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed with status ${res.status}`);
      }
      if (!contentType.includes('application/json')) {
        const text = await res.text();
        throw new Error(`Unexpected response (non-JSON). Details: ${text.slice(0, 300)}`);
      }

      const data = await res.json();
      setSolveResult(data);
      console.log('✅ TP OSM Solve Result:', data);
    } catch (err) {
      console.error('Solve failed:', err);
      let msg;
      if (err?.name === 'AbortError') {
        msg = 'Request timed out after 2 minutes. OSM network processing may take time. Please try again or check if backend is running.';
      } else if (err?.message?.includes('user aborted')) {
        msg = 'Request was aborted. This may be due to network issues or backend not responding. Please check if the backend server is running.';
      } else {
        msg = err?.message || 'Failed to solve transportation problem';
      }
      setSolveError(msg);
    } finally {
      setSolveLoading(false);
    }
  };

  return (
    <>
      <div className="mode-description">
        <div className="mode-title-container">
          <h3>Setup Points</h3>
          <button 
            className="mode-help-button"
            onClick={toggleHelp}
            title="Help for Setup Points mode"
          >
            ?
          </button>
        </div>
        <p>Upload a CSV file with Transportation Problem data (format: Number,Type,Quantity,Address,Latitude,Longitude).</p>
      </div>
      
      {showHelp && <ModeHelpTooltip onClose={() => setShowHelp(false)} />}

      {/* CSV Upload + Solve */}
      <div className="csv-upload-section">
        <div className="upload-instructions">
          <h4>CSV File Format</h4>
          <code>Number,Type,Quantity,Address,Latitude,Longitude</code>
          <p>Example:</p>
          <pre>
            1,Supply,200,500 Loring St,-37.833,144.915{'\n'}
            2,Demand,50,100 Collins St,-37.815,144.966{'\n'}
            3,Demand,60,200 Bourke St,-37.816,144.963
          </pre>
        </div>
        
        <div className="upload-buttons">
          <button type="button" className="csv-upload-btn" onClick={handleImportClick}>
            Upload CSV File
          </button>
          
          <a href="/tp-example.csv" download="tp-example.csv" className="download-example-btn">
            Download Example CSV
          </a>

          <button
            type="button"
            className="csv-upload-btn"
            onClick={handleSolveClick}
            disabled={solveLoading || locations.length === 0}
            style={{ marginLeft: '0.5rem' }}
            title="Solve TP using real-road distances (OSM)"
          >
            {solveLoading ? 'Calculating…' : 'Calculate'}
          </button>
        </div>
        
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          accept=".csv,text/csv"
          onChange={handleFileChange}
        />
      </div>

      {importError && <div className="error-message">Import Error: {importError}</div>}
      {solveError && <div className="error-message" style={{ marginTop: '0.5rem' }}>Solve Error: {solveError}</div>}

      {solveResult && (
        <div className="solve-result-card" style={{ marginTop: '0.75rem' }}>
          <h4>Transportation Cost Result</h4>
          <p><strong>Total Cost:</strong> {solveResult.total_cost}</p>
          <p><strong>Method:</strong> {solveResult.method}</p>
          <p><strong>Allocations matrix size:</strong> {solveResult.allocations?.length || 0} × {solveResult.allocations?.[0]?.length || 0}</p>

          {/* Show a compact allocations preview */}
          <details style={{ marginTop: '0.5rem' }}>
            <summary>View allocations</summary>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(solveResult.allocations, null, 2)}</pre>
          </details>

          {/* Show routes if backend provided them */}
          {Array.isArray(solveResult.routes) && solveResult.routes.length > 0 && (
            <details style={{ marginTop: '0.5rem' }}>
              <summary>View routes ({solveResult.routes.length})</summary>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(solveResult.routes, null, 2)}</pre>
            </details>
          )}
        </div>
      )}

      {/* Manage points */}
      <LocationList 
        locations={locations}
        mode="Setup Points"
        readOnly={false}
        showActions={true}
        allowDelete={true}
        onLocationChange={(next) => {
          setLocations(next);
          // clear stale results on edits
          setSolveResult(null);
          setSolveError('');
        }}
      />
      
      {/* Reset */}
      <SetupActions 
        locations={locations}
        setLocations={(next) => {
          setLocations(next);
          setSolveResult(null);
          setSolveError('');
        }}
        setStartId={setStartId}
        setPath={setPath}
        currentModeRef={currentModeRef}
        isSetupMode={isSetupMode}
      />
    </>
  );
}
