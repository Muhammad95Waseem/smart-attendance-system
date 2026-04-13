"""
routes/recognition.py
---------------------
Endpoint for real-time face recognition.

POST /recognize → process a frame and return identity + attendance status
"""

import logging
from fastapi import APIRouter, Depends, Body
from sqlalchemy.orm import Session

from database.db import get_db, Student
from models.schemas import RecognitionResult
from services.face_service import decode_base64_image, recognize_face, detect_face_in_image
from services.attendance_service import mark_attendance

router = APIRouter(tags=["Recognition"])
logger = logging.getLogger(__name__)


@router.post("/recognize", response_model=RecognitionResult)
def recognize_and_mark(
    image: str = Body(..., embed=True, description="Base64-encoded camera frame"),
    db: Session = Depends(get_db),
):
    """
    Main attendance pipeline:
    1. Decode the incoming base64 image frame.
    2. Check whether a face is visible at all.
    3. Load all registered student images for comparison.
    4. Run DeepFace verification against each registered student.
    5. If a match is found, mark attendance (once per day).
    6. Return the recognition result with confidence and status.
    """

    # ── Step 1: Decode image ──────────────────────────────────────────────────
    try:
        probe_img = decode_base64_image(image)
    except ValueError as e:
        logger.warning(f"Image decode failed: {e}")
        return RecognitionResult(
            recognized=False,
            status="Unknown",
            message=f"Invalid image: {e}",
        )

    # ── Step 2: Face presence check ───────────────────────────────────────────
    if not detect_face_in_image(probe_img):
        return RecognitionResult(
            recognized=False,
            status="Unknown",
            message="No face detected in the frame",
        )

    # ── Step 3: Load registered students ─────────────────────────────────────
    students = db.query(Student).all()
    if not students:
        return RecognitionResult(
            recognized=False,
            status="Unknown",
            message="No students registered yet",
        )

    registered = [{"student": s, "image_path": s.image_path} for s in students]

    # ── Step 4: Face recognition ──────────────────────────────────────────────
    match = recognize_face(probe_img, registered)

    if not match:
        return RecognitionResult(
            recognized=False,
            status="Unknown",
            message="Face not recognized",
        )

    matched_student = match["student"]
    confidence = match["confidence"]

    # ── Step 5: Mark attendance ───────────────────────────────────────────────
    attendance_result = mark_attendance(db, matched_student)

    # ── Step 6: Build response ────────────────────────────────────────────────
    if attendance_result["marked"]:
        status = "Present"
        message = f"Welcome, {matched_student.name}! Attendance marked."
    else:
        status = "Already Marked"
        message = f"{matched_student.name} — already marked present today."

    return RecognitionResult(
        recognized=True,
        name=matched_student.name,
        student_id=matched_student.student_id,
        confidence=confidence,
        status=status,
        message=message,
    )
