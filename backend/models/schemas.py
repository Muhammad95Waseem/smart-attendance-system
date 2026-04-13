"""
models/schemas.py
-----------------
Pydantic schemas used for request validation and API response serialization.
"""

from pydantic import BaseModel, Field
from typing import Optional


# ── Student Schemas ───────────────────────────────────────────────────────────

class StudentBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="Full name of the student")
    student_id: str = Field(..., min_length=1, max_length=50, description="Unique student ID")


class StudentResponse(StudentBase):
    id: int
    image_path: str

    model_config = {"from_attributes": True}


# ── Attendance Schemas ────────────────────────────────────────────────────────

class AttendanceResponse(BaseModel):
    id: int
    student_id: int
    student_name: str
    date: str
    time: str

    model_config = {"from_attributes": True}


# ── Recognition Schemas ───────────────────────────────────────────────────────

class RecognitionResult(BaseModel):
    """Returned by POST /recognize"""
    recognized: bool
    name: Optional[str] = None
    student_id: Optional[str] = None
    confidence: Optional[float] = None        # 0.0 – 1.0 (higher = more similar)
    status: str = "Unknown"                   # "Present" | "Already Marked" | "Unknown"
    message: str = ""


# ── Generic Responses ─────────────────────────────────────────────────────────

class MessageResponse(BaseModel):
    message: str
    success: bool = True
