import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import HomePage from './pages/HomePage';
import NotAvailablePage from './pages/NotAvailablePage';
import AboutPage from './pages/AboutPage';
import SimulationsPage from './pages/SimulationsPage';
import ContactPage from './pages/ContactPage';
import TspPage from './models/tsp/TspPage';
import VrpPage from './models/vrp/VrpPage';
import LabPage from './Lab';
import ErrorBoundary from './components/ErrorBoundary';
import { TspProvider } from './models/tsp/context/TspContext';
import { VrpProvider } from './models/vrp/context/VrpContext';

// Add a global error handler to suppress ResizeObserver errors in the console
const suppressResizeObserverErrors = () => {
  const originalConsoleError = console.error;
  console.error = function(msg, ...args) {
    if (typeof msg === 'string' && (
      msg.includes('ResizeObserver') || 
      msg.includes('vis-network')
    )) {
      // Suppress ResizeObserver and vis-network related errors
      return;
    }
    originalConsoleError.apply(console, [msg, ...args]);
  };
};

// Set up Axios global error handling
const setupAxiosInterceptors = () => {
  // Add a request interceptor
  axios.interceptors.request.use(
    config => config,
    error => Promise.reject(error)
  );

  // Add a response interceptor
  axios.interceptors.response.use(
    response => response,
    error => {
      // Handle network errors gracefully
      if (error.code === 'ERR_NETWORK' || !error.response) {
        console.error('Network connection error, please check if the API server is running');
      }
      
      // Don't log aborted requests as errors
      if (error.name === 'AbortError' || error.code === 'ERR_CANCELED') {
        return Promise.reject(error);
      }
      
      return Promise.reject(error);
    }
  );
};

// Call the functions to set up error handling
suppressResizeObserverErrors();
setupAxiosInterceptors();

// TSP Route component with TspProvider
const TspRoute = () => (
  <TspProvider>
    <TspPage />
  </TspProvider>
);

// VRP Route component with VrpProvider
const VrpRoute = () => (
  <VrpProvider>
    <VrpPage />
  </VrpProvider>
);

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage/>} />
          <Route path="/vrp" element={<VrpRoute/>} />
          <Route path="/tsp" element={<TspRoute/>} />
          <Route path="/tp" element={<NotAvailablePage/>} />
          <Route path="/multi-modal" element={<NotAvailablePage/>} />
          <Route path="/lab" element={
            <ErrorBoundary>
              <LabPage/>
            </ErrorBoundary>
          } />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<NotAvailablePage title="Login/Sign Up" message="User authentication coming soon." />} />
          <Route path="/simulations" element={<SimulationsPage />} />
          <Route path="*" element={<NotAvailablePage/>} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
