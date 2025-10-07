# backend/models/MTO/router.py
from fastapi import APIRouter

# NOTE: your file defines `mto_router`, not `router`
from .routers.mto_router import mto_router
from .routers.mto_multimode_router import router as mto_multimode_router

router = APIRouter()
router.include_router(mto_router, prefix="")              # existing MTO endpoints (/mto/solve, etc.)
router.include_router(mto_multimode_router, prefix="")    # new /mto/solve-mm endpoint

__all__ = ["router"]
