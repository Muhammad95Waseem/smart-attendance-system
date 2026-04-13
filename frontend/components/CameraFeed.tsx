"use client";

import { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from "react";
import { Camera, CameraOff, Loader } from "lucide-react";

export interface CameraFeedHandle {
  /** Capture a single frame and return base64 data-URL, or null on failure */
  captureFrame: () => string | null;
  videoElement: HTMLVideoElement | null;
}

interface CameraFeedProps {
  /** Called each time a frame is captured (only when autoCapture=true) */
  onFrame?: (base64: string) => void;
  /** Interval in ms between auto-captures (default: 2500) */
  captureInterval?: number;
  /** Enable automatic frame capture */
  autoCapture?: boolean;
  /** Show scan-line overlay */
  showScanLine?: boolean;
  className?: string;
}

/**
 * CameraFeed
 * ----------
 * Renders a live camera preview using getUserMedia.
 * Exposes captureFrame() via ref for manual snapshots.
 * Optionally auto-captures at a set interval.
 */
const CameraFeed = forwardRef<CameraFeedHandle, CameraFeedProps>(
  (
    {
      onFrame,
      captureInterval = 2500,
      autoCapture = false,
      showScanLine = true,
      className = "",
    },
    ref
  ) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const [status, setStatus] = useState<"loading" | "active" | "error">("loading");
    const [errorMsg, setErrorMsg] = useState("");

    // ── Start camera ─────────────────────────────────────────────────────────
    const startCamera = useCallback(async () => {
      setStatus("loading");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setStatus("active");
      } catch (err: unknown) {
        const msg =
          err instanceof DOMException && err.name === "NotAllowedError"
            ? "Camera permission denied. Please allow camera access."
            : err instanceof DOMException && err.name === "NotFoundError"
            ? "No camera found on this device."
            : "Failed to access camera.";
        setErrorMsg(msg);
        setStatus("error");
      }
    }, []);

    // ── Stop camera ───────────────────────────────────────────────────────────
    const stopCamera = useCallback(() => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (intervalRef.current) clearInterval(intervalRef.current);
    }, []);

    useEffect(() => {
      startCamera();
      return stopCamera;
    }, [startCamera, stopCamera]);

    // ── captureFrame() ────────────────────────────────────────────────────────
    const captureFrame = useCallback((): string | null => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return null;

      const MAX_W = 480, MAX_H = 360;
      const scale = Math.min(MAX_W / video.videoWidth, MAX_H / video.videoHeight, 1);
      canvas.width = Math.floor(video.videoWidth * scale);
      canvas.height = Math.floor(video.videoHeight * scale);

      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.82);
    }, []);

    // ── Expose via ref ────────────────────────────────────────────────────────
    useImperativeHandle(ref, () => ({
      captureFrame,
      videoElement: videoRef.current,
    }));

    // ── Auto-capture loop ─────────────────────────────────────────────────────
    useEffect(() => {
      if (!autoCapture || status !== "active" || !onFrame) return;

      intervalRef.current = setInterval(() => {
        const frame = captureFrame();
        if (frame) onFrame(frame);
      }, captureInterval);

      return () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
      };
    }, [autoCapture, status, captureInterval, onFrame, captureFrame]);

    // ── Render ────────────────────────────────────────────────────────────────
    return (
      <div className={`relative bg-panel border border-border overflow-hidden ${className}`}>
        {/* Hidden canvas for frame capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Loading */}
        {status === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10">
            <Loader size={28} className="text-cyan-glow animate-spin" />
            <p className="text-xs font-mono text-text-secondary uppercase tracking-widest">
              Initializing Camera...
            </p>
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 z-10 p-6 text-center">
            <CameraOff size={32} className="text-crimson-glow" />
            <p className="text-xs font-mono text-crimson-glow uppercase tracking-wider">
              Camera Unavailable
            </p>
            <p className="text-xs font-body text-text-muted leading-relaxed">{errorMsg}</p>
            <button
              onClick={startCamera}
              className="mt-2 text-xs font-mono text-cyan-glow border border-cyan-glow/40 px-4 py-2 hover:bg-cyan-glow/10 transition-colors uppercase tracking-widest"
            >
              Retry
            </button>
          </div>
        )}

        {/* Live video */}
        <video
          ref={videoRef}
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ transform: "scaleX(-1)" }} /* Mirror for natural feel */
        />

        {/* Scan line overlay */}
        {showScanLine && status === "active" && (
          <div
            className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-glow to-transparent opacity-60 pointer-events-none"
            style={{ animation: "scanLine 2.5s linear infinite" }}
          />
        )}

        {/* Corner brackets */}
        {status === "active" && (
          <>
            <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-cyan-glow/70" />
            <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-cyan-glow/70" />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-cyan-glow/70" />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-cyan-glow/70" />
          </>
        )}

        {/* Live badge */}
        {status === "active" && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-void/80 border border-border px-2 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-crimson-glow animate-blink" />
            <span className="text-[9px] font-mono text-text-secondary uppercase tracking-widest">Live</span>
          </div>
        )}
      </div>
    );
  }
);

CameraFeed.displayName = "CameraFeed";
export default CameraFeed;
