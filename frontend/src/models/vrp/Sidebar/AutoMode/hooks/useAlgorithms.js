import { useState, useEffect } from 'react';
import axios from 'axios';
import { VRP_ALGORITHMS_API } from '../../../../../config';
import { DEFAULT_ALGORITHMS } from '../constants';

/**
 * Custom hook to load and manage algorithms data
 */
export const useAlgorithms = () => {
  const [algorithms, setAlgorithms] = useState(DEFAULT_ALGORITHMS);
  const [isLoadingAlgorithms, setLoadingAlgorithms] = useState(true);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('capacitated_savings');
  const [error, setError] = useState('');

  // Load algorithm data
  useEffect(() => {
    loadAlgorithms();
  }, []);

  // Load algorithm data from API
  const loadAlgorithms = async () => {
    try {
      setLoadingAlgorithms(true);
      setError('');
      
      const response = await axios.get(VRP_ALGORITHMS_API);
      if (response.data.success) {
        // Use VRP specific algorithm list
        const vrpAlgorithms = response.data.data.vrp_algorithms || [];
        const allAlgorithms = response.data.data.all_algorithms || [];
        const algorithmsInfo = response.data.data.algorithms_info || {};
        
        // Prioritize VRP algorithms, use all algorithms if none available
        const availableAlgorithms = vrpAlgorithms.length > 0 ? vrpAlgorithms : allAlgorithms;
        
        // Filter algorithms, only keep those that support capacity constraints
        const capacityAlgorithms = availableAlgorithms.filter(algId => 
          algorithmsInfo[algId] && algorithmsInfo[algId].capacity_support === true
        );
        
        console.log('Available capacity-supporting algorithms:', capacityAlgorithms);
        
        // Convert to required format
        const formattedAlgorithms = {};
        for (const algId of capacityAlgorithms) {
          if (algorithmsInfo[algId]) {
            formattedAlgorithms[algId] = algorithmsInfo[algId];
          }
        }
        
        setAlgorithms(formattedAlgorithms);
        
        // Force select capacitated_savings as default algorithm if available
        if (capacityAlgorithms.includes('capacitated_savings')) {
          setSelectedAlgorithm('capacitated_savings');
          console.log('Setting capacitated_savings as default algorithm');
        } else if (capacityAlgorithms.length > 0) {
          // Fall back to first capacity algorithm
          const defaultAlgorithm = capacityAlgorithms[0];
          setSelectedAlgorithm(defaultAlgorithm);
          console.log(`Falling back to ${defaultAlgorithm} as default algorithm`);
        }
      }
    } catch (error) {
      console.error('Failed to load algorithm data:', error);
      setError('Failed to load algorithm data');
    } finally {
      setLoadingAlgorithms(false);
    }
  };

  // Handle algorithm selection change
  const handleAlgorithmChange = (e) => {
    setSelectedAlgorithm(e.target.value);
  };

  return {
    algorithms,
    isLoadingAlgorithms,
    selectedAlgorithm,
    setSelectedAlgorithm,
    handleAlgorithmChange,
    error,
    loadAlgorithms
  };
}; 