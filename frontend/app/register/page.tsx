"use client";

import { useRef, useState } from "react";
import { UserPlus, Camera, CheckCircle, Loader, User, Hash } from "lucide-react";
import CameraFeed, { CameraFeedHandle } from "@/components/CameraFeed";
import { ToastContainer, useToast } from "@/components/Toast";
import { registerStudent } from "@/lib/api";
import { clsx } from "clsx";

type Step = "info" | "capture" | "done";

export default function RegisterPage() {
  const cameraRef = useRef<CameraFeedHandle>(null);
  const { toasts, addToast, dismiss } = useToast();

  const [step, setStep] = useState<Step>("info");
  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /** Validate Step 1 before advancing */
  const goToCapture = () => {
    if (!name.trim()) { addToast("error", "Name Required", "Enter the student's full name"); return; }
    if (!studentId.trim()) { addToast("error", "ID Required", "Enter a unique student ID"); return; }
    setStep("capture");
  };

  /** captureFrame() — grab a snapshot from the camera */
  const captureFrame = () => {
    const frame = cameraRef.current?.captureFrame();
    if (!frame) { addToast("error", "Capture Failed", "Camera not ready — try again"); return; }
    setCapturedImage(frame);
    addToast("info", "Frame Captured", "Review the snapshot then submit");
  };

  /** sendToAPI() — POST name + student_id + image to /students/register */
  const sendToAPI = async () => {
    if (!capturedImage) { addToast("error", "No Image", "Capture a photo first"); return; }

    setSubmitting(true);
    try {
      await registerStudent(name.trim(), studentId.trim(), capturedImage);
      setStep("done");
      addToast("success", "Registered!", `${name} has been added to the system`);
    } catch (err: unknown) {
      addToast("error", "Registration Failed", err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSubmitting(false);
    }
  };

  /** Reset to start a new registration */
  const resetForm = () => {
    setName(""); setStudentId(""); setCapturedImage(null); setStep("info");
  };

  // ── Step 1: Info ───────────────────────────────────────────────────────────
  if (step === "info") {
    return (
      <div className="min-h-screen pt-16 bg-void bg-grid flex items-center justify-center px-6">
        <div className="w-full max-w-md animate-fade-in">
          <p className="text-xs font-mono text-cyan-glow/60 uppercase tracking-[0.4em] mb-2">Module 04</p>
          <h1 className="font-display text-3xl font-bold text-text-primary uppercase tracking-wider mb-2">
            Register Student
          </h1>
          <p className="text-sm font-body text-text-secondary mb-8">Enter details then capture a clear face photo</p>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex items-center gap-2">
                <div className={clsx(
                  "w-7 h-7 border flex items-center justify-center text-[10px] font-mono",
                  n === 1 ? "border-cyan-glow text-cyan-glow" : "border-border/40 text-text-muted"
                )}>{n}</div>
                {n < 3 && <div className="w-8 h-px bg-border/40" />}
              </div>
            ))}
            <div className="ml-3 flex gap-4 text-[10px] font-mono text-text-muted uppercase tracking-widest">
              <span className="text-cyan-glow">Details</span>
              <span>Capture</span>
              <span>Done</span>
            </div>
          </div>

          <div className="panel-card p-6 space-y-4">
            <div>
              <label className="text-[10px] font-mono text-text-muted uppercase tracking-widest block mb-2">
                Full Name
              </label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alice Johnson"
                  onKeyDown={(e) => e.key === "Enter" && goToCapture()}
                  className="w-full bg-surface border border-border pl-9 pr-4 py-3 text-sm font-body text-text-primary placeholder-text-muted focus:outline-none focus:border-cyan-glow/60 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-text-muted uppercase tracking-widest block mb-2">
                Student ID
              </label>
              <div className="relative">
                <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. STU-2024-001"
                  onKeyDown={(e) => e.key === "Enter" && goToCapture()}
                  className="w-full bg-surface border border-border pl-9 pr-4 py-3 text-sm font-body text-text-primary placeholder-text-muted focus:outline-none focus:border-cyan-glow/60 transition-colors"
                />
              </div>
            </div>

            <button
              onClick={goToCapture}
              className="w-full btn-primary mt-2 flex items-center justify-center gap-2"
            >
              Continue to Camera
            </button>
          </div>
        </div>
        <ToastContainer toasts={toasts} onDismiss={dismiss} />
      </div>
    );
  }

  // ── Step 2: Capture ────────────────────────────────────────────────────────
  if (step === "capture") {
    return (
      <div className="min-h-screen pt-16 bg-void bg-grid">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="mb-8 animate-fade-in">
            <p className="text-xs font-mono text-cyan-glow/60 uppercase tracking-[0.4em] mb-2">Module 04 — Step 2/3</p>
            <h1 className="font-display text-3xl font-bold text-text-primary uppercase tracking-wider mb-1">
              Capture Face
            </h1>
            <p className="text-sm font-body text-text-secondary">
              Registering: <span className="text-cyan-glow font-mono">{name}</span> — ID: <span className="text-cyan-glow font-mono">{studentId}</span>
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Camera */}
            <div className="space-y-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              <CameraFeed
                ref={cameraRef}
                showScanLine={false}
                className="w-full aspect-video rounded-sm"
              />
              <button
                onClick={captureFrame}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                <Camera size={14} />
                Capture Photo
              </button>
              <button
                onClick={() => setStep("info")}
                className="w-full py-3 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-text-primary transition-colors"
              >
                ← Back
              </button>
            </div>

            {/* Preview + submit */}
            <div className="space-y-4 animate-fade-in" style={{ animationDelay: "0.15s" }}>
              <div className="panel-card overflow-hidden">
                {capturedImage ? (
                  <>
                    <img
                      src={capturedImage}
                      alt="Captured"
                      className="w-full aspect-video object-cover"
                      style={{ transform: "scaleX(-1)" }}
                    />
                    <div className="p-4">
                      <p className="text-xs font-mono text-emerald-glow flex items-center gap-2">
                        <CheckCircle size={12} /> Photo captured — looks good!
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="aspect-video flex flex-col items-center justify-center bg-surface gap-3">
                    <Camera size={28} className="text-text-muted" />
                    <p className="text-xs font-mono text-text-muted uppercase tracking-widest">No photo yet</p>
                  </div>
                )}
              </div>

              {/* Tips */}
              <div className="panel-card p-4 space-y-2">
                <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-3">Tips for best results</p>
                {[
                  "Face the camera directly",
                  "Ensure good lighting",
                  "Remove glasses if possible",
                  "Keep a neutral expression",
                ].map((tip) => (
                  <p key={tip} className="text-xs font-body text-text-secondary flex gap-2">
                    <span className="text-cyan-glow/60">›</span> {tip}
                  </p>
                ))}
              </div>

              <button
                onClick={sendToAPI}
                disabled={!capturedImage || submitting}
                className={clsx(
                  "w-full flex items-center justify-center gap-2 py-4 text-xs font-mono uppercase tracking-widest border transition-all",
                  capturedImage && !submitting
                    ? "border-emerald-glow/60 text-emerald-glow hover:bg-emerald-glow/10"
                    : "border-border/40 text-text-muted cursor-not-allowed"
                )}
              >
                {submitting ? (
                  <><Loader size={14} className="animate-spin" /> Registering...</>
                ) : (
                  <><UserPlus size={14} /> Register Student</>
                )}
              </button>
            </div>
          </div>
        </div>
        <ToastContainer toasts={toasts} onDismiss={dismiss} />
      </div>
    );
  }

  // ── Step 3: Done ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pt-16 bg-void bg-grid flex items-center justify-center px-6">
      <div className="text-center animate-fade-in max-w-md">
        <div className="w-20 h-20 border border-emerald-glow/60 flex items-center justify-center mx-auto mb-6 animate-glow" style={{ "--tw-shadow-color": "rgba(0,255,136,0.3)" } as React.CSSProperties}>
          <CheckCircle size={36} className="text-emerald-glow" />
        </div>
        <h2 className="font-display text-2xl font-bold text-text-primary uppercase tracking-wider mb-2">
          Registration Complete
        </h2>
        <p className="text-sm font-body text-text-secondary mb-8">
          <span className="text-emerald-glow font-mono">{name}</span> is now enrolled and will be recognized automatically.
        </p>
        <div className="flex flex-col gap-3">
          <button onClick={resetForm} className="btn-primary flex items-center justify-center gap-2 w-full">
            <UserPlus size={14} /> Register Another
          </button>
          <a href="/home" className="py-3 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-cyan-glow hover:border-cyan-glow/40 transition-all block">
            Go to Live Feed →
          </a>
        </div>
      </div>
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
