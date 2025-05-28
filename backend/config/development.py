"""
Development Environment Configuration Module
This module defines the development environment settings,
extending the base Settings class with development-specific configurations.
"""

from .settings import Settings

class DevelopmentSettings(Settings):
    """
    Development environment configuration class.
    Extends base Settings with development-specific settings.
    """
    # Development mode settings
    DEBUG: bool = True
    RELOAD: bool = True
    
    # Test data and debugging
    ENABLE_DEBUG_ENDPOINTS: bool = True
    
    class Config:
        env_prefix = "DEV_"  # Environment variable prefix


# Export development environment configuration
settings = DevelopmentSettings() 