import { useState, useCallback } from 'react';
import { calculateShortestPath } from '../services/api';
import { validateParameters } from '../algorithms';

/**
 * Custom hook for managing algorithm execution
 * 
 * Provides:
 * - Algorithm execution with validation
 * - Loading states
 * - Error handling
 * - Result management
 */
export const useAlgorithm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isStepByStep, setIsStepByStep] = useState(false);

  /**
   * Execute algorithm with given parameters
   */
  const runAlgorithm = useCallback(async (algorithmId, nodes, edges, start, end) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setCurrentStep(0);

    try {
      // Validate parameters
      const validation = validateParameters(nodes, edges, start, end);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // Execute algorithm via backend API
      const requestData = {
        nodes: nodes,
        edges: edges,
        start: start,
        end: end,
        algorithm: algorithmId
      };
      
      const algorithmResult = await calculateShortestPath(requestData);
      
      setResult(algorithmResult);
      return algorithmResult;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Execute algorithm step by step
   */
  const runStepByStep = useCallback(async (algorithmId, nodes, edges, start, end) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setCurrentStep(0);
    setIsStepByStep(true);

    try {
      // Validate parameters
      const validation = validateParameters(nodes, edges, start, end);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // Execute algorithm via backend API
      const requestData = {
        nodes: nodes,
        edges: edges,
        start: start,
        end: end,
        algorithm: algorithmId
      };
      
      const algorithmResult = await calculateShortestPath(requestData);
      
      setResult(algorithmResult);
      return algorithmResult;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Go to next step in step-by-step execution
   */
  const nextStep = useCallback(() => {
    if (result && result.steps && currentStep < result.steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  }, [result, currentStep]);

  /**
   * Go to previous step in step-by-step execution
   */
  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  /**
   * Go to specific step
   */
  const goToStep = useCallback((stepIndex) => {
    if (result && result.steps && stepIndex >= 0 && stepIndex < result.steps.length) {
      setCurrentStep(stepIndex);
    }
  }, [result]);

  /**
   * Reset algorithm state
   */
  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setResult(null);
    setCurrentStep(0);
    setIsStepByStep(false);
  }, []);

  /**
   * Get current step data
   */
  const getCurrentStep = useCallback(() => {
    if (result && result.steps && result.steps[currentStep]) {
      return result.steps[currentStep];
    }
    return null;
  }, [result, currentStep]);

  /**
   * Get current path based on step
   */
  const getCurrentPath = useCallback(() => {
    if (!result || !result.steps) return [];
    
    const step = getCurrentStep();
    if (!step) return [];
    
    // For step-by-step visualization, we can show partial paths
    // This is a simplified version - in a full implementation,
    // you might want to track the actual path at each step
    return result.path;
  }, [result, getCurrentStep]);

  return {
    // State
    isLoading,
    error,
    result,
    currentStep,
    isStepByStep,
    
    // Actions
    runAlgorithm,
    runStepByStep,
    nextStep,
    previousStep,
    goToStep,
    reset,
    
    // Computed values
    getCurrentStep,
    getCurrentPath,
    
    // Helper properties
    totalSteps: result?.steps?.length || 0,
    hasNextStep: result?.steps && currentStep < result.steps.length - 1,
    hasPreviousStep: currentStep > 0,
    isComplete: result?.success || false
  };
};

export default useAlgorithm;

