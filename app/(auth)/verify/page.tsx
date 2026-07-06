"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function dataUrlToBlob(dataUrl: string): Blob {
  const mime = dataUrl.match(/:(.*?);/)?.[1] ?? "image/jpeg";
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
  return new Blob([array], { type: mime });
}

export default function VerifyPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [videoReady, setVideoReady] = useState(false);
  const [step, setStep] = useState<"start" | "camera" | "processing">("start");

  // Wire stream to video element whenever both become available
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamRef.current) return;
    video.srcObject = streamRef.current;
    video.play().catch(() => {});
  }, [step]);

  // Wait for video metadata before enabling capture
  const handleVideoReady = useCallback(() => {
    setVideoReady(true);
  }, []);

  const startCamera = useCallback(async () => {
    setError("");
    setVideoReady(false);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      streamRef.current = mediaStream;
      setStep("camera");
    } catch (err) {
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setError(
          "Camera access was denied. Please allow camera access in your browser settings and try again."
        );
      } else if (err instanceof DOMException && err.name === "NotFoundError") {
        setError("No camera found. Please connect a camera and try again.");
      } else {
        setError("Camera access is required for verification");
      }
    }
  }, []);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let w = video.videoWidth || 640;
    let h = video.videoHeight || 480;
    console.log("[AUDIT] capture: video dimensions", w, h);

    const MAX = 800;
    if (w > MAX || h > MAX) {
      const ratio = Math.min(MAX / w, MAX / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
    console.log("[AUDIT] capture: dataUrl length", dataUrl.length);
    console.log("[AUDIT] capture: estimated blob size", Math.round(dataUrl.length * 0.75));
    setCaptured(dataUrl);
    setStep("processing");

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const handleVerify = async () => {
    if (!captured) return;
    setLoading(true);
    setError("");

    const blob = dataUrlToBlob(captured);
    console.log("[AUDIT] handleVerify: blob size", blob.size, "type", blob.type);

    try {
      const formData = new FormData();
      formData.append("selfie", blob, "selfie.jpg");
      console.log("[AUDIT] handleVerify: FormData ready, blob size", blob.size, "type", blob.type);

      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), 15000);

      console.log("[AUDIT] handleVerify: sending POST /api/auth/verify-selfie");
      const res = await fetch("/api/auth/verify-selfie", {
        method: "POST",
        body: formData,
        signal: ac.signal,
      });
      clearTimeout(timer);
      console.log("[AUDIT] handleVerify: response status", res.status, res.ok);

      if (!res.ok) {
        const data = await res.json();
        console.log("[AUDIT] handleVerify: error response", data);
        throw new Error(data.error?.message || "Verification failed");
      }

      router.push("/interests");
    } catch (err) {
      console.log("[AUDIT] handleVerify: caught error", err instanceof Error ? err.message : err);
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("Request timed out. Please try again.");
      } else {
        setError(err instanceof Error ? err.message : "Verification failed");
      }
      setStep("camera");
    } finally {
      setLoading(false);
    }
  };

  const retake = useCallback(() => {
    setCaptured(null);
    setVideoReady(false);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setStep("start");
    setError("");

    // Re-request camera
    startCamera();
  }, [startCamera]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Verify Your Identity</CardTitle>
          <CardDescription>
            Take a live selfie so everyone on Roam knows you&apos;re real
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === "start" && (
            <div className="space-y-4">
              <div className="rounded-lg bg-bg-secondary p-8 text-center">
                <div className="text-4xl mb-2">📷</div>
                <p className="text-sm text-text-secondary">
                  We&apos;ll ask you to blink to verify you&apos;re a real person
                </p>
              </div>
              <Button onClick={startCamera} className="w-full">
                Start Verification
              </Button>
            </div>
          )}

          {step === "camera" && (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-lg bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onLoadedMetadata={handleVideoReady}
                  onCanPlay={handleVideoReady}
                  className="w-full"
                />
                <div className="absolute bottom-4 left-0 right-0 text-center">
                  <span className="rounded-full bg-black/50 px-3 py-1 text-xs text-white">
                    Look at the camera and blink
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={capture} className="flex-1" disabled={!videoReady}>
                  Capture
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (streamRef.current) {
                      streamRef.current.getTracks().forEach((t) => t.stop());
                      streamRef.current = null;
                    }
                    setStep("start");
                  }}
                >
                  Cancel
                </Button>
              </div>
              {!videoReady && (
                <p className="text-xs text-text-tertiary text-center">Preparing camera...</p>
              )}
              {error && <p className="text-xs text-error">{error}</p>}
            </div>
          )}

          {step === "processing" && captured && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-lg">
                <Image src={captured} alt="Captured selfie" width={400} height={300} className="w-full" />
              </div>
              {error && <p className="text-xs text-error">{error}</p>}
              <Button onClick={handleVerify} loading={loading} className="w-full">
                Verify Identity
              </Button>
              <Button variant="ghost" onClick={retake} className="w-full">
                Retake Photo
              </Button>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </CardContent>
      </Card>
    </main>
  );
}
