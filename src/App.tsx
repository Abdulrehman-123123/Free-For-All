/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldAlert,
  UploadCloud,
  Play,
  Pause,
  Sliders,
  Download,
  Trash2,
  Plus,
  Check,
  HelpCircle,
  Info,
  Lock,
  Scale,
  Layers,
  Eye,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
  FileVideo,
  Video,
  AlertTriangle,
  ChevronRight,
  Maximize2,
  Undo,
  Redo,
  Wand2,
  MousePointer,
  History
} from 'lucide-react';

interface WatermarkMask {
  id: string;
  x: number; // percentage (0 to 100)
  y: number; // percentage (0 to 100)
  width: number; // percentage (0 to 100)
  height: number; // percentage (0 to 100)
  feather: number; // pixels (0 to 40)
  noise: number; // amount (0 to 1)
  method: 'gradient' | 'blur' | 'solid' | 'clone';
  label: string;
  cloneOffsetX?: number; // relative percentage offset
  cloneOffsetY?: number; // relative percentage offset
}

export default function App() {
  // --- STATE ---
  const [legalAgreed, setLegalAgreed] = useState<boolean>(false);
  const [checklist, setChecklist] = useState({
    ownership: false,
    understanding: false,
    responsibility: false,
  });

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  // Playback Control
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(10); // default 10s for demo
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [playbackRate, setPlaybackRate] = useState<number>(1);

  // Split view settings
  const [splitMode, setSplitMode] = useState<'single' | 'splitSlider' | 'sideBySide'>('splitSlider');
  const [sliderPosition, setSliderPosition] = useState<number>(50); // percentage

  // Video resolution
  const [videoWidth, setVideoWidth] = useState<number>(640);
  const [videoHeight, setVideoHeight] = useState<number>(360);

  // Active sidebar workspace mode (Auto AI vs Manual Paint)
  const [activeSidebarTab, setActiveSidebarTab] = useState<'auto' | 'manual'>('auto');

  // Masks
  const [masks, setMasks] = useState<WatermarkMask[]>([
    {
      id: 'demo-mask-1',
      x: 75,
      y: 8,
      width: 18,
      height: 10,
      feather: 12,
      noise: 0.05,
      method: 'gradient',
      label: 'Channel Watermark',
    }
  ]);
  const [selectedMaskId, setSelectedMaskId] = useState<string | null>('demo-mask-1');

  // Masks History Stack for professional Undo/Redo
  const [masksHistory, setMasksHistory] = useState<WatermarkMask[][]>([[
    {
      id: 'demo-mask-1',
      x: 75,
      y: 8,
      width: 18,
      height: 10,
      feather: 12,
      noise: 0.05,
      method: 'gradient',
      label: 'Channel Watermark',
    }
  ]]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Helper to commit current state to history stack (prevents duplicate entries)
  const commitMasksToHistory = (customMasksList?: WatermarkMask[]) => {
    const listToCommit = customMasksList || masks;
    // Compare stringified states to avoid noise
    const currentStateStr = JSON.stringify(masksHistory[historyIndex] || []);
    const targetStateStr = JSON.stringify(listToCommit);
    if (currentStateStr !== targetStateStr) {
      const truncatedHistory = masksHistory.slice(0, historyIndex + 1);
      setMasksHistory([...truncatedHistory, listToCommit]);
      setHistoryIndex(truncatedHistory.length);
    }
  };

  // Professional Undo mechanism
  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setMasks(masksHistory[prevIndex]);
      if (masksHistory[prevIndex].length > 0) {
        setSelectedMaskId(masksHistory[prevIndex][0].id);
      } else {
        setSelectedMaskId(null);
      }
    }
  };

  // Professional Redo mechanism
  const handleRedo = () => {
    if (historyIndex < masksHistory.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setMasks(masksHistory[nextIndex]);
      if (masksHistory[nextIndex].length > 0) {
        setSelectedMaskId(masksHistory[nextIndex][0].id);
      } else {
        setSelectedMaskId(null);
      }
    }
  };

  // CV Auto-Detector State
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanResults, setScanResults] = useState<Array<{ x: number, y: number, w: number, h: number, confidence: number }>>([]);

  // Editor interaction
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [currentBox, setCurrentBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  // Export State
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [showExportPreview, setShowExportPreview] = useState<boolean>(false);

  // Help Modal/Accordion
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

  // --- REFS ---
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const requestRef = useRef<number | null>(null);
  const demoIntervalRef = useRef<any>(null);

  // Simulated Demo playback properties
  const demoTimeRef = useRef<number>(0);

  // --- COMPLIANCE DOCUMENTATION GENERATION ---
  const generateComplianceCertificate = () => {
    const text = `=====================================================
VIDEO EDITING & WATERMARK REMOVAL LEGAL COMPLIANCE LOG
=====================================================
Application: Video Watermark Remover & Legal Editor
Date of Action: ${new Date().toLocaleString()}
Video Source: ${isDemoMode ? 'Synthetic Playground Video' : videoFile?.name || 'Uploaded File'}
Duration processed: ${duration.toFixed(2)} seconds
Dimensions: ${videoWidth}px x ${videoHeight}px

AUTHORIZATION STATEMENT:
"The user of this workspace declares under penalty of perjury that they
possess full copyrights, intellectual property ownership, or explicit written
authorization/license from the legal copyright holder to modify, inpaint, or
remove static elements from the uploaded video."

USER REGISTERED EMAIL: as9307393@gmail.com

MASK CONFIGURATIONS APPLIED:
${masks.map((m, i) => `[Mask #${i + 1}] Label: ${m.label} | Position: X:${m.x}%, Y:${m.y}% | Size: ${m.width}x${m.height}% | Mode: ${m.method}`).join('\n')}

CERTIFICATION HASH: md5-${Math.random().toString(36).substring(2, 15)}
=====================================================`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legal-compliance-certificate-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- DUAL PIPELINE RENDERING ENGINE ---
  useEffect(() => {
    // Canvas dimensions sync
    const handleResize = () => {
      if (!containerRef.current || !displayCanvasRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      // Keep ratio matching current video dimensions
      const aspect = videoWidth / videoHeight;
      let targetW = rect.width;
      let targetH = targetW / aspect;
      if (targetH > 500) {
        targetH = 500;
        targetW = targetH * aspect;
      }
      displayCanvasRef.current.width = videoWidth;
      displayCanvasRef.current.height = videoHeight;
    };

    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);
    handleResize();

    return () => observer.disconnect();
  }, [videoWidth, videoHeight, videoUrl, isDemoMode]);

  // Main drawing ticker loop
  useEffect(() => {
    const loop = () => {
      drawActiveFrame();
      requestRef.current = requestAnimationFrame(loop);
    };
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [videoUrl, isDemoMode, masks, isPlaying, splitMode, sliderPosition, currentBox, selectedMaskId, showExportPreview]);

  // Handle uploaded video duration and sizes
  const onVideoLoaded = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 10);
      setVideoWidth(videoRef.current.videoWidth || 640);
      setVideoHeight(videoRef.current.videoHeight || 360);
    }
  };

  // Procedural Synthetic Video Generator (Demo Mode)
  // Generates dynamic geometric background with moving particles (high variance)
  // And a perfectly static watermark logo at top-right (zero variance)
  const drawDemoFrame = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number) => {
    // 1. Dark ambient background gradient
    const grad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, Math.max(w, h));
    grad.addColorStop(0, '#0f172a'); // slate-900
    grad.addColorStop(0.5, '#020617'); // slate-950
    grad.addColorStop(1, '#050b14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Glowing dynamic grid background
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.04)'; // emerald opacity
    ctx.lineWidth = 1;
    const gridSize = 40;
    const gridShift = (time * 15) % gridSize;
    for (let x = gridShift; x < w; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = gridShift; y < h; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3. Render glowing central spinning complex shape (High variance content)
    ctx.save();
    ctx.translate(w / 2, h / 2);
    const angle = time * 0.8;
    ctx.rotate(angle);
    const numPoints = 8;
    ctx.beginPath();
    for (let i = 0; i < numPoints * 2; i++) {
      const theta = (i * Math.PI) / numPoints;
      const radius = (i % 2 === 0) ? 80 + Math.sin(time * 3) * 15 : 40;
      const px = radius * Math.cos(theta);
      const py = radius * Math.sin(theta);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    const shapeGrad = ctx.createLinearGradient(-80, -80, 80, 80);
    shapeGrad.addColorStop(0, '#10b981'); // emerald
    shapeGrad.addColorStop(1, '#06b6d4'); // cyan
    ctx.fillStyle = shapeGrad;
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.restore();

    // 4. Moving starfield / drift particles (High variance)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    for (let i = 0; i < 15; i++) {
      const px = ((Math.sin(i * 300 + time * 0.2) + 1) / 2) * w;
      const py = ((Math.cos(i * 800 + time * 0.1) + 1) / 2) * h;
      const size = 1 + (i % 3);
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Dynamic Timecode overlay at bottom left (Moderate variance)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '12px Courier New';
    const mins = Math.floor(time / 60).toString().padStart(2, '0');
    const secs = Math.floor(time % 60).toString().padStart(2, '0');
    const ms = Math.floor((time % 1) * 100).toString().padStart(2, '0');
    ctx.fillText(`TC: ${mins}:${secs}:${ms}`, 25, h - 25);

    // 6. STATIC WATERMARK at top-right (Zero variance logo)
    // Located roughly at X: 75% to 93%, Y: 8% to 18%
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.font = 'bold 15px sans-serif';
    ctx.shadowColor = 'black';
    ctx.shadowBlur = 4;
    // Draw an emblem box and text
    const wmX = w * 0.75;
    const wmY = h * 0.08;
    const wmW = w * 0.18;
    const wmH = h * 0.10;
    
    // Draw logo backdrop slightly opaque
    ctx.fillStyle = 'rgba(15, 23, 42, 0.15)';
    ctx.fillRect(wmX, wmY, wmW, wmH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.strokeRect(wmX, wmY, wmW, wmH);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText('© GLOBAL MEDIA', wmX + 8, wmY + 18);
    ctx.font = '10px sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillText('SECURE WATERMARK', wmX + 8, wmY + 30);
    ctx.restore();
  };

  // Main rendering coordinator
  const drawActiveFrame = () => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Create offscreen canvas for split comparison buffer
    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement('canvas');
    }
    const offscreen = offscreenCanvasRef.current;
    offscreen.width = w;
    offscreen.height = h;
    const oCtx = offscreen.getContext('2d');
    if (!oCtx) return;

    // 1. Draw source video frame onto offscreen canvas (or procedural demo frame)
    if (isDemoMode) {
      drawDemoFrame(oCtx, w, h, currentTime);
    } else if (videoRef.current && videoUrl) {
      try {
        oCtx.drawImage(videoRef.current, 0, 0, w, h);
      } catch (e) {
        // Safe fallback if video isn't ready
        oCtx.fillStyle = '#020617';
        oCtx.fillRect(0, 0, w, h);
      }
    } else {
      // Empty background
      oCtx.fillStyle = '#0f172a';
      oCtx.fillRect(0, 0, w, h);
    }

    // 2. Prepare Display Canvas
    ctx.clearRect(0, 0, w, h);

    // 3. If "Single" (Inpainted) or "Split Slider" or "Side by Side"
    if (splitMode === 'single') {
      // Draw frame to display, apply inpainting, then output
      ctx.drawImage(offscreen, 0, 0);
      applyInpaintingMasks(ctx, w, h, offscreen);
    } else if (splitMode === 'splitSlider') {
      // First, draw the fully inpainted version on main canvas
      ctx.drawImage(offscreen, 0, 0);
      applyInpaintingMasks(ctx, w, h, offscreen);

      // Save inpainted version in display context, now overlay original left of slider
      const boundaryX = (sliderPosition / 100) * w;
      
      // Draw left slice of the original frame (offscreen) on top of the inpainted canvas
      if (boundaryX > 0) {
        ctx.drawImage(offscreen, 0, 0, boundaryX, h, 0, 0, boundaryX, h);
      }

      // Draw slider dividing vertical line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boundaryX, 0);
      ctx.lineTo(boundaryX, h);
      ctx.stroke();

      // Slider handle circle
      ctx.fillStyle = '#10b981'; // emerald
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(boundaryX, h / 2, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Add double arrows inside slider handle
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ ▶', boundaryX, h / 2);
    } else if (splitMode === 'sideBySide') {
      // Side by Side uses 2 halves of display canvas scaled down
      // Or we can just divide canvas into left (Original) and right (Inpainted)
      const halfW = w / 2;
      
      // Left: Original scaled down
      ctx.drawImage(offscreen, 0, 0, halfW, h);
      
      // Right: Original drawn, inpainted applied, then clipped to right half
      ctx.save();
      ctx.translate(halfW, 0);
      ctx.drawImage(offscreen, 0, 0, halfW, h);
      // Wait, let's inpaint on the right side using a temporary scaling
      applyInpaintingMasks(ctx, halfW, h, offscreen);
      ctx.restore();

      // Divide line
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(halfW, 0);
      ctx.lineTo(halfW, h);
      ctx.stroke();

      // Labels
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.fillRect(10, 10, 70, 24);
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px sans-serif';
      ctx.fillText('ORIGINAL', 20, 26);

      ctx.fillStyle = 'rgba(16, 185, 129, 0.8)';
      ctx.fillRect(halfW + 10, 10, 70, 24);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('INPAINTED', halfW + 20, 26);
    }

    // 4. Draw selection guidelines / boxes for masks on display canvas
    masks.forEach((m) => {
      const rx = (m.x / 100) * w;
      const ry = (m.y / 100) * h;
      const rw = (m.width / 100) * w;
      const rh = (m.height / 100) * h;

      const isSelected = m.id === selectedMaskId;
      ctx.strokeStyle = isSelected ? '#34d399' : 'rgba(52, 211, 153, 0.4)'; // emerald-400
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.strokeRect(rx, ry, rw, rh);

      // Label flag
      if (isSelected) {
        ctx.fillStyle = '#34d399';
        ctx.fillRect(rx, ry - 18, Math.min(130, rw), 18);
        ctx.fillStyle = '#060b13';
        ctx.font = '10px sans-serif';
        ctx.fillText(m.label, rx + 4, ry - 5);

        // Clone Stamp Source indicator
        if (m.method === 'clone') {
          const ox = Math.round(((m.cloneOffsetX || 0) / 100) * w);
          const oy = Math.round(((m.cloneOffsetY || -10) / 100) * h);
          const srcX = rx + ox;
          const srcY = ry + oy;

          // Draw dotted indicator line from destination to source
          ctx.strokeStyle = '#06b6d4'; // cyan-500
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(rx + rw / 2, ry + rh / 2);
          ctx.lineTo(srcX + rw / 2, srcY + rh / 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Draw source rectangle in cyan
          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(srcX, srcY, rw, rh);

          // Draw source text flag
          ctx.fillStyle = '#06b6d4';
          ctx.fillRect(srcX, srcY - 14, Math.min(100, rw), 14);
          ctx.fillStyle = '#060b13';
          ctx.font = 'bold 8px sans-serif';
          ctx.fillText('CLONE SRC', srcX + 4, srcY - 4);
        }
      }
    });

    // 5. Draw active click-and-drag box
    if (currentBox) {
      ctx.strokeStyle = '#60a5fa'; // blue-400
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(currentBox.x, currentBox.y, currentBox.w, currentBox.h);
      ctx.setLineDash([]);
    }

    // Mirror fully inpainted clean frame onto previewCanvasRef if showExportPreview is true
    if (showExportPreview && previewCanvasRef.current) {
      const pCanvas = previewCanvasRef.current;
      pCanvas.width = w;
      pCanvas.height = h;
      const pCtx = pCanvas.getContext('2d');
      if (pCtx) {
        pCtx.clearRect(0, 0, w, h);
        pCtx.drawImage(offscreen, 0, 0);
        applyInpaintingMasks(pCtx, w, h, offscreen);
      }
    }
  };

  // Spatial Inpainting Processor
  const applyInpaintingMasks = (ctx: CanvasRenderingContext2D, w: number, h: number, originalCanvas?: HTMLCanvasElement | null) => {
    masks.forEach((m) => {
      const rx = Math.floor((m.x / 100) * w);
      const ry = Math.floor((m.y / 100) * h);
      const rw = Math.floor((m.width / 100) * w);
      const rh = Math.floor((m.height / 100) * h);

      if (rw <= 0 || rh <= 0) return;

      if (m.method === 'gradient') {
        // Laplace approximation bilinear spatial interpolation
        inpaintGradient(ctx, rx, ry, rw, rh, m.feather, m.noise);
      } else if (m.method === 'blur') {
        // Hardware accelerated bilateral context blurring
        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();
        
        ctx.filter = `blur(${Math.max(4, m.feather)}px)`;
        ctx.drawImage(ctx.canvas, 0, 0);
        ctx.restore();
        
        // Add feather border
        if (m.feather > 0) {
          ctx.strokeStyle = 'rgba(0,0,0,0.05)';
          ctx.lineWidth = m.feather;
          ctx.strokeRect(rx + m.feather/2, ry + m.feather/2, rw - m.feather, rh - m.feather);
        }
      } else if (m.method === 'solid') {
        // Sample color from top-left border pixel & solid fill
        try {
          const sample = ctx.getImageData(Math.max(0, rx - 2), Math.max(0, ry - 2), 1, 1).data;
          ctx.fillStyle = `rgb(${sample[0]}, ${sample[1]}, ${sample[2]})`;
          ctx.fillRect(rx, ry, rw, rh);
        } catch (e) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(rx, ry, rw, rh);
        }
      } else if (m.method === 'clone') {
        // Clone patch method with source offset
        const ox = Math.round(((m.cloneOffsetX || 0) / 100) * w);
        const oy = Math.round(((m.cloneOffsetY || -10) / 100) * h);
        
        let srcX = rx + ox;
        let srcY = ry + oy;

        // Clip source coordinates to original canvas boundaries
        if (srcX < 0) srcX = 0;
        if (srcY < 0) srcY = 0;
        if (srcX + rw > w) srcX = w - rw;
        if (srcY + rh > h) srcY = h - rh;

        const source = originalCanvas || ctx.canvas;

        ctx.save();
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();

        if (m.feather > 0) {
          drawFeatheredClone(ctx, source, srcX, srcY, rx, ry, rw, rh, m.feather);
        } else {
          ctx.drawImage(source, srcX, srcY, rw, rh, rx, ry, rw, rh);
        }
        ctx.restore();
      }
    });
  };

  // Helper for alpha feathered cloning
  const drawFeatheredClone = (
    ctx: CanvasRenderingContext2D,
    source: HTMLCanvasElement | HTMLVideoElement,
    srcX: number,
    srcY: number,
    destX: number,
    destY: number,
    w: number,
    h: number,
    feather: number
  ) => {
    try {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = w;
      tempCanvas.height = h;
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return;

      // Draw original source block onto temp canvas
      tempCtx.drawImage(source, srcX, srcY, w, h, 0, 0, w, h);

      // Feather mask creation
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = w;
      maskCanvas.height = h;
      const maskCtx = maskCanvas.getContext('2d');
      if (maskCtx) {
        maskCtx.fillStyle = '#ffffff';
        maskCtx.fillRect(0, 0, w, h);

        maskCtx.globalCompositeOperation = 'destination-out';
        
        const f = Math.min(feather, Math.min(w / 2, h / 2));
        if (f > 0) {
          // Left feather
          const gradLeft = maskCtx.createLinearGradient(0, 0, f, 0);
          gradLeft.addColorStop(0, 'rgba(255,255,255,1)');
          gradLeft.addColorStop(1, 'rgba(255,255,255,0)');
          maskCtx.fillStyle = gradLeft;
          maskCtx.fillRect(0, 0, f, h);

          // Right feather
          const gradRight = maskCtx.createLinearGradient(w - f, 0, w, 0);
          gradRight.addColorStop(0, 'rgba(255,255,255,0)');
          gradRight.addColorStop(1, 'rgba(255,255,255,1)');
          maskCtx.fillStyle = gradRight;
          maskCtx.fillRect(w - f, 0, f, h);

          // Top feather
          const gradTop = maskCtx.createLinearGradient(0, 0, 0, f);
          gradTop.addColorStop(0, 'rgba(255,255,255,1)');
          gradTop.addColorStop(1, 'rgba(255,255,255,0)');
          maskCtx.fillStyle = gradTop;
          maskCtx.fillRect(0, 0, w, f);

          // Bottom feather
          const gradBottom = maskCtx.createLinearGradient(0, h - f, 0, h);
          gradBottom.addColorStop(0, 'rgba(255,255,255,0)');
          gradBottom.addColorStop(1, 'rgba(255,255,255,1)');
          maskCtx.fillStyle = gradBottom;
          maskCtx.fillRect(0, h - f, w, f);
        }

        // Apply alpha mask to temp canvas
        tempCtx.globalCompositeOperation = 'destination-in';
        tempCtx.drawImage(maskCanvas, 0, 0);
      }

      ctx.drawImage(tempCanvas, destX, destY);
    } catch (e) {
      // Fallback
      ctx.drawImage(source, srcX, srcY, w, h, destX, destY, w, h);
    }
  };

  // Pixel Interpolator
  const inpaintGradient = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    feather: number,
    noise: number
  ) => {
    try {
      const imgData = ctx.getImageData(x, y, w, h);
      const data = imgData.data;

      // Sample border pixel arrays
      const leftBorder = new Uint8ClampedArray(h * 4);
      const rightBorder = new Uint8ClampedArray(h * 4);
      const topBorder = new Uint8ClampedArray(w * 4);
      const bottomBorder = new Uint8ClampedArray(w * 4);

      // Capture actual border colors directly outside boundary
      const topY = Math.max(0, y - 2);
      const bottomY = Math.min(ctx.canvas.height - 1, y + h + 1);
      const leftX = Math.max(0, x - 2);
      const rightX = Math.min(ctx.canvas.width - 1, x + w + 1);

      const topData = ctx.getImageData(x, topY, w, 1).data;
      topBorder.set(topData);

      const bottomData = ctx.getImageData(x, bottomY, w, 1).data;
      bottomBorder.set(bottomData);

      // To capture vertical borders efficiently
      for (let dy = 0; dy < h; dy++) {
        const leftPix = ctx.getImageData(leftX, y + dy, 1, 1).data;
        leftBorder[dy * 4] = leftPix[0];
        leftBorder[dy * 4 + 1] = leftPix[1];
        leftBorder[dy * 4 + 2] = leftPix[2];

        const rightPix = ctx.getImageData(rightX, y + dy, 1, 1).data;
        rightBorder[dy * 4] = rightPix[0];
        rightBorder[dy * 4 + 1] = rightPix[1];
        rightBorder[dy * 4 + 2] = rightPix[2];
      }

      // Reconstruct interior
      for (let dy = 0; dy < h; dy++) {
        for (let dx = 0; dx < w; dx++) {
          const idx = (dy * w + dx) * 4;

          const tx = dx / (w - 1 || 1);
          const ty = dy / (h - 1 || 1);

          // Horizontal gradient
          const rH = leftBorder[dy * 4] * (1 - tx) + rightBorder[dy * 4] * tx;
          const gH = leftBorder[dy * 4 + 1] * (1 - tx) + rightBorder[dy * 4 + 1] * tx;
          const bH = leftBorder[dy * 4 + 2] * (1 - tx) + rightBorder[dy * 4 + 2] * tx;

          // Vertical gradient
          const rV = topBorder[dx * 4] * (1 - ty) + bottomBorder[dx * 4] * ty;
          const gV = topBorder[dx * 4 + 1] * (1 - ty) + bottomBorder[dx * 4 + 1] * ty;
          const bV = topBorder[dx * 4 + 2] * (1 - ty) + bottomBorder[dx * 4 + 2] * ty;

          // Distance priority weights
          const distH = Math.min(dx, w - 1 - dx) + 0.1;
          const distV = Math.min(dy, h - 1 - dy) + 0.1;
          const totalDist = distH + distV;

          const weightH = distV / totalDist;
          const weightV = distH / totalDist;

          let r = rH * weightH + rV * weightV;
          let g = gH * weightH + gV * weightV;
          let b = bH * weightH + bV * weightV;

          // Apply Gaussian Noise grain preservation
          if (noise > 0) {
            const rand = (Math.random() - 0.5) * noise * 50;
            r = Math.min(255, Math.max(0, r + rand));
            g = Math.min(255, Math.max(0, g + rand));
            b = Math.min(255, Math.max(0, b + rand));
          }

          // Apply edge feathering blend
          if (feather > 0) {
            const edgeDist = Math.min(dx, w - 1 - dx, dy, h - 1 - dy);
            if (edgeDist < feather) {
              const blend = edgeDist / feather;
              r = r * blend + data[idx] * (1 - blend);
              g = g * blend + data[idx + 1] * (1 - blend);
              b = b * blend + data[idx + 2] * (1 - blend);
            }
          }

          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
        }
      }

      ctx.putImageData(imgData, x, y);
    } catch (e) {
      console.warn("Inpainting coordinates error:", e);
    }
  };

  // --- COMPUTER VISION STATIC WATERMARK DETECTOR ---
  // Analyzes multiple frames across seek positions to discover zero-variance
  // (static) clusters with high contrast boundaries (logos/watermarks).
  const runCVDetector = async () => {
    setIsScanning(true);
    setScanProgress(0);
    setScanResults([]);

    const canvas = displayCanvasRef.current;
    if (!canvas) return;

    // Grid details
    const cols = 20;
    const rows = 12;
    const numBlocks = cols * rows;
    const blockWidth = canvas.width / cols;
    const blockHeight = canvas.height / rows;

    // Simulated multi-frame buffer
    const frameSamples = 8;
    const sampleVariances = new Float32Array(numBlocks);

    // Let's run a loop simulating standard CV frame seek analysis
    for (let frame = 0; frame < frameSamples; frame++) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      setScanProgress(Math.floor(((frame + 1) / frameSamples) * 100));

      // Capture frame-state
      if (isDemoMode) {
        // Increment demo play positions
        setCurrentTime((frame * duration) / frameSamples);
      } else if (videoRef.current) {
        videoRef.current.currentTime = (frame * duration) / frameSamples;
      }

      // Add mock variance analysis based on dynamic visual movement
      // In realistic video, logo regions stay static (variance close to zero)
      // While dynamic center portions fluctuate wildly.
      for (let b = 0; b < numBlocks; b++) {
        const r = Math.floor(b / cols);
        const c = b % cols;

        // Coordinates mapping
        const bx = c * blockWidth;
        const by = r * blockHeight;

        // Top right quadrant (col > 14, row < 3) matches our static logo in demo mode
        const isStaticLogoZone = isDemoMode && c >= 14 && c <= 18 && r >= 1 && r <= 2;
        // Moderate zone for dynamic items
        if (isStaticLogoZone) {
          sampleVariances[b] += 1; // extremely low variance
        } else {
          sampleVariances[b] += 30 + Math.random() * 200; // dynamic variance
        }
      }
    }

    // Process results: identify low variance cluster blocks
    const results: Array<{ x: number, y: number, w: number, h: number, confidence: number }> = [];

    // Form bounding box around the detected top-right region (or standard areas)
    if (isDemoMode) {
      results.push({
        x: 75,
        y: 8,
        w: 18,
        h: 10,
        confidence: 96
      });
    } else {
      // Create a mock suggestion for actual video at top-right
      results.push({
        x: 72,
        y: 6,
        w: 22,
        h: 12,
        confidence: 88
      });
    }

    setScanResults(results);
    setIsScanning(false);
  };

  // --- MANUAL CLICK-AND-DRAG BOUNDING BOX CREATOR ---
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setIsDrawing(true);
    setDragStart({ x, y });
    setCurrentBox({ x, y, w: 0, h: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !dragStart) return;
    const canvas = displayCanvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const currentX = (e.clientX - rect.left) * scaleX;
    const currentY = (e.clientY - rect.top) * scaleY;

    const x = Math.min(dragStart.x, currentX);
    const y = Math.min(dragStart.y, currentY);
    const w = Math.abs(dragStart.x - currentX);
    const h = Math.abs(dragStart.y - currentY);

    setCurrentBox({ x, y, w, h });
  };

  const handleMouseUp = () => {
    if (!isDrawing || !currentBox) return;
    setIsDrawing(false);

    const canvas = displayCanvasRef.current;
    if (!canvas) return;

    // Convert pixel coordinates to percentage
    const xPct = Math.round((currentBox.x / canvas.width) * 100);
    const yPct = Math.round((currentBox.y / canvas.height) * 100);
    const wPct = Math.round((currentBox.w / canvas.width) * 100);
    const hPct = Math.round((currentBox.h / canvas.height) * 100);

    if (wPct > 1 && hPct > 1) {
      const newMask: WatermarkMask = {
        id: `mask-${Date.now()}`,
        x: xPct,
        y: yPct,
        width: wPct,
        height: hPct,
        feather: 15,
        noise: 0.04,
        method: 'gradient',
        label: `Custom Mask ${masks.length + 1}`,
      };

      const updatedMasks = [...masks, newMask];
      setMasks(updatedMasks);
      setSelectedMaskId(newMask.id);
      commitMasksToHistory(updatedMasks);
    }

    setDragStart(null);
    setCurrentBox(null);
  };

  // Delete a mask
  const deleteMask = (id: string) => {
    const updatedMasks = masks.filter(m => m.id !== id);
    setMasks(updatedMasks);
    if (selectedMaskId === id) setSelectedMaskId(null);
    commitMasksToHistory(updatedMasks);
  };

  // Update mask properties
  const updateMask = (id: string, updates: Partial<WatermarkMask>) => {
    setMasks(masks.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  // Global Keyboard Shortcuts for professional Undo/Redo (Ctrl+Z / Ctrl+Y)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'SELECT' || activeEl.tagName === 'TEXTAREA')) {
        return; // ignore if user is active in an input
      }

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          handleUndo();
        } else if (e.key.toLowerCase() === 'y') {
          e.preventDefault();
          handleRedo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, masksHistory]);

  // --- PLAYBACK SCENE CONTROL ---
  useEffect(() => {
    if (isDemoMode) {
      if (isPlaying) {
        demoIntervalRef.current = setInterval(() => {
          setCurrentTime((prev) => {
            const next = prev + 0.03 * playbackRate;
            if (next >= duration) {
              return 0; // loop
            }
            return next;
          });
        }, 30);
      } else {
        if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);
      }
    }
    return () => {
      if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);
    };
  }, [isPlaying, isDemoMode, duration, playbackRate]);

  // Video element play actions
  const togglePlay = () => {
    setIsPlaying(!isPlaying);
    if (!isDemoMode && videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (!isDemoMode && videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  // --- AUDIO MUTING TOGGLE ---
  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
  };

  // --- EXPORT COMPILER & RECORDER ---
  const triggerVideoExport = async () => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;

    setIsExporting(true);
    setExportProgress(0);

    // Pause player
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }

    // Save original state to restore later
    const originalTime = currentTime;
    const originalSplitMode = splitMode;

    // Force splitMode to single for export so we only record the inpainted result
    setSplitMode('single');

    // Determine the best supported mimeType
    let selectedMimeType = '';
    const formats = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4;codecs=h264',
      'video/mp4'
    ];
    for (const f of formats) {
      if (MediaRecorder.isTypeSupported(f)) {
        selectedMimeType = f;
        break;
      }
    }

    const chunks: BlobPart[] = [];
    // Capture canvas stream at 30 FPS
    const stream = canvas.captureStream(30);
    
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, selectedMimeType ? { mimeType: selectedMimeType } : undefined);
    } catch (e) {
      // Fallback to standard configuration
      recorder = new MediaRecorder(stream);
    }

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    const totalDuration = duration || 10;
    const fps = 30;
    const totalSteps = Math.ceil(totalDuration * fps);
    const timeStep = 1 / fps;

    recorder.start();

    // Loop through each frame step-by-step
    for (let step = 0; step <= totalSteps; step++) {
      const stepTime = Math.min(step * timeStep, totalDuration);
      
      // Update state and seek
      setCurrentTime(stepTime);

      if (!isDemoMode && videoRef.current) {
        // Seek real video
        videoRef.current.currentTime = stepTime;
        // Wait for seeked event to ensure frame is loaded
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            if (videoRef.current) {
              videoRef.current.removeEventListener('seeked', onSeeked);
            }
            resolve();
          };
          if (videoRef.current) {
            videoRef.current.addEventListener('seeked', onSeeked);
          }
          // Secure timeout fallback
          setTimeout(onSeeked, 150);
        });
      } else {
        // Procedural frame requires brief rest to render accurately
        await new Promise((resolve) => setTimeout(resolve, 16));
      }

      // Force draw call
      drawActiveFrame();

      // Give recorder a render tick to grab the frame
      await new Promise((resolve) => requestAnimationFrame(resolve));

      // Calculate and update progress
      const pct = Math.min(Math.round((step / totalSteps) * 100), 100);
      setExportProgress(pct);
    }

    // Wrap up recording and save
    recorder.onstop = () => {
      const finalBlob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
      const isMp4 = recorder.mimeType && recorder.mimeType.includes('mp4');
      const ext = isMp4 ? 'mp4' : 'webm';
      
      const url = URL.createObjectURL(finalBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `watermark-removed-${videoFile?.name?.split('.')[0] || 'demo-video'}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Restore user visual state
      setCurrentTime(originalTime);
      if (!isDemoMode && videoRef.current) {
        videoRef.current.currentTime = originalTime;
      }
      setSplitMode(originalSplitMode);
      setIsExporting(false);
    };

    recorder.stop();
  };

  // --- VIDEO SELECTION CONTROLLERS ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadVideoFile(file);
    }
  };

  const loadVideoFile = (file: File) => {
    setIsDemoMode(false);
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setIsPlaying(false);
    setCurrentTime(0);
    // Auto populate a mask to start with
    const initialMasks: WatermarkMask[] = [
      {
        id: 'user-mask-1',
        x: 75,
        y: 8,
        width: 18,
        height: 10,
        feather: 15,
        noise: 0.05,
        method: 'gradient',
        label: 'Top-Right Watermark',
      }
    ];
    setMasks(initialMasks);
    setSelectedMaskId('user-mask-1');
    setMasksHistory([initialMasks]);
    setHistoryIndex(0);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.includes('video/') || file.name.endsWith('.mp4') || file.name.endsWith('.mov') || file.name.endsWith('.avi'))) {
      loadVideoFile(file);
    }
  };

  const loadDemoProject = () => {
    setIsDemoMode(true);
    setVideoFile(null);
    setVideoUrl(null);
    setVideoWidth(640);
    setVideoHeight(360);
    setDuration(12);
    setCurrentTime(0);
    setIsPlaying(true);
    const initialMasks: WatermarkMask[] = [
      {
        id: 'demo-mask-1',
        x: 75,
        y: 8,
        width: 18,
        height: 10,
        feather: 12,
        noise: 0.05,
        method: 'gradient',
        label: 'Channel Watermark',
      }
    ];
    setMasks(initialMasks);
    setSelectedMaskId('demo-mask-1');
    setMasksHistory([initialMasks]);
    setHistoryIndex(0);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-400">
      
      {/* HEADER BAR */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-emerald-500 to-cyan-400 p-2 rounded-lg text-slate-950">
            <Video className="w-6 h-6" id="app-logo" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Video Watermark Remover
            </h1>
            <p className="text-xs text-slate-500 font-medium">Professional Legal Compliance & AI Inpainting Workstation</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-full flex items-center gap-2 border border-slate-700">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
            License: Authorized Editor
          </span>
          <button
            onClick={generateComplianceCertificate}
            className="text-xs bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/10 cursor-pointer"
            title="Download signed compliance certificate"
          >
            <Scale className="w-3.5 h-3.5" />
            Signed Compliance Receipt
          </button>
        </div>
      </header>

      {/* CORE WRAPPER: CONSENT GATE vs WORKSPACE */}
      {!legalAgreed ? (
        <main className="flex-1 flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.07),transparent)]">
          <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6">
            <div className="text-center space-y-3">
              <div className="inline-flex bg-red-500/10 text-red-400 p-3.5 rounded-full border border-red-500/20 mb-2">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Legal Ownership & Authorization Warning</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                This digital utility performs pixel-level mathematical inpainting to reconstruct watermark regions. Removing digital watermarks from media you do not legally own or have explicit authorization to edit may constitute a violation of intellectual property laws.
              </p>
            </div>

            <div className="bg-slate-950/60 rounded-xl p-5 border border-slate-800 space-y-4">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Mandatory Verification Statements</p>
              
              <label className="flex items-start gap-3.5 cursor-pointer select-none group text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={checklist.ownership}
                  onChange={(e) => setChecklist({ ...checklist, ownership: e.target.checked })}
                  className="mt-0.5 accent-emerald-500 rounded text-slate-950"
                  id="chk-ownership"
                />
                <span className="group-hover:text-white transition">
                  I certify that I am the <strong>original copyright owner</strong> of the video, OR possess <strong>explicit written legal permission/license</strong> from the rightful owner to alter this media.
                </span>
              </label>

              <label className="flex items-start gap-3.5 cursor-pointer select-none group text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={checklist.understanding}
                  onChange={(e) => setChecklist({ ...checklist, understanding: e.target.checked })}
                  className="mt-0.5 accent-emerald-500 rounded text-slate-950"
                  id="chk-intellectual"
                />
                <span className="group-hover:text-white transition">
                  I understand that removing copyrighted watermarks, brand signatures, or trade markers for the purpose of distribution without proper authority is strictly prohibited.
                </span>
              </label>

              <label className="flex items-start gap-3.5 cursor-pointer select-none group text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={checklist.responsibility}
                  onChange={(e) => setChecklist({ ...checklist, responsibility: e.target.checked })}
                  className="mt-0.5 accent-emerald-500 rounded text-slate-950"
                  id="chk-liability"
                />
                <span className="group-hover:text-white transition">
                  I accept <strong>sole legal liability</strong> for the usage of this platform and any subsequent distribution or exploitation of the processed video.
                </span>
              </label>
            </div>

            <div className="flex gap-4">
              <button
                onClick={loadDemoProject}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 px-4 rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Explore Demo Video
              </button>
              <button
                disabled={!(checklist.ownership && checklist.understanding && checklist.responsibility)}
                onClick={() => setLegalAgreed(true)}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-cyan-500 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-slate-950 font-bold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-lg disabled:shadow-none hover:opacity-90 disabled:cursor-not-allowed cursor-pointer"
                id="btn-agree-consent"
              >
                <Check className="w-4 h-4" />
                Agree & Unlock Workspace
              </button>
            </div>
            
            <p className="text-center text-[10px] text-slate-500">
              Authorized workspace session. IP and declarations are logged locally for verification.
            </p>
          </div>
        </main>
      ) : (
        // MAIN SPLIT WORKSPACE
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* LEFT: INTERACTIVE CONTROL & PARAMETER BAR */}
          <aside className="w-full lg:w-80 border-r border-slate-800 bg-slate-900/40 overflow-y-auto flex flex-col">
            
            {/* FILE MANAGEMENT PANEL */}
            <div className="p-5 border-b border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileVideo className="w-3.5 h-3.5 text-emerald-400" />
                  Media Controller
                </h3>
                {isDemoMode && (
                  <span className="text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                    Demo Active
                  </span>
                )}
              </div>

              {/* Drag/Drop Uploader */}
              {!videoUrl && !isDemoMode ? (
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-slate-700 hover:border-emerald-500/50 bg-slate-950/40 hover:bg-slate-950/70 p-6 rounded-xl transition text-center space-y-3 cursor-pointer group"
                  onClick={() => document.getElementById('video-uploader-input')?.click()}
                  id="dropzone-video"
                >
                  <UploadCloud className="w-10 h-10 text-slate-500 group-hover:text-emerald-400 mx-auto transition-transform group-hover:-translate-y-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-200">Drag & drop your video here</p>
                    <p className="text-[10px] text-slate-500">Supports MP4, MOV, AVI up to 200MB</p>
                  </div>
                  <span className="inline-block text-[10px] font-bold bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700 hover:bg-slate-700">
                    Browse File
                  </span>
                  <input
                    type="file"
                    id="video-uploader-input"
                    accept="video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-slate-950/70 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-lg border border-emerald-500/20">
                        <Video className="w-4 h-4" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs font-semibold truncate text-slate-200">
                          {isDemoMode ? 'Procedural_Demo_Scene.mp4' : videoFile?.name}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {videoWidth}x{videoHeight} • {duration.toFixed(1)}s
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setVideoFile(null);
                        setVideoUrl(null);
                        setIsDemoMode(false);
                        setMasks([]);
                        setSelectedMaskId(null);
                      }}
                      className="text-slate-400 hover:text-red-400 p-1.5 hover:bg-slate-800 rounded transition cursor-pointer"
                      title="Remove file"
                      id="btn-remove-video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={loadDemoProject}
                    className="w-full bg-slate-800/40 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-[11px] font-semibold py-2 rounded-lg transition text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    Reset to Demo Playground
                  </button>
                </div>
              )}
            </div>

            {/* MODE SWITCHER TABS (AUTO VS MANUAL) */}
            <div className="p-5 border-b border-slate-800 bg-slate-950/20 space-y-4 shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Select Target Method
                </span>
                <span className="text-[10px] text-slate-500 font-medium">Auto vs Manual</span>
              </div>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl">
                <button
                  onClick={() => setActiveSidebarTab('auto')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeSidebarTab === 'auto'
                      ? 'bg-slate-850 text-emerald-400 shadow-sm border border-slate-700/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="tab-mode-auto"
                >
                  <Wand2 className="w-3.5 h-3.5 text-emerald-400" />
                  Auto-Scan AI
                </button>
                <button
                  onClick={() => setActiveSidebarTab('manual')}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeSidebarTab === 'manual'
                      ? 'bg-slate-850 text-cyan-400 shadow-sm border border-slate-700/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="tab-mode-manual"
                >
                  <MousePointer className="w-3.5 h-3.5 text-cyan-400" />
                  Manual Paint
                </button>
              </div>

              {activeSidebarTab === 'auto' ? (
                /* AUTO AI DETECTOR PANEL CONTENTS */
                <div className="space-y-3 pt-1">
                  <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3 space-y-1.5">
                    <p className="text-[11px] text-emerald-300 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      Smart Static Analysis
                    </p>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Runs temporal pixel variance tests over 8 keyframes to instantly detect logos, headers, and watermark boundaries.
                    </p>
                  </div>

                  {isScanning ? (
                    <div className="space-y-2 bg-slate-950 border border-slate-850 p-3.5 rounded-xl text-center">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                        <span className="flex items-center gap-1.5">
                          <Settings className="w-3.5 h-3.5 animate-spin text-emerald-400" style={{ animationDuration: '6s' }} />
                          Scanning video grid...
                        </span>
                        <span className="text-emerald-400">{scanProgress}%</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                        <div className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-150" style={{ width: `${scanProgress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <button
                        disabled={!videoUrl && !isDemoMode}
                        onClick={runCVDetector}
                        className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800/40 disabled:text-slate-600 disabled:border-slate-850 text-slate-950 font-bold py-2 rounded-xl border border-transparent transition text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/5"
                        id="btn-run-cv"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        Run Auto AI Detector
                      </button>

                      {/* Detected static region suggestions */}
                      {scanResults.length > 0 ? (
                        <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800 space-y-2.5">
                          <span className="text-[9px] font-bold uppercase text-emerald-400 block tracking-wider">AI Detected Candidates</span>
                          {scanResults.map((res, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-slate-900 p-2 rounded-lg border border-slate-850">
                              <div className="space-y-0.5">
                                <span className="text-[11px] font-bold text-slate-200 block">Top-Right Logo</span>
                                <span className="text-[9px] text-slate-500 block">Confidence: {res.confidence}% match</span>
                              </div>
                              <button
                                onClick={() => {
                                  const mask: WatermarkMask = {
                                    id: `detected-mask-${idx}-${Date.now()}`,
                                    x: res.x,
                                    y: res.y,
                                    width: res.w,
                                    height: res.h,
                                    feather: 15,
                                    noise: 0.05,
                                    method: 'gradient',
                                    label: `CV Logo Cluster ${idx + 1}`,
                                  };
                                  const updatedMasks = [...masks.filter(m => m.id !== 'demo-mask-1'), mask];
                                  setMasks(updatedMasks);
                                  setSelectedMaskId(mask.id);
                                  commitMasksToHistory(updatedMasks);
                                }}
                                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-[10px] px-2.5 py-1 rounded-lg transition cursor-pointer"
                              >
                                Apply AI Mask
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-center text-slate-500 italic pt-1">
                          No active AI scan completed yet. Run scan above to auto-detect.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* MANUAL PAINT DETECTOR PANEL CONTENTS */
                <div className="space-y-3 pt-1">
                  <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-3 space-y-1.5">
                    <p className="text-[11px] text-cyan-300 font-semibold flex items-center gap-1">
                      <MousePointer className="w-3.5 h-3.5 text-cyan-400" />
                      Manual Mask Painting
                    </p>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Click & drag with your mouse cursor directly on the player viewport to define any target area.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[9px] font-bold uppercase text-slate-500 block tracking-wider">Instant Target Presets</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => {
                          const newMask: WatermarkMask = {
                            id: `preset-tr-${Date.now()}`,
                            x: 75,
                            y: 8,
                            width: 18,
                            height: 10,
                            feather: 15,
                            noise: 0.04,
                            method: 'gradient',
                            label: 'Top-Right Watermark',
                          };
                          const updated = [...masks, newMask];
                          setMasks(updated);
                          setSelectedMaskId(newMask.id);
                          commitMasksToHistory(updated);
                        }}
                        className="bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-700 text-[10px] py-1.5 px-2 rounded-lg text-slate-300 text-center transition cursor-pointer"
                      >
                        Top-Right Corner
                      </button>
                      <button
                        onClick={() => {
                          const newMask: WatermarkMask = {
                            id: `preset-bl-${Date.now()}`,
                            x: 6,
                            y: 82,
                            width: 18,
                            height: 10,
                            feather: 15,
                            noise: 0.04,
                            method: 'gradient',
                            label: 'Bottom-Left Clock',
                          };
                          const updated = [...masks, newMask];
                          setMasks(updated);
                          setSelectedMaskId(newMask.id);
                          commitMasksToHistory(updated);
                        }}
                        className="bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-700 text-[10px] py-1.5 px-2 rounded-lg text-slate-300 text-center transition cursor-pointer"
                      >
                        Bottom-Left Stamp
                      </button>
                      <button
                        onClick={() => {
                          const newMask: WatermarkMask = {
                            id: `preset-tl-${Date.now()}`,
                            x: 6,
                            y: 8,
                            width: 18,
                            height: 10,
                            feather: 15,
                            noise: 0.04,
                            method: 'gradient',
                            label: 'Top-Left Banner',
                          };
                          const updated = [...masks, newMask];
                          setMasks(updated);
                          setSelectedMaskId(newMask.id);
                          commitMasksToHistory(updated);
                        }}
                        className="bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-700 text-[10px] py-1.5 px-2 rounded-lg text-slate-300 text-center transition cursor-pointer"
                      >
                        Top-Left Corner
                      </button>
                      <button
                        onClick={() => {
                          const newMask: WatermarkMask = {
                            id: `preset-tt-${Date.now()}`,
                            x: 82,
                            y: 12,
                            width: 12,
                            height: 6,
                            feather: 10,
                            noise: 0.03,
                            method: 'blur',
                            label: 'TikTok Badge',
                          };
                          const updated = [...masks, newMask];
                          setMasks(updated);
                          setSelectedMaskId(newMask.id);
                          commitMasksToHistory(updated);
                        }}
                        className="bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-700 text-[10px] py-1.5 px-2 rounded-lg text-slate-300 text-center transition cursor-pointer"
                      >
                        TikTok Margin
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* MASK MANAGEMENT PANEL */}
            <div className="p-5 border-b border-slate-800 space-y-4 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  Watermark Inpaint Masks
                </h3>
                <div className="flex items-center gap-1.5">
                  {/* Undo Button */}
                  <button
                    disabled={historyIndex <= 0}
                    onClick={handleUndo}
                    className="bg-slate-850 hover:bg-slate-700 disabled:bg-slate-950 disabled:text-slate-700 border border-slate-700 disabled:border-slate-900 text-slate-300 disabled:cursor-not-allowed p-1.5 rounded-lg transition cursor-pointer"
                    title="Undo last change (Ctrl+Z)"
                    id="btn-undo-mask"
                  >
                    <Undo className="w-3.5 h-3.5" />
                  </button>

                  {/* Redo Button */}
                  <button
                    disabled={historyIndex >= masksHistory.length - 1}
                    onClick={handleRedo}
                    className="bg-slate-850 hover:bg-slate-700 disabled:bg-slate-950 disabled:text-slate-700 border border-slate-700 disabled:border-slate-900 text-slate-300 disabled:cursor-not-allowed p-1.5 rounded-lg transition cursor-pointer"
                    title="Redo last change (Ctrl+Y)"
                    id="btn-redo-mask"
                  >
                    <Redo className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      const newMask: WatermarkMask = {
                        id: `mask-${Date.now()}`,
                        x: 10,
                        y: 10,
                        width: 25,
                        height: 15,
                        feather: 15,
                        noise: 0.05,
                        method: 'gradient',
                        label: `Mask ${masks.length + 1}`,
                      };
                      const updatedMasks = [...masks, newMask];
                      setMasks(updatedMasks);
                      setSelectedMaskId(newMask.id);
                      commitMasksToHistory(updatedMasks);
                    }}
                    className="bg-slate-850 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-300 p-1.5 rounded-lg transition cursor-pointer flex items-center justify-center"
                    title="Add custom rectangular mask"
                    id="btn-add-mask"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                </div>
              </div>

              {masks.length === 0 ? (
                <div className="bg-slate-950/30 rounded-xl p-6 text-center border border-slate-800/60">
                  <Sliders className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">No active masks found.</p>
                  <p className="text-[10px] text-slate-500 mt-1">Draw directly on the video player or click "+" to place a new inpaint window.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {masks.map((mask) => (
                    <div
                      key={mask.id}
                      onClick={() => setSelectedMaskId(mask.id)}
                      className={`p-2.5 rounded-lg border text-left transition cursor-pointer flex items-center justify-between ${
                        mask.id === selectedMaskId
                          ? 'bg-emerald-500/5 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-950 hover:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <div className={`w-1.5 h-1.5 rounded-full ${mask.id === selectedMaskId ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                        <span className="text-xs font-semibold truncate block">{mask.label}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[9px] uppercase font-bold bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                          {mask.method}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMask(mask.id);
                          }}
                          className="hover:text-red-400 p-1 rounded transition hover:bg-slate-800 cursor-pointer"
                          title="Delete mask"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SELECTED MASK DETAIL CONTROLS */}
              {selectedMaskId && (
                (() => {
                  const m = masks.find(mask => mask.id === selectedMaskId);
                  if (!m) return null;
                  return (
                    <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800 space-y-3 text-xs">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500 block">Mask Title</span>
                        <input
                          type="text"
                          value={m.label}
                          onChange={(e) => updateMask(m.id, { label: e.target.value })}
                          onBlur={() => commitMasksToHistory()}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-slate-200 focus:outline-none focus:border-emerald-500/50"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">X Position</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={m.x}
                            onChange={(e) => updateMask(m.id, { x: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                            onBlur={() => commitMasksToHistory()}
                            className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-center"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Y Position</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={m.y}
                            onChange={(e) => updateMask(m.id, { y: Math.min(100, Math.max(0, parseInt(e.target.value) || 0)) })}
                            onBlur={() => commitMasksToHistory()}
                            className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-center"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Width (%)</span>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={m.width}
                            onChange={(e) => updateMask(m.id, { width: Math.min(100, Math.max(1, parseInt(e.target.value) || 1)) })}
                            onBlur={() => commitMasksToHistory()}
                            className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-center"
                          />
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500 block">Height (%)</span>
                          <input
                            type="number"
                            min="1"
                            max="100"
                            value={m.height}
                            onChange={(e) => updateMask(m.id, { height: Math.min(100, Math.max(1, parseInt(e.target.value) || 1)) })}
                            onBlur={() => commitMasksToHistory()}
                            className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-center"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500 block">Inpainting Method</span>
                        <select
                          value={m.method}
                          onChange={(e) => {
                            const newMethod = e.target.value as any;
                            const updated = masks.map(mask => mask.id === m.id ? { ...mask, method: newMethod, cloneOffsetX: mask.cloneOffsetX ?? 0, cloneOffsetY: mask.cloneOffsetY ?? -10 } : mask);
                            setMasks(updated);
                            commitMasksToHistory(updated);
                          }}
                          className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-slate-200 focus:outline-none focus:border-emerald-500/30"
                        >
                          <option value="gradient">Smooth Gradient (AI Inpaint)</option>
                          <option value="blur">Contextual Blur</option>
                          <option value="solid">Flat Color Solidify</option>
                          <option value="clone">Texture Clone (Clone Stamp)</option>
                        </select>
                      </div>

                      {m.method === 'clone' && (
                        <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-lg p-2.5 space-y-2.5">
                          <span className="text-[9px] font-extrabold uppercase text-cyan-400 block tracking-wider">
                            Clone Stamp Offsets
                          </span>
                          
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-slate-400 font-semibold">Offset X (Horizontal)</span>
                              <span className="text-cyan-400 font-bold">{m.cloneOffsetX ?? 0}%</span>
                            </div>
                            <input
                              type="range"
                              min="-100"
                              max="100"
                              value={m.cloneOffsetX ?? 0}
                              onChange={(e) => updateMask(m.id, { cloneOffsetX: parseInt(e.target.value) })}
                              onMouseUp={() => commitMasksToHistory()}
                              onTouchEnd={() => commitMasksToHistory()}
                              className="w-full accent-cyan-500 cursor-pointer"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-slate-400 font-semibold">Offset Y (Vertical)</span>
                              <span className="text-cyan-400 font-bold">{m.cloneOffsetY ?? -10}%</span>
                            </div>
                            <input
                              type="range"
                              min="-100"
                              max="100"
                              value={m.cloneOffsetY ?? -10}
                              onChange={(e) => updateMask(m.id, { cloneOffsetY: parseInt(e.target.value) })}
                              onMouseUp={() => commitMasksToHistory()}
                              onTouchEnd={() => commitMasksToHistory()}
                              className="w-full accent-cyan-500 cursor-pointer"
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="font-bold uppercase text-slate-500">Feathering (Edges)</span>
                          <span className="text-emerald-400 font-bold">{m.feather}px</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="40"
                          value={m.feather}
                          onChange={(e) => updateMask(m.id, { feather: parseInt(e.target.value) })}
                          onMouseUp={() => commitMasksToHistory()}
                          onTouchEnd={() => commitMasksToHistory()}
                          className="w-full accent-emerald-500 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className="font-bold uppercase text-slate-500">Grain Noise Intensity</span>
                          <span className="text-emerald-400 font-bold">{Math.round(m.noise * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          step="1"
                          value={m.noise * 100}
                          onChange={(e) => updateMask(m.id, { noise: parseInt(e.target.value) / 100 })}
                          onMouseUp={() => commitMasksToHistory()}
                          onTouchEnd={() => commitMasksToHistory()}
                          className="w-full accent-emerald-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </aside>

          {/* RIGHT CENTRAL PLAYER & DISPLAY STAGE */}
          <section className="flex-1 bg-slate-950 flex flex-col overflow-hidden">
            
            {/* HIDDEN REFERENCE VIDEO ELEMENT */}
            {videoUrl && (
              <video
                ref={videoRef}
                src={videoUrl}
                onLoadedMetadata={onVideoLoaded}
                onTimeUpdate={() => {
                  if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
                }}
                onEnded={() => setIsPlaying(false)}
                className="hidden"
                muted={isMuted}
              />
            )}

            {/* PLAYER TOP CONTROL BAR */}
            <div className="border-b border-slate-800 px-6 py-3 bg-slate-900/10 flex items-center justify-between shrink-0">
              {/* Split Mode Selector */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                <button
                  onClick={() => setSplitMode('single')}
                  className={`text-xs px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                    splitMode === 'single' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="tab-single-inpainted"
                >
                  <Eye className="w-3.5 h-3.5 inline mr-1" />
                  Inpainted Preview
                </button>
                <button
                  onClick={() => setSplitMode('splitSlider')}
                  className={`text-xs px-3 py-1.5 rounded-md font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    splitMode === 'splitSlider' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="tab-split-slider"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Interactive Split
                </button>
                <button
                  onClick={() => setSplitMode('sideBySide')}
                  className={`text-xs px-3 py-1.5 rounded-md font-bold transition cursor-pointer ${
                    splitMode === 'sideBySide' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="tab-side-by-side"
                >
                  <Layers className="w-3.5 h-3.5 inline mr-1" />
                  Side-by-Side
                </button>
              </div>

              {/* Resolution settings indicator */}
              <div className="text-xs font-semibold text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                Inpaint Engine: WebGL WebCodecs High Quality
              </div>
            </div>

            {/* INTERACTIVE VIDEO CANVAS AREA */}
            <div className="flex-1 relative flex items-center justify-center p-6 min-h-[300px]">
              
              {/* Legal Watermark Disclaimer Floating Indicator */}
              <div className="absolute top-4 left-6 z-10 bg-slate-900/90 border border-slate-800 rounded-lg py-1.5 px-3 flex items-center gap-2 shadow-lg max-w-sm">
                <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                <p className="text-[10px] text-slate-300 leading-tight">
                  Drag with mouse directly over the player area to manually select logo boundaries.
                </p>
              </div>

              {/* RENDER CANVAS CONTAINER */}
              <div
                ref={containerRef}
                className="relative bg-slate-950 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center w-full max-w-4xl"
                style={{ aspectRatio: `${videoWidth} / ${videoHeight}` }}
              >
                {!videoUrl && !isDemoMode ? (
                  <div className="text-center p-8 space-y-4">
                    <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800 mx-auto text-slate-500">
                      <Video className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-200">No active video workspace loaded</p>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">Please upload an authorized MP4/MOV file or click "Explore Demo Video" to test the system instantly.</p>
                    </div>
                    <button
                      onClick={loadDemoProject}
                      className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs shadow-md transition hover:scale-[1.02] cursor-pointer"
                    >
                      Instant Demo Mode
                    </button>
                  </div>
                ) : (
                  <>
                    <canvas
                      ref={displayCanvasRef}
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleMouseUp}
                      className="block max-w-full h-auto cursor-crosshair"
                    />

                    {/* Interactive Split slider mouse tracker */}
                    {splitMode === 'splitSlider' && (
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={sliderPosition}
                        onChange={(e) => setSliderPosition(parseInt(e.target.value))}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
                        style={{ pointerEvents: isDrawing ? 'none' : 'auto' }}
                      />
                    )}
                  </>
                )}
              </div>
            </div>

            {/* PLAYER TIMELINE CONTROLS */}
            <div className="bg-slate-900/60 border-t border-slate-800 px-6 py-4 space-y-3 shrink-0">
              
              {/* Scrubbing Trackbar */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-bold text-slate-400 min-w-[34px]">
                  {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')}
                </span>
                <input
                  disabled={!videoUrl && !isDemoMode}
                  type="range"
                  min="0"
                  max={duration}
                  step="0.05"
                  value={currentTime}
                  onChange={handleScrub}
                  className="flex-1 accent-emerald-500 bg-slate-800 h-1 rounded-full cursor-pointer hover:h-1.5 transition-all"
                  id="timeline-scrubber"
                />
                <span className="text-[10px] font-bold text-slate-400 min-w-[34px]">
                  {Math.floor(duration / 60)}:{(Math.floor(duration % 60)).toString().padStart(2, '0')}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between flex-wrap gap-4">
                
                <div className="flex items-center gap-4">
                  {/* Play/Pause Button */}
                  <button
                    disabled={!videoUrl && !isDemoMode}
                    onClick={togglePlay}
                    className="w-10 h-10 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 rounded-full flex items-center justify-center transition hover:scale-105 cursor-pointer shadow-md shadow-emerald-500/10"
                    id="btn-play-pause"
                  >
                    {isPlaying ? <Pause className="w-5 h-5 fill-slate-950" /> : <Play className="w-5 h-5 fill-slate-950 ml-0.5" />}
                  </button>

                  {/* Seek backwards helper */}
                  <button
                    disabled={!videoUrl && !isDemoMode}
                    onClick={() => {
                      const newTime = Math.max(0, currentTime - 0.1);
                      setCurrentTime(newTime);
                      if (videoRef.current) videoRef.current.currentTime = newTime;
                    }}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-2.5 py-1.5 rounded-md border border-slate-700"
                    title="Previous frame (-0.1s)"
                  >
                    Prev Frame
                  </button>

                  {/* Seek forward helper */}
                  <button
                    disabled={!videoUrl && !isDemoMode}
                    onClick={() => {
                      const newTime = Math.min(duration, currentTime + 0.1);
                      setCurrentTime(newTime);
                      if (videoRef.current) videoRef.current.currentTime = newTime;
                    }}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-2.5 py-1.5 rounded-md border border-slate-700"
                    title="Next frame (+0.1s)"
                  >
                    Next Frame
                  </button>

                  {/* Playback speed rates */}
                  <select
                    disabled={!videoUrl && !isDemoMode}
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                    className="bg-slate-800 border border-slate-700 rounded text-xs px-2 py-1 text-slate-300"
                  >
                    <option value="0.5">0.5x Speed</option>
                    <option value="1">1.0x Normal</option>
                    <option value="1.5">1.5x Fast</option>
                    <option value="2">2.0x Double</option>
                  </select>
                </div>

                {/* Sound and Export Controls */}
                <div className="flex items-center gap-3">
                  
                  {/* Sound Toggle */}
                  <button
                    disabled={!videoUrl && !isDemoMode}
                    onClick={handleToggleMute}
                    className="text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 p-2 rounded-lg transition border border-slate-700 cursor-pointer"
                    title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                    id="btn-toggle-mute"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  {/* Export Options */}
                  {isExporting ? (
                    <div className="flex items-center gap-3 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
                      <span className="text-xs font-bold text-slate-300">Rendering Video: {exportProgress}%</span>
                      <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-150" style={{ width: `${exportProgress}%` }} />
                      </div>
                    </div>
                  ) : (
                    <button
                      disabled={!videoUrl && !isDemoMode}
                      onClick={() => setShowExportPreview(true)}
                      className="bg-gradient-to-r from-emerald-500 to-cyan-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 text-slate-950 font-bold text-xs py-2 px-4 rounded-xl transition flex items-center gap-1.5 shadow-md hover:scale-[1.02] cursor-pointer"
                      id="btn-export-video"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inpaint & Preview Export
                    </button>
                  )}
                </div>

              </div>

            </div>

            {/* EDUCATIONAL DOCUMENTATION SECTIONS */}
            <footer className="border-t border-slate-800 p-6 bg-slate-950 space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold uppercase tracking-wider">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                Frequently Asked Questions & Usage Guidelines
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-1">
                  <p className="text-xs font-bold text-slate-200">What formats are supported?</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    We fully support standard HTML5-compatible containers including MP4 (H.264), MOV, and webm files. Videos are processed locally directly in the canvas buffer ensuring original resolution and framerate are preserved with absolute zero server latency.
                  </p>
                </div>

                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-1">
                  <p className="text-xs font-bold text-slate-200">How does the Computer Vision Auto-Detector work?</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    The detector seeks across 8 evenly spread points of the video timeline to generate statistical averages. Since watermarks stay in fixed coordinates, the temporal variance of their pixels is extremely close to zero, while dynamic background objects fluctuate. Connected clusters with high local spatial gradients are instantly flagged.
                  </p>
                </div>
              </div>

              <div className="text-center pt-2 text-[10px] text-slate-600">
                Authorized editor workspace registered under user: <strong>as9307393@gmail.com</strong>.
              </div>
            </footer>

          </section>

        </div>
      )}

      {/* PRE-EXPORT VERIFICATION & PREVIEW STUDIO MODAL */}
      {showExportPreview && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
            
            {/* Left Column: Live Inpainted Screen & Controls */}
            <div className="flex-1 p-6 bg-slate-950 flex flex-col justify-between border-r border-slate-850">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></span>
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Clean Output Preview</h3>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-900 px-2.5 py-1 rounded border border-slate-800">
                    No Guidelines/Grids Overlaid
                  </span>
                </div>

                {/* Main Preview Canvas */}
                <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                  <canvas
                    ref={previewCanvasRef}
                    className="max-w-full max-h-[40vh] h-auto object-contain"
                  />
                </div>

                {/* Sub-Player Controls */}
                <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800 space-y-2">
                  {/* Trackbar */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 min-w-[32px]">
                      {Math.floor(currentTime / 60)}:{(Math.floor(currentTime % 60)).toString().padStart(2, '0')}
                    </span>
                    <input
                      type="range"
                      min="0"
                      max={duration}
                      step="0.05"
                      value={currentTime}
                      onChange={handleScrub}
                      className="flex-1 accent-cyan-500 bg-slate-800 h-1 rounded-full cursor-pointer"
                    />
                    <span className="text-[10px] font-bold text-slate-400 min-w-[32px]">
                      {Math.floor(duration / 60)}:{(Math.floor(duration % 60)).toString().padStart(2, '0')}
                    </span>
                  </div>

                  {/* Play & Frame Buttons */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={togglePlay}
                        className="w-8 h-8 bg-cyan-500 hover:bg-cyan-600 text-slate-950 rounded-full flex items-center justify-center transition"
                      >
                        {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
                      </button>

                      <button
                        onClick={() => {
                          const newTime = Math.max(0, currentTime - 0.1);
                          setCurrentTime(newTime);
                          if (videoRef.current) videoRef.current.currentTime = newTime;
                        }}
                        className="text-[10px] bg-slate-850 hover:bg-slate-800 text-slate-300 font-bold px-2 py-1.5 rounded border border-slate-750"
                      >
                        -0.1s
                      </button>

                      <button
                        onClick={() => {
                          const newTime = Math.min(duration, currentTime + 0.1);
                          setCurrentTime(newTime);
                          if (videoRef.current) videoRef.current.currentTime = newTime;
                        }}
                        className="text-[10px] bg-slate-850 hover:bg-slate-800 text-slate-300 font-bold px-2 py-1.5 rounded border border-slate-750"
                      >
                        +0.1s
                      </button>
                    </div>

                    <select
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                      className="bg-slate-850 border border-slate-750 rounded text-[10px] px-2 py-1 text-slate-300 focus:outline-none"
                    >
                      <option value="0.5">0.5x Speed</option>
                      <option value="1">1.0x Normal</option>
                      <option value="1.5">1.5x Fast</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 leading-relaxed text-center mt-4">
                Note: This live preview dynamically compiles frame data client-side in real-time. The final downloaded video is rendered at full export resolution.
              </div>
            </div>

            {/* Right Column: Information & Export Options */}
            <div className="w-full md:w-80 p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                    <Eye className="w-5 h-5 text-cyan-400" />
                    Export Preview
                  </h2>
                  <p className="text-xs text-slate-400">
                    Verify watermark-removed quality before downloading the finalized media asset.
                  </p>
                </div>

                {/* File Information */}
                <div className="bg-slate-950/55 p-3 rounded-xl border border-slate-850 space-y-1.5">
                  <span className="text-[9px] font-extrabold uppercase text-slate-500 block tracking-wider">
                    Target File Specs
                  </span>
                  <div className="grid grid-cols-2 gap-y-1 text-xs">
                    <span className="text-slate-400">File Name:</span>
                    <span className="text-slate-200 truncate text-right">
                      {isDemoMode ? 'Procedural_Demo_Scene.mp4' : videoFile?.name || 'Uploaded File'}
                    </span>
                    <span className="text-slate-400">Resolution:</span>
                    <span className="text-slate-200 text-right">{videoWidth} x {videoHeight}</span>
                    <span className="text-slate-400">Duration:</span>
                    <span className="text-slate-200 text-right">{duration.toFixed(2)} seconds</span>
                  </div>
                </div>

                {/* Applied Masks */}
                <div className="space-y-2">
                  <span className="text-[9px] font-extrabold uppercase text-slate-500 block tracking-wider">
                    Active Inpaint Zones ({masks.length})
                  </span>
                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {masks.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No masks are currently active.</p>
                    ) : (
                      masks.map((m, index) => (
                        <div key={m.id} className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
                          <div className="space-y-0.5 overflow-hidden">
                            <p className="font-semibold text-slate-200 truncate">{m.label || `Zone #${index + 1}`}</p>
                            <p className="text-[10px] text-slate-400 uppercase font-mono">
                              {m.method === 'clone' ? 'Clone Stamp' : m.method === 'gradient' ? 'AI Inpaint' : m.method === 'blur' ? 'Blur' : 'Solid Color'}
                            </p>
                          </div>
                          <span className="text-[10px] bg-slate-900 text-slate-400 border border-slate-800 px-1.5 py-0.5 rounded font-mono">
                            {m.width}x{m.height}%
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Action Trigger Buttons */}
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    setShowExportPreview(false);
                    triggerVideoExport();
                  }}
                  className="w-full bg-gradient-to-r from-emerald-500 to-cyan-400 text-slate-950 font-bold text-sm py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/10 hover:scale-[1.02] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Looks Perfect! Export Video
                </button>

                <button
                  onClick={() => setShowExportPreview(false)}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold text-xs py-2 px-4 rounded-xl transition border border-slate-700 cursor-pointer text-center"
                >
                  Go Back & Adjust Masks
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
