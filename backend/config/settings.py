"""
Application Settings Module
This module defines the base configuration class for the application,
containing all environment-shared configuration items.
"""

from pydantic_settings import BaseSettings
from typing import List, Optional
import os


class Settings(BaseSettings):
    """
    Base configuration class for the application.
    Contains all configuration items shared across environments.
    """
    # Application basic information
    APP_NAME: str = "LogiSim API"
    DEBUG: bool = False
    API_PREFIX: str = "/api"
    RELOAD: bool = False
    
    # Server settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # CORS settings
    CORS_ORIGINS: List[str] = ["*"]
    
    # Database settings (to be added in the future)
    DATABASE_URL: Optional[str] = None
    
    # TSP algorithm settings
    TSP_DEFAULT_ALGORITHM: str = "nearest_neighbor"
    TSP_AVERAGE_SPEED: float = 40.0  # km/h
    
    # VRP algorithm settings
    VRP_DEFAULT_ALGORITHM: str = "capacitated_savings"  # Use capacitated savings algorithm as default VRP algorithm
    VRP_AVERAGE_SPEED: float = 40.0  # km/h
    VRP_DEFAULT_CAPACITY: float = 100.0  # Default vehicle capacity
    VRP_DEFAULT_VEHICLES: int = 3  # Default number of vehicles
    
    # Storage settings
    STORAGE_DIRECTORY: str = "./storage"
    SESSION_EXPIRE_DAYS: int = 7
    
    # External service settings
    MAPBOX_API_KEY: Optional[str] = None
    
    class Config:
        # Allow loading from environment variables
        env_file = ".env"
        env_file_encoding = "utf-8" 