"""
Development Environment Settings
Configures the system for development and testing purposes.
Enables additional features to assist with development and debugging.
"""

from .settings import Settings

class DevelopmentSettings(Settings):
    """
    Development Mode Configuration
    
    Features:
    - Enhanced Debugging: Detailed error information
    - Auto-Reload: Automatic updates during development
    - Test Endpoints: Additional testing capabilities
    """
    # Development Features
    DEBUG: bool = True
    RELOAD: bool = True
    
    # Testing Support
    ENABLE_DEBUG_ENDPOINTS: bool = True
    
    class Config:
        env_prefix = "DEV_"  # Development environment variables


# Use development configuration
settings = DevelopmentSettings() 