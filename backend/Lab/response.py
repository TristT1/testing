"""
Laboratory Module Common Response Model
Defines unified API response format for the laboratory module.
This module provides standardized response structures for all laboratory endpoints.
"""

from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, Generic, TypeVar, List

T = TypeVar('T')


class LabResponse(BaseModel):
    """
    Unified response format for the laboratory module.
    Provides a consistent structure for all API responses.
    """
    success: bool = Field(..., description="Whether the request was successful")
    data: Optional[Dict[str, Any]] = Field(None, description="Response data")
    error: Optional[str] = Field(None, description="Error message")
    details: Optional[str] = Field(None, description="Detailed error information") 