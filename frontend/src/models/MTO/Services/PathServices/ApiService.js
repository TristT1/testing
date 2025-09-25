/**
 * Path API Service
 * Handles interactions with backend path APIs
 */
import axios from 'axios';
import { 
  PATHS_GET_API, 
  DELETE_PATH_API,
  USER_PATH_COST_API,
  COMPARE_PATHS_API,
} from '../../../../config';


export const getPathsByGroup = async (groupId, module = "mto") => {
  try {
    const response = await axios.get(`${PATHS_GET_API}/${groupId}?module=${module}`);
    return response.data?.success ? response.data.data : [];
  } catch (err) {
    console.log('No path history found for group', groupId);
    return []; // Just return empty array if no paths found
  }
};

export const saveUserPath = async (groupId, path, distance, metadata = {}) => {
  const requestData = {
    group_id: groupId,
    path: path,
    distance: distance,
    module: "vrp",
    metadata: metadata
  };
  
  try {
    const response = await axios.post(USER_PATH_COST_API, requestData);
    
    if (!response.data.success) {
      throw new Error(`Save failed: ${response.data.error}`);
    }
    
    return response.data.data;
  } catch (error) {
    console.error(`Couldn't save path for group ${groupId}:`, error.message);
    throw error;
  }
};

export const deletePath = async (pathId) => {
  try {
    const response = await axios.delete(`${DELETE_PATH_API}/${pathId}`);
    
    if (response.data.success) {
      return true;
    } else {
      console.error('Error returned from delete path API:', response.data.error);
      throw new Error(response.data.error || 'Error deleting path');
    }
  } catch (error) {
    console.error('Error calling delete path API:', error);
    throw error;
  }
};

export const comparePathsById = async (groupId, userPathId, systemPathId, module = "vrp") => {
  try {
    const requestData = {
      group_id: groupId,
      user_path_id: userPathId,
      system_path_id: systemPathId,
      module: module
    };
    
    const response = await axios.post(COMPARE_PATHS_API, requestData);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from compare paths API:', response.data.error);
      throw new Error(response.data.error || 'Error comparing paths');
    }
  } catch (error) {
    console.error('Error calling compare paths API:', error);
    throw error;
  }
}; 