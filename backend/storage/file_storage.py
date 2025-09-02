"""
File Storage Service
Provides persistent storage for route solutions using a file-based system.
Supports both TSP and VRP solutions with separate storage for user-defined and system-generated routes.
"""

import json
import os
from typing import Dict, List, Optional
from datetime import datetime
from .models import PathRecord

class FilePathStorage:
    """
    File-based Storage Manager
    
    Provides persistent storage for route solutions using JSON files.
    Maintains separate storage for:
    - TSP (Traveling Salesman Problem) solutions
    - VRP (Vehicle Routing Problem) solutions
    - User-defined routes vs. System-generated routes
    - Group-based organization of related routes
    """
    STORAGE_DIR = "../data"
    
    # Storage file paths
    TSP_USER_PATH_FILE = "tsp_user_path.json"
    TSP_SYSTEM_PATH_FILE = "tsp_system_path.json"
    TSP_GROUP_INDEX_FILE = "tsp_groups_index.json"
    
    # VRP files updated to new permanent storage format
    VRP_USER_PATH_FILE = "vrp_custom_permanent.json"
    VRP_SYSTEM_PATH_FILE = "vrp_auto_permanent.json" 
    VRP_GROUP_INDEX_FILE = "vrp_groups_index.json"
    
    @classmethod
    def _ensure_dir(cls):
        """Creates the storage directory if it doesn't exist"""
        os.makedirs(cls.STORAGE_DIR, exist_ok=True)
    
    @classmethod
    def _get_file_names(cls, module: str) -> tuple:
        """Returns the appropriate storage files based on the routing type (TSP/VRP)"""
        if module == "vrp":
            return (cls.VRP_SYSTEM_PATH_FILE, cls.VRP_USER_PATH_FILE, cls.VRP_GROUP_INDEX_FILE)
        else:  
            return (cls.TSP_SYSTEM_PATH_FILE, cls.TSP_USER_PATH_FILE, cls.TSP_GROUP_INDEX_FILE)

    @classmethod
    def _path_to_dict(cls, record: PathRecord) -> dict:
        """Converts a route record to a storable dictionary format"""
        data = record.dict()
        data["created_at"] = data["created_at"].isoformat()
        return data
    
    @classmethod
    def _dict_to_path(cls, data: dict) -> PathRecord:
        """Converts stored dictionary data back to a route record"""
        if isinstance(data["created_at"], str):
            data["created_at"] = datetime.fromisoformat(data["created_at"])
        return PathRecord(**data)

    @classmethod
    def save_path(cls, record: PathRecord) -> str:
        """
        Saves a route solution to storage.
        
        Args:
            record: The route solution to save
            
        Returns:
            str: The unique identifier of the saved route
        """
        cls._ensure_dir()
        
        system_file, user_file, _ = cls._get_file_names(record.module)
        file_name = system_file if record.path_type == "system" else user_file
        file_path = os.path.join(cls.STORAGE_DIR, file_name)
        
        try:
            with open(file_path, "r") as f:
                data = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            data = {"paths": {}}
        
        data["paths"][record.id] = cls._path_to_dict(record)
        data["last_updated"] = datetime.now().isoformat()
        
        with open(file_path, "w") as f:
            json.dump(data, f, indent=2)
        
        cls._update_group_index(record.group_id, record.id, record.module)
            
        return record.id
    
    @classmethod
    def get_path(cls, path_id: str) -> Optional[PathRecord]:
        """
        Retrieves a route solution by its ID.
        
        Args:
            path_id: The unique identifier of the route
            
        Returns:
            PathRecord: The route solution if found, None otherwise
        """
        for module in ["tsp", "vrp"]:
            system_file, user_file, _ = cls._get_file_names(module)
            
            system_path = os.path.join(cls.STORAGE_DIR, system_file)
            record = cls._get_path_from_file(path_id, system_path)
            if record:
                return record
                
            user_path = os.path.join(cls.STORAGE_DIR, user_file)
            record = cls._get_path_from_file(path_id, user_path)
            if record:
                return record
                
        return None

    @classmethod
    def delete_path(cls, path_id: str) -> bool:
        """
        Deletes a route solution from storage.
        
        Args:
            path_id: The unique identifier of the route to delete
            
        Returns:
            bool: True if the route was deleted, False if not found
        """
        deleted = False
        
        record = cls.get_path(path_id)
        if not record:
            return False
            
        module = record.module
        system_file, user_file, _ = cls._get_file_names(module)
        
        system_path = os.path.join(cls.STORAGE_DIR, system_file)
        if os.path.exists(system_path):
            try:
                with open(system_path, "r") as f:
                    data = json.load(f)
                    
                if path_id in data.get("paths", {}):
                    group_id = data["paths"][path_id]["group_id"]
                    del data["paths"][path_id]
                    data["last_updated"] = datetime.now().isoformat()
                    
                    with open(system_path, "w") as f:
                        json.dump(data, f, indent=2)
                        
                    cls._remove_from_group_index(group_id, path_id, module)
                    deleted = True
            except (FileNotFoundError, json.JSONDecodeError, KeyError) as e:
                print(f"Error deleting route from system storage: {str(e)}")
        
        if not deleted:
            user_path = os.path.join(cls.STORAGE_DIR, user_file)
            if os.path.exists(user_path):
                try:
                    with open(user_path, "r") as f:
                        data = json.load(f)
                        
                    if path_id in data.get("paths", {}):
                        group_id = data["paths"][path_id]["group_id"]
                        del data["paths"][path_id]
                        data["last_updated"] = datetime.now().isoformat()
                        
                        with open(user_path, "w") as f:
                            json.dump(data, f, indent=2)
                            
                        cls._remove_from_group_index(group_id, path_id, module)
                        deleted = True
                except (FileNotFoundError, json.JSONDecodeError, KeyError) as e:
                    print(f"Error deleting route from user storage: {str(e)}")
                    
        return deleted

    @classmethod
    def get_paths_by_group(cls, group_id: str, module: str = "tsp") -> List[PathRecord]:
        """
        Retrieves all route solutions belonging to a group.
        
        Args:
            group_id: The group identifier
            module: The routing type ('tsp' or 'vrp')
            
        Returns:
            List[PathRecord]: List of route solutions in the group
        """
        _, _, index_file = cls._get_file_names(module)
        index_path = os.path.join(cls.STORAGE_DIR, index_file)
        records = []
        
        try:
            with open(index_path, "r") as f:
                groups_data = json.load(f)
                
            if group_id in groups_data:
                record_ids = groups_data[group_id]
                for record_id in record_ids:
                    record = cls.get_path(record_id)
                    if record:
                        records.append(record)
                        
        except (FileNotFoundError, json.JSONDecodeError):
            pass
                
        return records

    @classmethod
    def delete_group(cls, group_id: str, module: str = "tsp") -> int:
        """
        Deletes all route solutions in a group.
        
        Args:
            group_id: The group identifier
            module: The routing type ('tsp' or 'vrp')
            
        Returns:
            int: Number of routes deleted
        """
        records = cls.get_paths_by_group(group_id, module)
        deleted_count = 0
        
        for record in records:
            if cls.delete_path(record.id):
                deleted_count += 1
                
        return deleted_count

    @classmethod
    def _get_path_from_file(cls, path_id: str, file_path: str) -> Optional[PathRecord]:
        """Retrieves a route solution from a specific storage file"""
        try:
            with open(file_path, "r") as f:
                data = json.load(f)
                
            if path_id in data.get("paths", {}):
                return cls._dict_to_path(data["paths"][path_id])
                
        except (FileNotFoundError, json.JSONDecodeError):
            pass
            
        return None

    @classmethod
    def _update_group_index(cls, group_id: str, path_id: str, module: str = "tsp"):
        """Updates the group index with a new route solution"""
        _, _, index_file = cls._get_file_names(module)
        index_path = os.path.join(cls.STORAGE_DIR, index_file)
        
        try:
            with open(index_path, "r") as f:
                groups_data = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            groups_data = {}
            
        if group_id not in groups_data:
            groups_data[group_id] = []
            
        if path_id not in groups_data[group_id]:
            groups_data[group_id].append(path_id)
            
        with open(index_path, "w") as f:
            json.dump(groups_data, f, indent=2)

    @classmethod
    def _remove_from_group_index(cls, group_id: str, path_id: str, module: str = "tsp"):
        """Remove record from group index"""
        _, _, index_file = cls._get_file_names(module)
        index_path = os.path.join(cls.STORAGE_DIR, index_file)
        
        try:
            with open(index_path, "r") as f:
                groups_data = json.load(f)
                
            if group_id in groups_data and path_id in groups_data[group_id]:
                groups_data[group_id].remove(path_id)
                
                # If group is empty, delete group
                if not groups_data[group_id]:
                    del groups_data[group_id]
                    
                with open(index_path, "w") as f:
                    json.dump(groups_data, f, indent=2)
                    
        except (FileNotFoundError, json.JSONDecodeError):
            pass 