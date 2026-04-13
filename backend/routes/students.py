"""
routes/students.py
------------------
Endpoints for student registration and retrieval.

POST /register  → register a new student with face image
GET  /students  → return all registered students
GET  /students/{student_id} → return a single student
"""

import os
import logging
from fastapi import APIRouter, Depends, HTTPException, Form, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from database.db import get_db, Student
from models.schemas import StudentResponse, MessageResponse
from services.face_service import (
    save_image_from_base64,
    detect_face_in_image,
    decode_base64_image,
)

router = APIRouter(prefix="/students", tags=["Students"])
logger = logging.getLogger(__name__)

# Directory where registered face images are persisted
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads", "registered")
os.makedirs(UPLOADS_DIR, exist_ok=True)


@router.post("/register", response_model=MessageResponse)
def register_student(
    name: str = Form(..., description="Full name of the student"),
    student_id: str = Form(..., description="Unique student ID"),
    image: str = Form(..., description="Base64-encoded face image"),
    db: Session = Depends(get_db),
):
    """
    Register a new student by storing their name, ID, and a face reference image.

    Steps:
    1. Validate that the student ID is not already taken.
    2. Decode and validate the provided face image.
    3. Ensure a face is detectable in the image.
    4. Save the image to disk.
    5. Persist the student record to the database.
    """
    # ── 1. Uniqueness check ───────────────────────────────────────────────────
    existing = db.query(Student).filter(Student.student_id == student_id).first()
    if existing:
        raise HTTPException(
            status_code=409,
            detail=f"Student with ID '{student_id}' is already registered",
        )

    # ── 2. Decode image ───────────────────────────────────────────────────────
    try:
        img_array = decode_base64_image(image)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=f"Invalid image: {e}")

    # ── 3. Face presence check ────────────────────────────────────────────────
    if not detect_face_in_image(img_array):
        raise HTTPException(
            status_code=422,
            detail="No face detected in the provided image. Please use a clear face photo.",
        )

    # ── 4. Persist image to disk ──────────────────────────────────────────────
    safe_sid = "".join(c for c in student_id if c.isalnum() or c in "-_")
    image_filename = f"{safe_sid}.jpg"
    image_path = os.path.join(UPLOADS_DIR, image_filename)

    try:
        save_image_from_base64(image, image_path)
    except Exception as e:
        logger.error(f"Failed to save image for {student_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to save student image")

    # ── 5. Insert DB record ───────────────────────────────────────────────────
    student = Student(
        name=name.strip(),
        student_id=student_id.strip(),
        image_path=image_path,
    )
    db.add(student)

    try:
        db.commit()
        db.refresh(student)
    except Exception as e:
        db.rollback()
        logger.error(f"DB insert failed for {student_id}: {e}")
        if os.path.exists(image_path):
            os.remove(image_path)
        raise HTTPException(status_code=500, detail="Database error during registration")

    logger.info(f"✅ Registered student: {name} ({student_id})")
    return MessageResponse(message=f"Student '{name}' registered successfully", success=True)


@router.get("/", response_model=list[StudentResponse])
def list_students(db: Session = Depends(get_db)):
    """Return all registered students ordered alphabetically by name."""
    students = db.query(Student).order_by(Student.name).all()
    return [s.to_dict() for s in students]


@router.get("/{student_id}", response_model=StudentResponse)
def get_student(student_id: str, db: Session = Depends(get_db)):
    """Fetch a single student by their student_id string."""
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student '{student_id}' not found")
    return student.to_dict()


@router.get("/image/{student_id}")
def get_student_image(student_id: str, db: Session = Depends(get_db)):
    """Serve the registered face image for a student."""
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student or not os.path.isfile(student.image_path):
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(student.image_path, media_type="image/jpeg")


@router.delete("/{student_id}", response_model=MessageResponse)
def delete_student(student_id: str, db: Session = Depends(get_db)):
    """Remove a student and all their attendance records."""
    student = db.query(Student).filter(Student.student_id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail=f"Student '{student_id}' not found")

    # Remove image file from disk
    if os.path.isfile(student.image_path):
        try:
            os.remove(student.image_path)
        except OSError as e:
            logger.warning(f"Could not delete image file: {e}")

    db.delete(student)
    db.commit()

    return MessageResponse(message=f"Student '{student.name}' deleted", success=True)
