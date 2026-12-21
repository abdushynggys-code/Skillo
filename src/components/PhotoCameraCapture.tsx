import { useEffect, useRef, useState } from "react";
import { useI18n } from "../lib/i18n";

function cameraError(cause: unknown): string {
  if (cause instanceof DOMException) {
    if (cause.name === "NotAllowedError" || cause.name === "SecurityError")
      return "Camera access is blocked. Allow it in your browser or choose photos instead.";
    if (cause.name === "NotFoundError" || cause.name === "OverconstrainedError")
      return "No camera was found. Choose photos instead.";
    if (cause.name === "NotReadableError" || cause.name === "AbortError")
      return "The camera is busy. Close other apps using it or choose photos instead.";
  }
  return "Could not open the camera. Choose photos instead.";
}

export function PhotoCameraCapture({ count, onCapture, onClose }: {
  count: number;
  onCapture: (file: File) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let media: MediaStream | null = null;
    async function openCamera() {
      try {
        media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (!active) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        if (!video.current) throw new Error("Camera preview is unavailable.");
        video.current.srcObject = media;
        await video.current.play();
        if (active) setLoading(false);
      } catch (cause) {
        media?.getTracks().forEach((track) => track.stop());
        if (active) {
          setError(cameraError(cause));
          setLoading(false);
        }
      }
    }
    void openCamera();
    return () => {
      active = false;
      media?.getTracks().forEach((track) => track.stop());
      if (video.current?.srcObject === media) video.current.srcObject = null;
    };
  }, []);

  async function capture() {
    const preview = video.current;
    if (!preview?.videoWidth || !preview.videoHeight) return;
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 2000 / Math.max(preview.videoWidth, preview.videoHeight));
    canvas.width = Math.round(preview.videoWidth * scale);
    canvas.height = Math.round(preview.videoHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Could not capture this photo. Choose photos instead.");
      return;
    }
    context.drawImage(preview, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) {
      setError("Could not capture this photo. Choose photos instead.");
      return;
    }
    onCapture(new File([blob], `camera-${crypto.randomUUID()}.jpg`, { type: "image/jpeg" }));
  }

  return (
    <div className="photo-camera-panel">
      <video ref={video} autoPlay muted playsInline aria-label={t("Camera preview")} />
      {loading && <p role="status">{t("Opening camera…")}</p>}
      {error && <p role="alert">{t(error)}</p>}
      <div className="button-row">
        <button type="button" disabled={loading || !!error || count >= 6} onClick={() => void capture()}>
          {t("Capture photo")} ({count}/6)
        </button>
        <button type="button" className="secondary" onClick={onClose}>{t("Close camera")}</button>
      </div>
    </div>
  );
}
