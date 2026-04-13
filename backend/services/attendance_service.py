"""
services/attendance_service.py
-------------------------------
Business logic for marking and querying attendance records.
Enforces the one-attendance-per-student-per-day rule.
"""

import logging
from datetime import date, datetime, time
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database.db import Attendance, Student

logger = logging.getLogger(__name__)


def mark_attendance(db: Session, student: Student) -> dict:
    """
    Attempt to mark a student as present for today.

    Enforces the constraint: one record per student per day (via DB unique constraint).

    Args:
        db:      Active database session.
        student: The authenticated Student ORM object.

    Returns:
        dict with keys:
            - marked (bool): True if newly marked, False if already exists.
            - date (str): ISO date string.
            - time (str): HH:MM:SS string.
    """
    today = date.today()
    now = datetime.now().time()

    # Check if already marked today (fast path before trying INSERT)
    existing = (
        db.query(Attendance)
        .filter(Attendance.student_id == student.id, Attendance.date == today)
        .first()
    )

    if existing:
        logger.info(f"Attendance already marked for {student.name} on {today}")
        return {
            "marked": False,
            "date": today.isoformat(),
            "time": existing.time.strftime("%H:%M:%S"),
        }

    # Create new attendance record
    record = Attendance(student_id=student.id, date=today, time=now)
    db.add(record)

    try:
        db.commit()
        db.refresh(record)
        logger.info(f"✅ Attendance marked for {student.name} at {now} on {today}")
        return {
            "marked": True,
            "date": today.isoformat(),
            "time": record.time.strftime("%H:%M:%S"),
        }
    except IntegrityError:
        # Race condition: another request marked attendance in parallel
        db.rollback()
        logger.warning(f"Race condition: duplicate attendance for {student.name}")
        return {
            "marked": False,
            "date": today.isoformat(),
            "time": now.strftime("%H:%M:%S"),
        }


def get_attendance_logs(
    db: Session,
    student_id: str | None = None,
    date_filter: str | None = None,
) -> list[dict]:
    """
    Retrieve attendance records with optional filters.

    Args:
        db:           Active database session.
        student_id:   Filter by student.student_id string (optional).
        date_filter:  ISO date string YYYY-MM-DD (optional).

    Returns:
        List of attendance record dicts, newest first.
    """
    query = db.query(Attendance).join(Student)

    if student_id:
        query = query.filter(Student.student_id == student_id)

    if date_filter:
        try:
            filter_date = date.fromisoformat(date_filter)
            query = query.filter(Attendance.date == filter_date)
        except ValueError:
            logger.warning(f"Invalid date_filter format: {date_filter}")

    records = query.order_by(Attendance.date.desc(), Attendance.time.desc()).all()
    return [r.to_dict() for r in records]


def get_today_present_ids(db: Session) -> set[int]:
    """Return the set of student DB IDs already marked present today."""
    today = date.today()
    records = db.query(Attendance.student_id).filter(Attendance.date == today).all()
    return {r.student_id for r in records}
