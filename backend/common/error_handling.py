# Basic error handling middleware

from fastapi import Request
from fastapi.responses import JSONResponse
import logging
from typing import Callable, Awaitable

logger = logging.getLogger(__name__)

async def error_handler_middleware(request: Request, call_next: Callable[[Request], Awaitable]):
    try:
        return await call_next(request)
    except Exception as e:
        # Log the error for debugging
        logger.error(f"Something went wrong: {str(e)}", exc_info=True)
        
        # Figure out what kind of error this is
        if isinstance(e, ValueError):
            status_code = 400
            error_msg = "Input doesn't look right"
        elif isinstance(e, FileNotFoundError):
            status_code = 404
            error_msg = "Couldn't find what you're looking for"
        else:
            status_code = 500
            error_msg = "Server had a problem"
        
        return JSONResponse(
            status_code=status_code,
            content={
                "success": False,
                "error": error_msg,
                "details": str(e)
            }
        ) 