"""
File Storage Module
Provides file system-based storage functionality for path data.
This module handles the persistence of path records in JSON files.
"""

import json
import os
from typing import Dict, List, Optional
from datetime import datetime
from .models import PathRecord

class FilePathStorage:
    """
    File System Path Storage
    Manages the storage of path records in JSON files.
    Supports both TSP and VRP path data with separate storage files.
    """
    STORAGE_DIR = "../data"
    
    # Fixed filenames - TSP
    TSP_USER_PATH_FILE = "tsp_user_path.json"
    TSP_SYSTEM_PATH_FILE = "tsp_system_path.json"
    TSP_GROUP_INDEX_FILE = "tsp_groups.json"
    
    # Fixed filenames - VRP
    VRP_USER_PATH_FILE = "vrp_user_path.json"
    VRP_SYSTEM_PATH_FILE = "vrp_system_path.json"
    VRP_GROUP_INDEX_FILE = "vrp_groups.json"
    
    @classmethod
    def _ensure_dir(cls):
        """Ensure storage directory exists"""
        os.makedirs(cls.STORAGE_DIR, exist_ok=True)
    
    @classmethod
    def _path_to_dict(cls, record: PathRecord) -> dict:
        """Convert PathRecord to dictionary, handling datetime"""
        data = record.dict()
        data["created_at"] = data["created_at"].isoformat()
        return data
    
    @classmethod
    def _dict_to_path(cls, data: dict) -> PathRecord:
        """Convert dictionary to PathRecord, handling datetime"""
        if isinstance(data["created_at"], str):
            data["created_at"] = datetime.fromisoformat(data["created_at"])
        return PathRecord(**data)
        
    @classmethod
    def _get_file_names(cls, module: str) -> tuple:
        """Get corresponding filenames based on module type"""
        if module == "vrp":
            return (cls.VRP_SYSTEM_PATH_FILE, cls.VRP_USER_PATH_FILE, cls.VRP_GROUP_INDEX_FILE)
        else:  # Default to TSP
            return (cls.TSP_SYSTEM_PATH_FILE, cls.TSP_USER_PATH_FILE, cls.TSP_GROUP_INDEX_FILE)
    
    @classmethod
    def save_path(cls, record: PathRecord) -> str:
        """Save path record to fixed file"""
        cls._ensure_dir()
        
        # Select filename based on module type
        system_file, user_file, _ = cls._get_file_names(record.module)
        
        # Select file based on path type
        file_name = system_file if record.path_type == "system" else user_file
        file_path = os.path.join(cls.STORAGE_DIR, file_name)
        
        # Read existing data (if exists)
        try:
            with open(file_path, "r") as f:
                data = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            data = {"paths": {}}
        
        # Update or add record
        data["paths"][record.id] = cls._path_to_dict(record)
        data["last_updated"] = datetime.now().isoformat()
        
        # Write to file
        with open(file_path, "w") as f:
            json.dump(data, f, indent=2)
        
        # Update group index
        cls._update_group_index(record.group_id, record.id, record.module)
            
        return record.id
    
    @classmethod
    def _update_group_index(cls, group_id: str, path_id: str, module: str = "tsp"):
        """Update group index file"""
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
    def _get_path_from_file(cls, path_id: str, file_path: str) -> Optional[PathRecord]:
        """Get path record from specified file"""
        try:
            with open(file_path, "r") as f:
                data = json.load(f)
                
            if path_id in data.get("paths", {}):
                return cls._dict_to_path(data["paths"][path_id])
                
        except (FileNotFoundError, json.JSONDecodeError):
            pass
            
        return None
        
    @classmethod
    def get_path(cls, path_id: str) -> Optional[PathRecord]:
        """Get path record from fixed file, automatically detect module type"""
        # First try in TSP files
        for module in ["tsp", "vrp"]:
            system_file, user_file, _ = cls._get_file_names(module)
            
            # Check system path file
            system_path = os.path.join(cls.STORAGE_DIR, system_file)
            record = cls._get_path_from_file(path_id, system_path)
            if record:
                return record
                
            # Check user path file
            user_path = os.path.join(cls.STORAGE_DIR, user_file)
            record = cls._get_path_from_file(path_id, user_path)
            if record:
                return record
                
        return None
    
    @classmethod
    def get_paths_by_group(cls, group_id: str, module: str = "tsp") -> List[PathRecord]:
        """Get all path records for a group"""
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
    def delete_path(cls, path_id: str) -> bool:
        """Delete path record from fixed file, automatically detect module type"""
        deleted = False
        
        # Get path record to determine module type
        record = cls.get_path(path_id)
        if not record:
            return False
            
        module = record.module
        system_file, user_file, _ = cls._get_file_names(module)
        
        # Check and update system path file
        system_path = os.path.join(cls.STORAGE_DIR, system_file)
        if os.path.exists(system_path):
            try:
                with open(system_path, "r") as f:
                    data = json.load(f)
                    
                if path_id in data.get("paths", {}):
                    # Get group ID to update group index
                    group_id = data["paths"][path_id]["group_id"]
                    
                    # Delete record
                    del data["paths"][path_id]
                    data["last_updated"] = datetime.now().isoformat()
                    
                    with open(system_path, "w") as f:
                        json.dump(data, f, indent=2)
                        
                    # Remove from group index
                    cls._remove_from_group_index(group_id, path_id, module)
                    deleted = True
            except (FileNotFoundError, json.JSONDecodeError, KeyError) as e:
                print(f"Error updating system path file: {str(e)}")
        
        # Check and update user path file
        if not deleted:
            user_path = os.path.join(cls.STORAGE_DIR, user_file)
            if os.path.exists(user_path):
                try:
                    with open(user_path, "r") as f:
                        data = json.load(f)
                        
                    if path_id in data.get("paths", {}):
                        # Get group ID to update group index
                        group_id = data["paths"][path_id]["group_id"]
                        
                        # Delete record
                        del data["paths"][path_id]
                        data["last_updated"] = datetime.now().isoformat()
                        
                        with open(user_path, "w") as f:
                            json.dump(data, f, indent=2)
                            
                        # Remove from group index
                        cls._remove_from_group_index(group_id, path_id, module)
                        deleted = True
                except (FileNotFoundError, json.JSONDecodeError, KeyError) as e:
                    print(f"Error updating user path file: {str(e)}")
                    
        return deleted
    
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
            
    @classmethod
    def delete_group(cls, group_id: str, module: str = "tsp") -> int:
        """Delete all records for a group, return number of deleted records"""
        _, _, index_file = cls._get_file_names(module)
        index_path = os.path.join(cls.STORAGE_DIR, index_file)
        
        try:
            with open(index_path, "r") as f:
                groups_data = json.load(f)
                
            if group_id in groups_data:
                record_ids = groups_data[group_id]
                deleted_count = 0
                
                # Delete each record
                for record_id in record_ids:
                    if cls.delete_path(record_id):
                        deleted_count += 1
                        
                # Remove group from index
                del groups_data[group_id]
                with open(index_path, "w") as f:
                    json.dump(groups_data, f, indent=2)
                    
                return deleted_count
                
        except (FileNotFoundError, json.JSONDecodeError):
            pass
            
        return 0 