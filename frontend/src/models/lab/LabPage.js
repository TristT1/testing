// Lab page for graph algorithms
import React, { useState } from 'react';
import LabNavigation from './components/Sidebar/index';
import GraphVisualizer from './components/GraphVisualizer/index';
import { setupErrorHandling } from './utils/errorHandling';

import './LabPage.css';

function LabPage() {
  const [error, setError] = useState('');

  React.useEffect(() => {
    const cleanup = setupErrorHandling(setError);
    return cleanup;
  }, []);

  const clearError = () => setError('');

  return (
    <div className="lab-page">
      {error && (
        <div className="error-banner" onClick={clearError}>
          {error} (click to dismiss)
        </div>
      )}
      <div className="lab-container">
        <div className="lab-navigation">
          <LabNavigation />
        </div>
        <div className="lab-main">
          <GraphVisualizer />
        </div>
      </div>
    </div>
  );
}

export default LabPage;