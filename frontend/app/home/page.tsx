"use client";

import { useCallback, useRef, useState } from "react";
import { Scan, CheckCircle, XCircle, AlertCircle, Activity, User, Percent } from "lucide-react";
import CameraFeed, { CameraFeedHandle } from "@/components/CameraFeed";
import { ToastContainer, useToast } from "@/components/Toast";
import { recognizeFace, RecognitionResult } from "@/lib/api";
import { clsx } from "clsx";

type ProcessingState = "idle" | "scanning" | "found" | "unknown";

export default function HomePage() {
  const cameraRef = useRef<CameraFeedHandle>(null);
  const { toasts, addToast, dismiss } = useToast();

  const [processing, setProcessing] = useState<ProcessingState>("idle");
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [scanning, setScanning] = useState(false);

  /**
   * sendToAPI()
   * Captures a frame and sends it to /recognize.
   * Called automatically every 2.5s when scanning is active.
   */
  const sendToAPI = useCallback(async (base64Frame: string) => {
    if (processing === "scanning") return; // Prevent concurrent calls
    setProcessing("scanning");

    try {
      const data = await recognizeFace(base64Frame);
      setResult(data);
      setProcessing(data.recognized ? "found" : "unknown");

      if (data.recognized && data.status === "Present") {
        addToast("success", "Attendance Marked", `Welcome, ${data.name}!`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Network error";
      addToast("error", "Recognition Failed", msg);
      setProcessing("idle");
    }
  }, [processing, addToast]);

  /** Toggle auto-scan mode */
  const toggleScan = () => {
    setScanning((prev) => {
      if (!prev) {
        setResult(null);
        setProcessing("idle");
      }
      return !prev;
    });
  };

  /** Manual single capture */
  const manualCapture = async () => {
    const frame = cameraRef.current?.captureFrame();
    if (!frame) { addToast("error", "Capture Failed", "Camera not ready"); return; }
    await sendToAPI(frame);
  };

  const statusColor = {
    idle:     "text-text-muted",
    scanning: "text-amber-glow animate-blink",
    found:    result?.status === "Present" ? "text-emerald-glow" : "text-amber-glow",
    unknown:  "text-text-muted",
  }[processing];

  const confidencePct = result?.confidence ? Math.round(result.confidence * 100) : 0;

  return (
    <div className="min-h-screen pt-16 bg-void bg-grid">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <p className="text-xs font-mono text-cyan-glow/60 uppercase tracking-[0.4em] mb-2">Module 01</p>
          <h1 className="font-display text-3xl font-bold text-text-primary uppercase tracking-wider">
            Live Attendance Feed
          </h1>
          <p className="text-sm font-body text-text-secondary mt-1">Real-time face detection and identity verification</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Camera */}
          <div className="lg:col-span-2 space-y-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <CameraFeed
              ref={cameraRef}
              autoCapture={scanning}
              onFrame={sendToAPI}
              captureInterval={2500}
              showScanLine={scanning}
              className="w-full aspect-video rounded-sm"
            />

            {/* Controls */}
            <div className="flex gap-3">
              <button
                onClick={toggleScan}
                className={clsx(
                  "flex-1 flex items-center justify-center gap-2 py-3 text-xs font-mono uppercase tracking-widest border transition-all duration-200",
                  scanning
                    ? "border-crimson-glow/60 text-crimson-glow hover:bg-crimson-glow/10"
                    : "border-cyan-glow/60 text-cyan-glow hover:bg-cyan-glow/10"
                )}
              >
                <Scan size={14} />
                {scanning ? "Stop Scanning" : "Start Auto-Scan"}
              </button>

              <button
                onClick={manualCapture}
                disabled={scanning}
                className="px-6 py-3 text-xs font-mono uppercase tracking-widest border border-border text-text-secondary hover:text-cyan-glow hover:border-cyan-glow/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Capture Once
              </button>
            </div>
          </div>

          {/* Result panel */}
          <div className="space-y-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            {/* Status card */}
            <div className="panel-card p-5">
              <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-4">Recognition Status</p>
              <div className="flex items-center gap-3 mb-4">
                <div className={clsx("w-3 h-3 rounded-full", {
                  "bg-text-muted": processing === "idle",
                  "bg-amber-glow animate-pulse": processing === "scanning",
                  "bg-emerald-glow": processing === "found",
                  "bg-crimson-glow/60": processing === "unknown",
                })} />
                <span className={clsx("text-xs font-mono uppercase tracking-wider", statusColor)}>
                  {processing === "idle"     && "Awaiting Input"}
                  {processing === "scanning" && "Analyzing..."}
                  {processing === "found"    && (result?.status ?? "Found")}
                  {processing === "unknown"  && "Not Recognized"}
                </span>
              </div>

              {result?.message && (
                <p className="text-xs font-body text-text-secondary border-t border-border/60 pt-3 leading-relaxed">
                  {result.message}
                </p>
              )}
            </div>

            {/* Identity card */}
            {result?.recognized && (
              <div className="panel-card p-5 border-cyan-glow/20 animate-slide-in">
                <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-4">Identified</p>

                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 border border-cyan-glow/40 flex items-center justify-center bg-cyan-glow/5">
                    <User size={18} className="text-cyan-glow" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-text-primary uppercase tracking-wider">{result.name}</p>
                    <p className="text-xs font-mono text-text-secondary">{result.student_id}</p>
                  </div>
                </div>

                {/* Confidence meter */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest">Confidence</span>
                    <span className="text-xs font-mono text-cyan-glow">{confidencePct}%</span>
                  </div>
                  <div className="h-1.5 bg-surface rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-dim to-cyan-glow transition-all duration-500"
                      style={{ width: `${confidencePct}%` }}
                    />
                  </div>
                </div>

                {/* Status badge */}
                <div className={clsx("mt-4 flex items-center gap-2 text-xs font-mono uppercase tracking-wider", {
                  "text-emerald-glow":   result.status === "Present",
                  "text-amber-glow":     result.status === "Already Marked",
                })}>
                  {result.status === "Present"
                    ? <><CheckCircle size={13} /> Attendance Marked</>
                    : <><AlertCircle size={13} /> Already Marked Today</>
                  }
                </div>
              </div>
            )}

            {/* Live stats */}
            <div className="panel-card p-5">
              <p className="text-[10px] font-mono text-text-muted uppercase tracking-widest mb-4">System Info</p>
              <div className="space-y-3">
                {[
                  { label: "Model",     value: "FaceNet" },
                  { label: "Backend",   value: "DeepFace" },
                  { label: "Interval",  value: "2.5s" },
                  { label: "Mode",      value: scanning ? "Auto" : "Manual" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-text-muted uppercase tracking-widest">{label}</span>
                    <span className="text-xs font-mono text-cyan-glow">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
