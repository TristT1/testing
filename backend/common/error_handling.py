"""
Error Management Service
Ensures graceful handling of unexpected situations and provides clear feedback to users.
Maintains system stability while delivering helpful error information.
"""

from fastapi import Request
from fastapi.responses import JSONResponse
import logging
from typing import Callable, Awaitable

# Configure logging
logger = logging.getLogger(__name__)

async def error_handler_middleware(request: Request, call_next: Callable[[Request], Awaitable]):
    """
    Provides graceful error handling and user-friendly error messages.
    
    Features:
    - Catches unexpected errors and prevents system crashes
    - Provides clear and helpful error messages
    - Maintains detailed error logs for support
    - Returns consistent error response format
    
    Response Format:
    {
        "success": false,
        "error": "Error type description",
        "details": "Detailed error message"
    }
    """
    try:
        return await call_next(request)
    except Exception as e:
        # Log the error
        logger.error(f"Unexpected error occurred: {str(e)}", exc_info=True)
        
        # Determine user-friendly error message
        status_code = 500
        error_type = "System Error"
        
        if isinstance(e, ValueError):
            status_code = 400
            error_type = "Invalid Input"
        
        # Return standardized error response
        return JSONResponse(
            status_code=status_code,
            content={
                "success": False,
                "error": error_type,
                "details": str(e)
            }
        ) 