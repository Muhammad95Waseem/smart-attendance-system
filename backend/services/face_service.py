"""
services/face_service.py
------------------------
Core ML service for face detection, embedding extraction,
and identity verification using DeepFace.

DeepFace is loaded once at module import to avoid per-request overhead.
"""

import os
import base64
import logging
import numpy as np
from io import BytesIO
from PIL import Image, UnidentifiedImageError

logger = logging.getLogger(__name__)

# ── DeepFace lazy-load singleton ──────────────────────────────────────────────
# We import DeepFace at module level so TF/Keras models are compiled once.
try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
    logger.info("✅ DeepFace loaded successfully")
except ImportError as e:
    DEEPFACE_AVAILABLE = False
    logger.warning(f"⚠️  DeepFace not available: {e}")

# Recognition model & thresholds
MODEL_NAME = "Facenet"          # Fast, accurate; alternatives: VGG-Face, ArcFace
DETECTOR_BACKEND = "opencv"     # Fast; alternatives: retinaface, mtcnn
SIMILARITY_THRESHOLD = 0.40     # Cosine distance — lower = stricter match

# Max image dimensions to keep inference fast
MAX_IMAGE_SIZE = (640, 480)


# ── Image Utilities ───────────────────────────────────────────────────────────

def decode_base64_image(b64_string: str) -> np.ndarray:
    """
    Decode a base64-encoded image string into a NumPy RGB array.
    Strips the data-URL prefix (e.g., 'data:image/jpeg;base64,...') if present.

    Raises:
        ValueError: if the string cannot be decoded or is not a valid image.
    """
    if not b64_string:
        raise ValueError("Empty image data received")

    # Strip the data-URL prefix if present
    if "," in b64_string:
        b64_string = b64_string.split(",", 1)[1]

    try:
        image_bytes = base64.b64decode(b64_string)
    except Exception:
        raise ValueError("Invalid base64 encoding")

    try:
        pil_image = Image.open(BytesIO(image_bytes)).convert("RGB")
    except UnidentifiedImageError:
        raise ValueError("Cannot identify image format")

    # Resize to cap processing cost
    pil_image.thumbnail(MAX_IMAGE_SIZE, Image.LANCZOS)

    return np.array(pil_image)


def save_image_from_base64(b64_string: str, save_path: str) -> str:
    """
    Decode a base64 image and persist it to disk at `save_path`.

    Returns:
        The absolute path where the image was saved.
    Raises:
        ValueError: on invalid image data.
        IOError: if the file cannot be written.
    """
    img_array = decode_base64_image(b64_string)
    pil_image = Image.fromarray(img_array)

    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    pil_image.save(save_path, format="JPEG", quality=95)

    return save_path


# ── Face Detection ────────────────────────────────────────────────────────────

def detect_face_in_image(img_array: np.ndarray) -> bool:
    """
    Check whether at least one face is detectable in the image.

    Returns:
        True if a face is found, False otherwise.
    """
    if not DEEPFACE_AVAILABLE:
        logger.warning("DeepFace unavailable — skipping face detection check")
        return True  # Optimistic fallback in dev mode

    try:
        DeepFace.extract_faces(
            img_path=img_array,
            detector_backend=DETECTOR_BACKEND,
            enforce_detection=True,
        )
        return True
    except Exception:
        return False


# ── Recognition ───────────────────────────────────────────────────────────────

def recognize_face(probe_img: np.ndarray, registered_image_paths: list[dict]) -> dict | None:
    """
    Compare a probe face against all registered student images and return
    the best match if it falls within the similarity threshold.

    Args:
        probe_img:             NumPy RGB array of the frame to identify.
        registered_image_paths: List of dicts with keys 'student' (ORM object)
                                 and 'image_path' (str).

    Returns:
        dict with keys {student, distance, confidence} for the best match,
        or None if no match found.
    """
    if not DEEPFACE_AVAILABLE:
        return None

    if not registered_image_paths:
        return None

    best_match = None
    best_distance = float("inf")

    for entry in registered_image_paths:
        image_path = entry["image_path"]
        student = entry["student"]

        # Skip if stored image no longer exists on disk
        if not os.path.isfile(image_path):
            logger.warning(f"Registered image missing: {image_path}")
            continue

        try:
            result = DeepFace.verify(
                img1_path=probe_img,
                img2_path=image_path,
                model_name=MODEL_NAME,
                detector_backend=DETECTOR_BACKEND,
                enforce_detection=False,  # Don't crash if no face; return high distance
                distance_metric="cosine",
            )

            distance = result.get("distance", 1.0)

            if distance < best_distance:
                best_distance = distance
                best_match = {
                    "student": student,
                    "distance": distance,
                    # Convert cosine distance → confidence score (0–1, higher = better)
                    "confidence": round(max(0.0, 1.0 - distance), 4),
                }

        except Exception as e:
            logger.debug(f"DeepFace verify error for student {student.name}: {e}")
            continue

    # Only accept match if it's within threshold
    if best_match and best_distance <= SIMILARITY_THRESHOLD:
        return best_match

    return None
