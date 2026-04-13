/**
 * lib/api.ts
 * ----------
 * Centralized API client for all backend communication.
 * Uses environment variable NEXT_PUBLIC_API_URL to locate the backend.
 */

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Student {
  id: number;
  name: string;
  student_id: string;
  image_path: string;
}

export interface AttendanceRecord {
  id: number;
  student_id: number;
  student_name: string;
  date: string;
  time: string;
}

export interface RecognitionResult {
  recognized: boolean;
  name?: string;
  student_id?: string;
  confidence?: number;
  status: "Present" | "Already Marked" | "Unknown";
  message: string;
}

export interface TodaySummary {
  date: string;
  total_registered: number;
  total_present: number;
  total_absent: number;
  present: { name: string; student_id: string }[];
  absent: { name: string; student_id: string }[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {}
    throw new Error(detail);
  }

  return res.json();
}

// ── Student API ───────────────────────────────────────────────────────────────

/**
 * Fetch all registered students from the backend.
 */
export async function getStudents(): Promise<Student[]> {
  return apiFetch<Student[]>("/students/");
}

/**
 * Register a new student with their name, ID, and a base64 face image.
 */
export async function registerStudent(
  name: string,
  studentId: string,
  imageBase64: string
): Promise<{ message: string; success: boolean }> {
  const formData = new FormData();
  formData.append("name", name);
  formData.append("student_id", studentId);
  formData.append("image", imageBase64);

  const res = await fetch(`${BASE_URL}/students/register`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Registration failed (${res.status})`);
  }

  return res.json();
}

/**
 * Get the URL for a student's registered face image.
 */
export function getStudentImageUrl(studentId: string): string {
  return `${BASE_URL}/students/image/${studentId}`;
}

// ── Recognition API ───────────────────────────────────────────────────────────

/**
 * Send a base64-encoded camera frame to the recognition endpoint.
 * Returns the recognized identity and attendance status.
 */
export async function recognizeFace(
  imageBase64: string
): Promise<RecognitionResult> {
  return apiFetch<RecognitionResult>("/recognize", {
    method: "POST",
    body: JSON.stringify({ image: imageBase64 }),
  });
}

// ── Attendance API ────────────────────────────────────────────────────────────

/**
 * Fetch attendance records with optional filters.
 */
export async function getAttendance(filters?: {
  student_id?: string;
  date_filter?: string;
}): Promise<AttendanceRecord[]> {
  const params = new URLSearchParams();
  if (filters?.student_id) params.set("student_id", filters.student_id);
  if (filters?.date_filter) params.set("date_filter", filters.date_filter);

  const qs = params.toString();
  return apiFetch<AttendanceRecord[]>(`/attendance/${qs ? `?${qs}` : ""}`);
}

/**
 * Get today's attendance summary (present / absent counts).
 */
export async function getTodaySummary(): Promise<TodaySummary> {
  return apiFetch<TodaySummary>("/attendance/today");
}

// ── Camera Utilities ──────────────────────────────────────────────────────────

/**
 * captureFrame()
 * Grab a single frame from a <video> element and return it as a
 * base64-encoded JPEG data URL, resized to reduce payload size.
 */
export function captureFrame(
  video: HTMLVideoElement,
  maxWidth = 480,
  maxHeight = 360,
  quality = 0.8
): string | null {
  if (video.readyState < 2) return null; // Video not ready

  const canvas = document.createElement("canvas");
  const scale = Math.min(maxWidth / video.videoWidth, maxHeight / video.videoHeight, 1);
  canvas.width = Math.floor(video.videoWidth * scale);
  canvas.height = Math.floor(video.videoHeight * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}
