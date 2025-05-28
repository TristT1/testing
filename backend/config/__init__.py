"""
Configuration Module
Loads different configuration settings based on environment variables.
This module serves as the entry point for configuration management,
dynamically loading the appropriate settings based on the current environment.
"""
import os
from .settings import Settings

# Determine environment
ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()

# Load configuration based on environment
if ENVIRONMENT == "production":
    from .production import ProductionSettings
    settings = ProductionSettings()
elif ENVIRONMENT == "development":
    from .development import DevelopmentSettings
    settings = DevelopmentSettings()
else:
    # Default configuration
    settings = Settings() 