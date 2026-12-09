import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Camera,
  Check,
  FileText,
  FlipHorizontal,
  ImagePlus,
  RefreshCw,
  ShieldCheck,
  Upload,
  Zap,
} from 'lucide-react';
import { useAllergy } from '../context/AllergyContext';
import { SAMPLE_THAI_MENU_IMAGE } from '../data/sampleThaiMenu';
import { SAMPLE_URDU_MENU_IMAGE } from '../data/sampleUrduMenu';
import type { MenuExtractionResult } from '../types/allergy';

type CaptureMode = 'camera' | 'upload';

const SCAN_STEPS = [
  'Reading menu text',
  'Identifying hidden ingredients',
  'Running safety rules',
  'Generating translations',
];

export function ScanPage() {
  const navigate = useNavigate();
  const {
    profile,
    setExtractionResult,
    capturedImageUrl,
    setCapturedImageUrl,
    scanError,
    setScanError,
    loadSampleThaiMenu,
    loadSampleUrduMenu,
  } = useAllergy();

  const [mode, setMode] = useState<CaptureMode>('upload');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(
    capturedImageUrl
  );
  const [previewMimeType, setPreviewMimeType] = useState<string>('image/jpeg');
  const [isDragging, setIsDragging] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stepTimerRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
    setTorchOn(false);
    setTorchSupported(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (stepTimerRef.current) {
        window.clearInterval(stepTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (mode !== 'camera') {
      stopCamera();
      return;
    }

    let cancelled = false;
    async function startCamera() {
      setCameraError(null);
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraError(
          'Live camera is not supported in this browser. Upload a menu photo or try the Sample Thai Menu.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);

        const track = stream.getVideoTracks()[0];
        const caps = track?.getCapabilities?.() as
          | (MediaTrackCapabilities & { torch?: boolean })
          | undefined;
        setTorchSupported(Boolean(caps?.torch));
      } catch (err) {
        const msg =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Camera permission was denied. Allow camera access in your browser settings, upload a photo, or try a sample menu.'
            : 'No rear camera detected or camera is busy. Upload a menu photo or try a sample menu.';
        setCameraError(msg);
        setCameraActive(false);
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [mode, facingMode]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      // torch toggle unsupported at runtime
    }
  };

  const downscaleDataUrl = (
    dataUrl: string,
    originalMime: string
  ): Promise<{ dataUrl: string; mimeType: string }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1600;
        const { width, height } = img;
        const needsResize =
          width > maxSide || height > maxSide || dataUrl.length > 2_400_000;

        if (!needsResize) {
          resolve({ dataUrl, mimeType: originalMime || 'image/jpeg' });
          return;
        }

        const scale = Math.min(1, maxSide / Math.max(width, height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl, mimeType: originalMime || 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.85),
          mimeType: 'image/jpeg',
        });
      };
      img.onerror = () => {
        resolve({ dataUrl, mimeType: originalMime || 'image/jpeg' });
      };
      img.src = dataUrl;
    });
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const maxSide = 1600;
    const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    setPreviewDataUrl(dataUrl);
    setPreviewMimeType('image/jpeg');
    setCapturedImageUrl(dataUrl);
    setScanError(null);
    stopCamera();
    setMode('upload');
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setScanError({
        code: 'INVALID_FILE',
        message: 'Please select an image file (JPEG, PNG, or WebP) of a restaurant menu.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const optimized = await downscaleDataUrl(
          reader.result,
          file.type || 'image/jpeg'
        );
        setPreviewDataUrl(optimized.dataUrl);
        setPreviewMimeType(optimized.mimeType);
        setCapturedImageUrl(optimized.dataUrl);
        setScanError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const startStepProgress = () => {
    setActiveStepIndex(0);
    if (stepTimerRef.current) window.clearInterval(stepTimerRef.current);
    stepTimerRef.current = window.setInterval(() => {
      setActiveStepIndex((prev) =>
        prev < SCAN_STEPS.length - 1 ? prev + 1 : prev
      );
    }, 650);
  };

  const stopStepProgress = () => {
    if (stepTimerRef.current) {
      window.clearInterval(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  };

  const handleAnalyzePhoto = async () => {
    if (!previewDataUrl || isAnalyzing) return;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setScanError({
        code: 'OFFLINE',
        message:
          'You appear to be offline. Reconnect to analyze a live photo, or use an offline-ready sample menu.',
      });
      return;
    }

    setScanError(null);
    setIsAnalyzing(true);
    startStepProgress();

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewDataUrl,
          mimeType: previewMimeType,
          allergyText: profile.allergyText,
        }),
      });

      const rawText = await response.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        data = {};
      }

      if (!response.ok) {
        setScanError({
          code:
            typeof data.errorCode === 'string'
              ? data.errorCode
              : response.status === 413
              ? 'IMAGE_TOO_LARGE'
              : 'EXTRACTION_FAILED',
          message:
            typeof data.message === 'string'
              ? data.message
              : response.status === 413
              ? 'This photo exceeds the upload size limit. Please crop or choose a smaller JPEG image.'
              : 'Could not read dishes from this photo. Try again or test with a sample menu.',
        });
        return;
      }

      const result = data as unknown as MenuExtractionResult;
      if (!result.dishes || result.dishes.length === 0) {
        setScanError({
          code: 'EMPTY_MENU',
          message:
            'No dishes could be read from this image. Move closer in bright light or test with a sample menu.',
        });
        return;
      }

      if (result.photo_quality === 'unreadable') {
        setScanError({
          code: 'UNREADABLE_PHOTO',
          message:
            'Menu text appeared unreadable due to blur or glare. Retake the photo or use a sample menu.',
        });
        return;
      }

      setExtractionResult({ ...result, isSample: false });
      navigate('/results');
    } catch {
      setScanError({
        code: 'NETWORK_ERROR',
        message:
          'Unable to reach the analysis service. Try again or explore an offline-ready sample menu.',
      });
    } finally {
      stopStepProgress();
      setIsAnalyzing(false);
    }
  };

  const handleRunSampleMenu = (lang: 'th' | 'ur' = 'th') => {
    setScanError(null);
    setPreviewDataUrl(
      lang === 'ur' ? SAMPLE_URDU_MENU_IMAGE : SAMPLE_THAI_MENU_IMAGE
    );
    setIsAnalyzing(true);
    setActiveStepIndex(0);

    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      if (step < SCAN_STEPS.length) {
        setActiveStepIndex(step);
      } else {
        window.clearInterval(timer);
        if (lang === 'ur') {
          loadSampleUrduMenu();
        } else {
          loadSampleThaiMenu();
        }
        setIsAnalyzing(false);
        navigate('/results');
      }
    }, 320);
  };

  if (scanError && !isAnalyzing) {
    return (
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-3xl px-4 sm:px-6 py-7 md:py-10 space-y-6 focus:outline-none"
      >
        <ActivePassportStrip allergyText={profile.allergyText} />

        <section
          role="alert"
          aria-labelledby="scan-error-title"
          className="surface-card rounded-2xl border border-[#F8C1C3] dark:border-[#632428] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 mt-0.5 shrink-0 text-[#961F24] dark:text-[#EB9496]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <h1
                id="scan-error-title"
                className="font-display text-xl font-semibold text-[var(--text-primary)]"
              >
                Menu scan needs another look
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                {scanError.message}
              </p>
              <p className="text-xs font-mono text-[var(--text-muted)] pt-1">
                Code: {scanError.code} · Allergy passport preserved (
                {profile.allergyText || 'default'})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setScanError(null)}
              className="btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] pl-4 pr-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Scan another photo</span>
            </button>

            <button
              type="button"
              onClick={() => handleRunSampleMenu('th')}
              className="btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] pl-3.5 pr-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Use sample Thai menu</span>
            </button>

            <button
              type="button"
              onClick={() => handleRunSampleMenu('ur')}
              className="btn-press inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] pl-3.5 pr-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Use sample Urdu menu</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-5xl px-4 sm:px-6 py-7 md:py-10 space-y-6 focus:outline-none"
    >
      <ActivePassportStrip allergyText={profile.allergyText} />

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1.5">
          <h1
            className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ textWrap: 'balance' }}
          >
            Scan a foreign menu
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Use your live camera, upload a menu photo, or test immediately with our sample Thai or Urdu menu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleRunSampleMenu('th')}
            disabled={isAnalyzing}
            className="btn-press inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--ink-btn)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--ink-btn-fg)] hover:bg-[var(--ink-btn-hover)] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Try sample Thai menu</span>
          </button>

          <button
            type="button"
            onClick={() => handleRunSampleMenu('ur')}
            disabled={isAnalyzing}
            className="btn-press inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Try sample Urdu menu</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Menu capture method"
        className="inline-flex rounded-xl bg-[var(--bg-raised)] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'upload'}
          onClick={() => setMode('upload')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg pl-3.5 pr-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'upload'
              ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(14,20,32,0.08)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>Photo upload</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'camera'}
          onClick={() => setMode('camera')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg pl-3.5 pr-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'camera'
              ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(14,20,32,0.08)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Camera className="w-4 h-4" aria-hidden="true" />
          <span>Live camera</span>
        </button>
      </div>

      {/* Analyzing State */}
      {isAnalyzing ? (
        <section
          aria-live="polite"
          aria-label="Analyzing menu"
          className="surface-card rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-6 p-6"
        >
          <div className="md:col-span-5 relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[#0C0F15] aspect-3/4 max-h-80 mx-auto w-full">
            {previewDataUrl && (
              <img
                src={previewDataUrl}
                alt="Menu being analyzed"
                className="h-full w-full object-cover opacity-80"
              />
            )}
            <div
              aria-hidden="true"
              className="animate-scan-beam absolute inset-x-0 top-0 h-0.5 bg-[var(--accent)]"
            />
          </div>

          <div className="md:col-span-7 flex flex-col justify-center space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Analyzing menu ingredients…
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Checking every visible dish against your allergy passport (
                {profile.allergyText}).
              </p>
            </div>

            <ol className="space-y-3">
              {SCAN_STEPS.map((label, idx) => {
                const done = idx < activeStepIndex;
                const current = idx === activeStepIndex;
                return (
                  <li
                    key={label}
                    className={`flex items-center gap-3 text-sm font-medium ${
                      done || current
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-mono tabular-nums ${
                        done
                          ? 'bg-[#E5F6EC] text-[#146538] dark:bg-[#123322] dark:text-[#7CD9A3]'
                          : current
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'border border-[var(--border-hairline)]'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <span>{label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      ) : mode === 'camera' ? (
        /* Live Camera Mode */
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          {cameraError ? (
            <div className="rounded-xl border border-[#F7DA9C] bg-[#FEF3DB]/60 dark:border-[#5D3F14] dark:bg-[#32220C]/70 p-6 text-center space-y-4">
              <p className="text-sm font-medium text-[#87490A] dark:text-[#ECC068]">
                {cameraError}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setMode('upload')}
                  className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] pl-3.5 pr-4 py-2 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Switch to photo upload</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRunSampleMenu('th')}
                  className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  <span>Try sample Thai menu</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRunSampleMenu('ur')}
                  className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  <span>Try sample Urdu menu</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-xl bg-[#0C0F15] aspect-4/3 max-h-[480px] w-full">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 border border-white/25 rounded-lg"
                >
                  <span className="absolute -top-px -left-px h-6 w-6 border-t-2 border-l-2 border-white rounded-tl-md" />
                  <span className="absolute -top-px -right-px h-6 w-6 border-t-2 border-r-2 border-white rounded-tr-md" />
                  <span className="absolute -bottom-px -left-px h-6 w-6 border-b-2 border-l-2 border-white rounded-bl-md" />
                  <span className="absolute -bottom-px -right-px h-6 w-6 border-b-2 border-r-2 border-white rounded-br-md" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFacingMode((prev) =>
                        prev === 'environment' ? 'user' : 'environment'
                      )
                    }
                    className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] pl-3.5 pr-4 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    <FlipHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span>Flip camera</span>
                  </button>

                  {torchSupported && (
                    <button
                      type="button"
                      onClick={toggleTorch}
                      className={`btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border pl-3.5 pr-4 text-xs font-semibold cursor-pointer ${
                        torchOn
                          ? 'border-[var(--ink-btn)] bg-[var(--ink-btn)] text-[var(--ink-btn-fg)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-primary)]'
                      }`}
                    >
                      <Zap className="w-4 h-4" aria-hidden="true" />
                      <span>{torchOn ? 'Flash on' : 'Flash'}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!cameraActive}
                  onClick={handleCapturePhoto}
                  className="btn-press inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[var(--accent)] pl-4 pr-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Capture menu</span>
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        /* Photo Upload Mode */
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
            {previewDataUrl ? (
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)]">
                  <img
                    src={previewDataUrl}
                    alt="Selected menu preview"
                    className="mx-auto max-h-[420px] w-auto object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewDataUrl(null);
                      setCapturedImageUrl(null);
                    }}
                    className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] pl-3.5 pr-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>Choose another photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAnalyzePhoto}
                    className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
                  >
                    <span>Analyze menu photo</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFile(file);
                }}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
                  isDragging
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-inset)]'
                }`}
              >
                <ImagePlus
                  className="w-7 h-7 text-[var(--text-secondary)] mb-3"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Drop a menu photograph here
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  JPEG, PNG, or WebP · Processed strictly in memory and never stored
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  aria-label="Upload menu image"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                  }}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-press mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] pl-4 pr-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Choose menu photo</span>
                </button>
              </div>
            )}
          </div>

          {/* Photo Quality Tips */}
          <aside className="lg:col-span-4 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Tips for clear safety checks
            </h2>
            <ol className="space-y-3 text-xs text-[var(--text-secondary)] leading-relaxed list-decimal list-inside">
              <li>Hold camera flat above the page to avoid angled distortion.</li>
              <li>Tilt slightly if laminated menus reflect overhead table lights.</li>
              <li>Include both dish titles and ingredient sub-lines in frame.</li>
              <li>Blurry or shadowed sections are automatically flagged as Ask.</li>
            </ol>
          </aside>
        </section>
      )}
    </main>
  );
}

function ActivePassportStrip({ allergyText }: { allergyText: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <ShieldCheck
          className="w-4 h-4 shrink-0 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="text-xs sm:text-sm truncate">
          <span className="text-[var(--text-secondary)]">
            Active allergy passport:{' '}
          </span>
          <span className="font-semibold text-[var(--text-primary)]">
            {allergyText.trim() || 'Not configured'}
          </span>
        </div>
      </div>

      <Link
        to="/profile"
        className="btn-press inline-flex min-h-[34px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
      >
        Edit passport
      </Link>
    </div>
  );
}
