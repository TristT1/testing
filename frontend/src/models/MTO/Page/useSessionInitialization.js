import { useEffect, useState } from 'react';
import { 
  getSessionPaths, 
  cleanupMtoSession,
  loadSessionPaths
} from '../Services';

/**
 * Custom Hook for handling VRP session initialization
 * 
 * @param {Function} setAutoPath - Function to set auto path
 * @param {Function} setCustomPath - Function to set custom path
 * @param {Object} prevAutoPathRef - Reference to previous auto path
 * @param {Object} prevCustomPathRef - Reference to previous custom path
 * @returns {Object} Contains loading state
 */
export default function useSessionInitialization(
  setAutoPath, 
  setCustomPath, 
  prevAutoPathRef, 
  prevCustomPathRef
) {
  const [isLoading, setIsLoading] = useState(false);

  // Clear session data and group index files on page load - only execute once when component mounts
  useEffect(() => {
    const initializeSession = async () => {
      try {
        // Clean up session data and backend group data
        await cleanupMtoSession();
        
        // Then load session data (if any)
        setIsLoading(true);
        const sessionData = await getSessionPaths();
        
        // Use service to load path data
        loadSessionPaths(
          sessionData, 
          setAutoPath, 
          setCustomPath, 
          prevAutoPathRef, 
          prevCustomPathRef
        );
      } catch (error) {
        console.error('Failed to initialize session:', error);
        // If loading fails, clear paths
        setAutoPath([]);
        setCustomPath([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    initializeSession();
  }, [setAutoPath, setCustomPath, prevAutoPathRef, prevCustomPathRef]);

  return { isLoading };
} 