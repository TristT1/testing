import React, { useState, useRef } from 'react';
import LocationList, { LocationType } from '../../LocationList';
import ModeHelpTooltip from './components/ModeHelpTooltip';
import SetupActions from './components/SetupActions';
import { importLocationsFromCsv } from '../../../Services/DataServices/DataIOService';
import { isSetupMode } from '../../../Services';
import { useTp } from '../../../context/TpContext';
import '../../styles/modes/setupMode.css';

export default function SetupMode() {

  const { 
    locations,
    startId,
    setLocations,
    setStartId,
    setPath,
    currentModeRef
  } = useTp();
  
  // Import error message
  const [importError, setImportError] = useState('');
  // File input reference
  const fileInputRef = useRef(null);
  // Show help tooltip state
  const [showHelp, setShowHelp] = useState(false);
  
  // Toggle help tooltip
  const toggleHelp = (e) => {
    e.preventDefault();
    setShowHelp(!showHelp);
  };

  // Handle file import click
  const handleImportClick = () => {
    // Clear previous error
    setImportError('');
    // Trigger file selection dialog
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Handle CSV file change/upload
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      // Import location points from CSV
      const importedLocations = await importLocationsFromCsv(file);
      
      // Update location list (keep original CSV data including names and numbers)
      console.log('🔍 SetupMode imported locations:', importedLocations.map(loc => ({
        id: loc.id,
        name: loc.name,
        latitude: loc.latitude,
        longitude: loc.longitude,
        tpType: loc.tpType,
        quantity: loc.quantity
      })));
      
      setLocations(importedLocations);
      
      // Reset start point
      setStartId('');
      
      // Reset file input to allow re-uploading the same file
      e.target.value = '';
    } catch (error) {
      console.error('Failed to import location points:', error);
      setImportError(error.message || 'Failed to import location points');
      // Reset file input
      e.target.value = '';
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
      
      {/* Help tooltip */}
      {showHelp && <ModeHelpTooltip onClose={() => setShowHelp(false)} />}
      
      {/* CSV Upload Section */}
      <div className="csv-upload-section">
        <div className="upload-instructions">
          <h4>CSV File Format</h4>
          <p>Your CSV file should have the following format:</p>
          <code>Number,Type,Quantity,Address,Latitude,Longitude</code>
          <p>Example:</p>
          <pre>
            1,Supply,200,500 Loring St,-37.833,144.915{'\n'}
            2,Demand,50,100 Collins St,-37.815,144.966{'\n'}
            3,Demand,60,200 Bourke St,-37.816,144.963
          </pre>
        </div>
        
        <div className="upload-buttons">
          <button 
            type="button" 
            className="csv-upload-btn"
            onClick={handleImportClick}
          >
            Upload CSV File
          </button>
          
          <a 
            href="/tp-example.csv" 
            download="tp-example.csv"
            className="download-example-btn"
          >
            Download Example CSV
          </a>
        </div>
        
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          accept=".csv,text/csv"
          onChange={handleFileChange}
        />
      </div>
      
      {/* Import error message */}
      {importError && (
        <div className="error-message">
          Import Error: {importError}
        </div>
      )}
      
      {/* Use LocationList component to manage points */}
      <LocationList 
        locations={locations}
        mode="Setup Points"
        readOnly={false}
        showActions={true}
        allowDelete={true}
        onLocationChange={setLocations}
      />
      
      {/* Reset and Download buttons */}
      <SetupActions 
        locations={locations}
        setLocations={setLocations}
        setStartId={setStartId}
        setPath={setPath}
        currentModeRef={currentModeRef}
        isSetupMode={isSetupMode}
      />
    </>
  );
}