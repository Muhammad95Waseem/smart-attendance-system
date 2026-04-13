"""
routes/attendance.py
---------------------
Endpoints for querying attendance records.

GET /attendance            → all records (with optional filters)
GET /attendance/today      → today's attendance summary
"""

import logging
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from datetime import date

from database.db import get_db
from models.schemas import AttendanceResponse
from services.attendance_service import get_attendance_logs, get_today_present_ids
from database.db import Student

router = APIRouter(prefix="/attendance", tags=["Attendance"])
logger = logging.getLogger(__name__)


@router.get("/", response_model=list[AttendanceResponse])
def list_attendance(
    student_id: str | None = Query(None, description="Filter by student ID string"),
    date_filter: str | None = Query(None, description="Filter by date (YYYY-MM-DD)"),
    db: Session = Depends(get_db),
):
    """
    Return all attendance records, optionally filtered by student ID or date.
    Results are sorted newest-first.
    """
    records = get_attendance_logs(db, student_id=student_id, date_filter=date_filter)
    return records


@router.get("/today")
def today_summary(db: Session = Depends(get_db)):
    """
    Return a summary of today's attendance:
    - Total registered students
    - Number present today
    - List of students present
    """
    today = date.today()
    present_ids = get_today_present_ids(db)
    all_students = db.query(Student).all()

    present_students = [s for s in all_students if s.id in present_ids]
    absent_students = [s for s in all_students if s.id not in present_ids]

    return {
        "date": today.isoformat(),
        "total_registered": len(all_students),
        "total_present": len(present_students),
        "total_absent": len(absent_students),
        "present": [{"name": s.name, "student_id": s.student_id} for s in present_students],
        "absent": [{"name": s.name, "student_id": s.student_id} for s in absent_students],
    }
