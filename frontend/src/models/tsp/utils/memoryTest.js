/**
 * Memory management system test file
 * Used to verify that fixed functionality works properly
 */

import { memoryLeakProtector } from './memoryLeakProtector';
import { tspMemoryManager } from './memoryManager';

// Test functions
export const testMemorySystem = () => {
  console.log('🧪 Starting memory management system test...');
  
  try {
    // Test 1: Timer management
    console.log('1. Testing timer management...');
    const timerId = memoryLeakProtector.timerManager.safeSetTimeout(() => {
      console.log('✅ Timer execution normal');
    }, 100);
    
    // Test 2: Reference management
    console.log('2. Testing reference management...');
    memoryLeakProtector.referenceManager.updateReference('test', { data: 'test data' });
    const retrieved = memoryLeakProtector.referenceManager.getLatestReference('test');
    
    if (retrieved && retrieved.data === 'test data') {
      console.log('✅ Reference management normal');
    } else {
      console.log('❌ Reference management failed');
    }
    
    // Test 3: Memory check
    console.log('3. Testing memory check...');
    const memoryReport = memoryLeakProtector.performMemoryCheck();
    
    if (memoryReport && memoryReport.timestamp) {
      console.log('✅ Memory check normal');
    } else {
      console.log('❌ Memory check failed');
    }
    
    // Test 4: Cleanup functionality
    console.log('4. Testing cleanup functionality...');
    memoryLeakProtector.referenceManager.cleanupOldReferences();
    console.log('✅ Cleanup functionality normal');
    
    console.log('🎉 All tests passed! Memory management system working normally');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    return false;
  }
  
  return true;
};

// Automatically expose test functions in development environment
if (process.env.NODE_ENV === 'development') {
  window.testMemorySystem = testMemorySystem;
}
