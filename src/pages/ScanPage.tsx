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
            ? 'Camera permission was denied. Allow camera access in your browser settings, upload a photo, or try the Sample Thai Menu.'
            : 'No rear camera detected or camera is busy. Upload a menu photo or try the Sample Thai Menu.';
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

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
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
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewDataUrl(reader.result);
        setPreviewMimeType(file.type || 'image/jpeg');
        setCapturedImageUrl(reader.result);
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
          'You appear to be offline. Reconnect to analyze a live photo, or use the offline-ready Sample Thai Menu.',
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

      const data = await response.json();
      if (!response.ok) {
        setScanError({
          code: data.errorCode || 'EXTRACTION_FAILED',
          message:
            data.message ||
            'Could not read dishes from this photo. Try again or test with the Sample Thai Menu.',
        });
        return;
      }

      const result = data as MenuExtractionResult;
      if (!result.dishes || result.dishes.length === 0) {
        setScanError({
          code: 'EMPTY_MENU',
          message:
            'No dishes could be read from this image. Move closer in bright light or test with the Sample Thai Menu.',
        });
        return;
      }

      if (result.photo_quality === 'unreadable') {
        setScanError({
          code: 'UNREADABLE_PHOTO',
          message:
            'Menu text appeared unreadable due to blur or glare. Retake the photo or use the Sample Thai Menu.',
        });
        return;
      }

      setExtractionResult({ ...result, isSample: false });
      navigate('/results');
    } catch {
      setScanError({
        code: 'NETWORK_ERROR',
        message:
          'Unable to reach the analysis service. Try again or explore the offline-ready Sample Thai Menu.',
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

  // Error & Recovery Screen
  if (scanError && !isAnalyzing) {
    return (
      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-8 md:py-12 space-y-6">
        <ActivePassportStrip allergyText={profile.allergyText} />

        <section
          role="alert"
          aria-labelledby="scan-error-title"
          className="rounded-2xl border border-[#FECACA] bg-white p-6 sm:p-8 dark:border-[#991B1B]/60 dark:bg-[#141418] space-y-5"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#991B1B] dark:bg-[#7F1D1D]/50 dark:text-[#FCA5A5]">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h1
                id="scan-error-title"
                className="text-xl font-bold text-[#09090B] dark:text-white"
              >
                Menu scan needs another look
              </h1>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
                {scanError.message}
              </p>
              <p className="text-xs font-mono text-[#71717A] dark:text-[#A1A1AA] pt-1">
                Code: {scanError.code} · Allergy Passport preserved (
                {profile.allergyText || 'default'})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setScanError(null)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Try Again</span>
            </button>

            <button
              type="button"
              onClick={() => handleRunSampleMenu('th')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-5 py-3 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7]/70 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white dark:hover:bg-[#27272A] cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Use Sample Thai Menu</span>
            </button>

            <button
              type="button"
              onClick={() => handleRunSampleMenu('ur')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-5 py-3 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7]/70 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white dark:hover:bg-[#27272A] cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Use Sample Urdu Menu</span>
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <ActivePassportStrip allergyText={profile.allergyText} />

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#09090B] dark:text-white">
            Scan a Foreign Menu
          </h1>
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Use your live camera, upload a menu photo, or test the full flow
            instantly with our Sample Thai or Urdu Menu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleRunSampleMenu('th')}
            disabled={isAnalyzing}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#09090B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#27272A] disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Try Sample Thai Menu</span>
          </button>

          <button
            type="button"
            onClick={() => handleRunSampleMenu('ur')}
            disabled={isAnalyzing}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#F4F4F5] disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-[#27272A] dark:bg-[#141418] dark:text-white dark:hover:bg-[#1F1F24] cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Try Sample Urdu Menu</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Menu capture method"
        className="inline-flex rounded-xl border border-[#E4E4E7] bg-white p-1 dark:border-[#27272A] dark:bg-[#141418]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'upload'}
          onClick={() => setMode('upload')}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            mode === 'upload'
              ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
              : 'text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white'
          }`}
        >
          <Upload className="w-4 h-4" aria-hidden="true" />
          <span>Photo Upload</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'camera'}
          onClick={() => setMode('camera')}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            mode === 'camera'
              ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
              : 'text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" aria-hidden="true" />
          <span>Live Camera</span>
        </button>
      </div>

      {/* Analyzing State */}
      {isAnalyzing ? (
        <section
          aria-live="polite"
          aria-label="Analyzing menu"
          className="grid grid-cols-1 md:grid-cols-12 gap-6 rounded-2xl border border-[#E4E4E7] bg-white p-6 dark:border-[#27272A] dark:bg-[#141418]"
        >
          <div className="md:col-span-5 relative overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#09090B] aspect-3/4 max-h-80 mx-auto w-full dark:border-[#27272A]">
            {previewDataUrl && (
              <img
                src={previewDataUrl}
                alt="Menu being analyzed"
                className="h-full w-full object-cover opacity-80"
              />
            )}
            <div
              aria-hidden="true"
              className="animate-scan-beam absolute inset-x-0 top-0 h-1 bg-white shadow-[0_0_20px_rgba(255,255,255,0.9)]"
            />
          </div>

          <div className="md:col-span-7 flex flex-col justify-center space-y-5">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-[#09090B] dark:text-white">
                Analyzing menu ingredients…
              </h2>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
                Checking every visible dish against your Allergy Passport (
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
                        ? 'text-[#09090B] dark:text-white'
                        : 'text-[#A1A1AA] dark:text-[#52525B]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-mono ${
                        done
                          ? 'bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D] dark:text-[#86EFAC]'
                          : current
                          ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
                          : 'border border-[#E4E4E7] dark:border-[#27272A]'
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
        <section className="rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 dark:border-[#27272A] dark:bg-[#141418] space-y-4">
          {cameraError ? (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7]/50 p-6 text-center space-y-4 dark:border-[#92400E]/60 dark:bg-[#78350F]/20">
              <p className="text-sm font-medium text-[#92400E] dark:text-[#FCD34D]">
                {cameraError}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setMode('upload')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#09090B] px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-[#09090B]"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Switch to Photo Upload</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRunSampleMenu('th')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-semibold text-[#09090B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white"
                >
                  <span>Try Sample Thai Menu</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRunSampleMenu('ur')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-sm font-semibold text-[#09090B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white"
                >
                  <span>Try Sample Urdu Menu</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl bg-[#09090B] aspect-4/3 max-h-[480px] w-full">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  className="h-full w-full object-cover"
                />
                {/* Corner framing guides */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 border border-white/25 rounded-xl"
                >
                  <span className="absolute -top-px -left-px h-6 w-6 border-t-2 border-l-2 border-white rounded-tl-lg" />
                  <span className="absolute -top-px -right-px h-6 w-6 border-t-2 border-r-2 border-white rounded-tr-lg" />
                  <span className="absolute -bottom-px -left-px h-6 w-6 border-b-2 border-l-2 border-white rounded-bl-lg" />
                  <span className="absolute -bottom-px -right-px h-6 w-6 border-b-2 border-r-2 border-white rounded-br-lg" />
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
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-4 text-xs font-semibold text-[#09090B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white"
                  >
                    <FlipHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span>Flip Camera</span>
                  </button>

                  {torchSupported && (
                    <button
                      type="button"
                      onClick={toggleTorch}
                      className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-4 text-xs font-semibold ${
                        torchOn
                          ? 'border-[#09090B] bg-[#09090B] text-white dark:border-white dark:bg-white dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#F7F7F8] text-[#09090B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white'
                      }`}
                    >
                      <Zap className="w-4 h-4" aria-hidden="true" />
                      <span>{torchOn ? 'Flash On' : 'Flash'}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!cameraActive}
                  onClick={handleCapturePhoto}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#09090B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#27272A] disabled:opacity-40 dark:bg-white dark:text-[#09090B]"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Capture Menu</span>
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        /* Photo Upload Mode */
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 dark:border-[#27272A] dark:bg-[#141418] space-y-4">
            {previewDataUrl ? (
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] dark:border-[#27272A] dark:bg-[#0B0B0D]">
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
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-4 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7]/70 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>Retake / Choose Another</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAnalyzePhoto}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#09090B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] cursor-pointer"
                  >
                    <span>Analyze Menu Photo</span>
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
                    ? 'border-[#09090B] bg-[#F4F4F5] dark:border-white dark:bg-[#1F1F24]'
                    : 'border-[#E4E4E7] bg-[#F7F7F8] dark:border-[#27272A] dark:bg-[#0B0B0D]'
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-[#E4E4E7] text-[#09090B] dark:bg-[#141418] dark:border-[#27272A] dark:text-white mb-4">
                  <ImagePlus className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-[#09090B] dark:text-white">
                  Drop a menu photograph here
                </p>
                <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  JPEG, PNG, or WebP · Processed in memory and never stored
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
                  className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#09090B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] cursor-pointer"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Choose Menu Photo</span>
                </button>
              </div>
            )}
          </div>

          {/* Photo Quality Tips */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 dark:border-[#27272A] dark:bg-[#141418] space-y-4">
            <h2 className="text-sm font-semibold text-[#09090B] dark:text-white">
              Tips for accurate safety checks
            </h2>
            <ul className="space-y-2.5 text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              <li>1. Hold camera flat above the page to avoid angled distortion.</li>
              <li>2. Tilt slightly if laminated menus reflect overhead table lights.</li>
              <li>3. Include both dish titles and ingredient sub-lines in frame.</li>
              <li>4. Blurry or shadowed sections are automatically flagged as Ask.</li>
            </ul>
          </aside>
        </section>
      )}
    </main>
  );
}

function ActivePassportStrip({ allergyText }: { allergyText: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#141418]">
      <div className="flex items-center gap-2.5 min-w-0">
        <ShieldCheck
          className="w-4 h-4 shrink-0 text-[#09090B] dark:text-white"
          aria-hidden="true"
        />
        <div className="text-xs sm:text-sm truncate">
          <span className="text-[#52525B] dark:text-[#A1A1AA]">
            Active Allergy Passport:{' '}
          </span>
          <span className="font-semibold text-[#09090B] dark:text-white">
            {allergyText.trim() || 'Not configured'}
          </span>
        </div>
      </div>

      <Link
        to="/profile"
        className="inline-flex min-h-[36px] items-center rounded-lg border border-[#E4E4E7] bg-[#F7F7F8] px-3 py-1 text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7]/70 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white whitespace-nowrap shrink-0"
      >
        Edit
      </Link>
    </div>
  );
}
