"""
database/db.py
--------------
Initializes SQLite database and provides session management.
Defines ORM models for Students and Attendance tables.
"""

import os
from sqlalchemy import create_engine, Column, Integer, String, Date, Time, ForeignKey, UniqueConstraint
from sqlalchemy.orm import sessionmaker, declarative_base, relationship
from datetime import date, time

# ── Config ────────────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "attendance.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},  # Required for SQLite + FastAPI
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ── ORM Models ────────────────────────────────────────────────────────────────

class Student(Base):
    """Represents a registered student with their face image path."""
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    student_id = Column(String(50), unique=True, nullable=False, index=True)
    image_path = Column(String(255), nullable=False)

    # Relationship: one student → many attendance records
    attendance_records = relationship("Attendance", back_populates="student", cascade="all, delete")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "student_id": self.student_id,
            "image_path": self.image_path,
        }


class Attendance(Base):
    """Records a single attendance event (once per student per day)."""
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=False)

    # Enforce: one attendance record per student per day
    __table_args__ = (
        UniqueConstraint("student_id", "date", name="uq_student_date"),
    )

    student = relationship("Student", back_populates="attendance_records")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "student_id": self.student_id,
            "student_name": self.student.name if self.student else "Unknown",
            "date": self.date.isoformat(),
            "time": self.time.strftime("%H:%M:%S"),
        }


# ── Helpers ───────────────────────────────────────────────────────────────────

def get_db():
    """
    FastAPI dependency that yields a database session.
    Ensures the session is always closed after the request.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables if they don't exist yet. Called once at startup."""
    Base.metadata.create_all(bind=engine)
    print(f"✅ Database initialized at: {DB_PATH}")
