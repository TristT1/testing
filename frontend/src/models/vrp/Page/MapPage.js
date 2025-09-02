import React from 'react';
import { useVrp } from '../context/VrpContext';
import Sidebar from '../Sidebar';
import MapComponent from '../Map';
import '../styles/mapPage.css';

/**
 * Main VRP Map Page Component
 * Includes sidebar and map components
 */
export default function MapPage() {
  const {
    // Mode state
    currentMode,
    currentModeRef,
    setupSubmode,
    
    // Data state
    locations,
    startId,
    setLocations,
    setStartId,
    showPanel,
    isLoading,
    
    // Path state
    autoPath,
    customPath,
    setPath,
    
    // Map interaction
    setMapPointSelect,
    
    // Vehicle path management for unfinished paths
    vehiclePaths,
    selectedVehicleIndex,
    
    maxCapacity,
    setMaxCapacity,
    clearAllPaths
  } = useVrp();

  return (
    <div className="vrp-map-page">
      <div className={`sidebar-container ${showPanel ? '' : 'collapsed'}`}>
        <Sidebar />
      </div>
      <div className="map-container">
        <MapComponent />
      </div>
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      )}
    </div>
  );
} 