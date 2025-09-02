"""
Service Quality Management
Coordinates various service quality features to ensure optimal user experience.
"""

from fastapi import FastAPI
from .error_handling import error_handler_middleware
from .logging import logging_middleware

def add_middlewares(app: FastAPI):
    """
    Activates service quality features:
    - Error Management: For graceful error handling
    - Performance Monitoring: For service optimization
    """
    # Enable error management
    app.middleware("http")(error_handler_middleware)
    
    # Enable performance monitoring
    app.middleware("http")(logging_middleware) 