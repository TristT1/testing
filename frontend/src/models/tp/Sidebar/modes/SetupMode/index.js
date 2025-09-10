import React, { useState, useRef } from 'react';
import LocationList from '../../LocationList';
import ModeHelpTooltip from './components/ModeHelpTooltip';
import SetupActions from './components/SetupActions';
import { importLocationsFromCsv } from '../../../Services/DataServices/DataIOService';
import { TP_OSM_SOLVE_API } from '../../../../../config';
import { isSetupMode } from '../../../Services';
import { useTp } from '../../../context/TpContext';
import { debug, debugError } from '../../../../../utils/debug';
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
  const [solveLoading, setSolveLoading] = useState(false);
  const [solveError, setSolveError] = useState('');
  const [solveResult, setSolveResult] = useState(null);
  
  const SOLVE_TIMEOUT = 120000; // 2 mins, osm is slow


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
      debug('SETUP', 'Imported locations', importedLocations.length);
      setLocations(importedLocations);
      setStartId('');
      setSolveResult(null);
      setSolveError('');
      e.target.value = '';
    } catch (error) {
      debugError('SETUP', 'Import failed', error);
      setImportError(error.message || 'Failed to import locations');
      e.target.value = '';
    }
  };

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
          bbox: [-37.8100, -37.8290, 144.9800, 144.9500], // just hardcoded melbourne for now
          network_type: "drive"
        },
        method: "vam+modi",
        weight: "length",
        log: true
      };

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), SOLVE_TIMEOUT);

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
      debug('SETUP', 'Solve completed', data.total_cost);
    } catch (err) {
      debugError('SETUP', 'Solve failed', err);
      let msg = 'Solve failed';
      if (err?.name === 'AbortError') {
        msg = 'Request timed out. Please try again.';
      } else if (err?.message) {
        msg = err.message;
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
