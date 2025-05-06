import React, { useState } from 'react';
import '../styles.css';

const VRPSimulation = () => {
  const [startPoint, setStartPoint] = useState('');
  const [finishPoint, setFinishPoint] = useState('');
  const [capacity, setCapacity] = useState('');
  const [optimizeFor, setOptimizeFor] = useState('shortest path');

  const handleStartSimulation = () => {
    console.log({ startPoint, finishPoint, capacity, optimizeFor });
    alert('Simulation started!');
  };

  return (
    <div className="page-container">
      <header className="navbar">
        <h1 className="logo">LogiSim</h1>
        <nav>
          <a href="/">Home</a>
          <a href="/simulations">Simulations</a>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
          <a href="/login">Login/Sign Up</a>
        </nav>
      </header>

      <main className="main-content">
        <div className="form-section">
          <h2>Simulation Environment</h2>
          <label>
            Enter Start Point:
            <input type="text" value={startPoint} onChange={(e) => setStartPoint(e.target.value)} />
          </label>

          <label>
            Enter Finish Point:
            <input type="text" value={finishPoint} onChange={(e) => setFinishPoint(e.target.value)} />
          </label>

          <label>
            Max Vehicle Capacity:
            <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          </label>

          <label>
            Optimize for:
            <select value={optimizeFor} onChange={(e) => setOptimizeFor(e.target.value)}>
              <option value="shortest path">Shortest Path</option>
              <option value="least time">Least Time</option>
              <option value="least cost">Least Cost</option>
            </select>
          </label>

          <button onClick={handleStartSimulation}>Start Simulation</button>
        </div>

        <div className="map-section">
          <h3>Visual Map</h3>
          <div className="map-placeholder">Map will appear here</div>
        </div>
      </main>
    </div>
  );
};

export default VRPSimulation;
