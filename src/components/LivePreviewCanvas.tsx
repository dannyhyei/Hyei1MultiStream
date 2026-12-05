import React, { useEffect, useRef } from 'react';
import type { EncoderConfig, SceneDefinition } from '../engine/types';

interface LivePreviewCanvasProps {
  isStreaming: boolean;
  isRecording: boolean;
  activeScene: SceneDefinition;
  encoder: EncoderConfig;
  micMuted: boolean;
  cameraSource: string;
  screenSource: string;
  compact?: boolean;
  liveStreamStream?: MediaStream | null;
}

export const LivePreviewCanvas: React.FC<LivePreviewCanvasProps> = ({
  isStreaming,
  isRecording,
  activeScene,
  encoder,
  micMuted,
  cameraSource,
  screenSource,
  compact = false,
  liveStreamStream,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (liveStreamStream) {
      videoEl.srcObject = liveStreamStream;
      videoEl.play().catch(() => {});
    } else {
      videoEl.srcObject = null;
    }
  }, [liveStreamStream]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let tick = 0;

    const drawFrame = () => {
      tick += 1;
      const w = canvas.width;
      const h = canvas.height;

      // Deep charcoal stage canvas
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, '#10121A');
      bgGrad.addColorStop(0.55, '#19152B');
      bgGrad.addColorStop(1, '#11131B');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle studio horizon grid
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const videoEl = videoRef.current;
      const hasHardwareVideo =
        Boolean(liveStreamStream) &&
        Boolean(videoEl) &&
        videoEl!.readyState >= 2 &&
        activeScene.cameraEnabled;

      if (activeScene.cameraLayout === 'brb-slate') {
        // BRB Broadcast Slate
        ctx.fillStyle = 'rgba(124, 58, 237, 0.16)';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 110 + Math.sin(tick * 0.04) * 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '600 28px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Stream Intermission — Be Right Back', w / 2, h / 2 - 8);

        ctx.fillStyle = '#C4B5FD';
        ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Local FFmpeg pipeline holding RTMP/RTMPS keepalive packets', w / 2, h / 2 + 24);
      } else if (hasHardwareVideo && videoEl) {
        ctx.drawImage(videoEl, 0, 0, w, h);
      } else {
        // Simulated studio scene composition
        if (activeScene.screenEnabled) {
          const pad = activeScene.cameraLayout === 'split' ? 24 : 18;
          const screenW = activeScene.cameraLayout === 'split' ? w * 0.56 : w - pad * 2;
          const screenH = h - pad * 2;

          ctx.fillStyle = '#181C28';
          ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(pad, pad, screenW, screenH, 10);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#A78BFA';
          ctx.font = '600 13px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`DISPLAY SOURCE · ${screenSource}`, pad + 18, pad + 30);

          // Animated code/waveform screen graphic
          for (let i = 0; i < 6; i++) {
            const barW = (screenW - 50) * (0.45 + 0.35 * Math.abs(Math.sin(tick * 0.015 + i)));
            ctx.fillStyle = i % 2 === 0 ? 'rgba(139, 92, 246, 0.25)' : 'rgba(148, 163, 184, 0.14)';
            ctx.fillRect(pad + 18, pad + 56 + i * 28, barW, 14);
          }
        }

        if (activeScene.cameraEnabled) {
          if (activeScene.cameraLayout === 'pip-bottom-right') {
            const pipW = 210;
            const pipH = 128;
            const px = w - pipW - 28;
            const py = h - pipH - 28;
            ctx.fillStyle = '#211B38';
            ctx.strokeStyle = '#8B5CF6';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(px, py, pipW, pipH, 10);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#E2E8F0';
            ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(cameraSource, px + pipW / 2, py + pipH / 2 + 4);
          } else if (activeScene.cameraLayout === 'split') {
            const camX = w * 0.61;
            const camW = w * 0.35;
            ctx.fillStyle = '#211B38';
            ctx.strokeStyle = '#8B5CF6';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(camX, 24, camW, h - 48, 10);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#F8FAFC';
            ctx.font = '600 15px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(cameraSource, camX + camW / 2, h / 2);
          } else {
            // Fullscreen Camera Feed Composition
            const pulse = Math.sin(tick * 0.03) * 14;
            const orb = ctx.createRadialGradient(w * 0.5, h * 0.44, 10, w * 0.5, h * 0.44, 175 + pulse);
            orb.addColorStop(0, 'rgba(139, 92, 246, 0.38)');
            orb.addColorStop(0.6, 'rgba(91, 33, 182, 0.12)');
            orb.addColorStop(1, 'rgba(16, 18, 26, 0)');
            ctx.fillStyle = orb;
            ctx.fillRect(0, 0, w, h);

            // Stylized broadcaster silhouette & framing reticle
            ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(w * 0.28, h * 0.18, w * 0.44, h * 0.64);

            ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
            ctx.font = '600 20px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(cameraSource, w / 2, h * 0.48);

            ctx.fillStyle = '#C4B5FD';
            ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(
              `${encoder.resolution} · ${encoder.fps} fps · ${(encoder.videoBitrateKbps / 1000).toFixed(1)} Mbps Local Compositor`,
              w / 2,
              h * 0.56
            );
          }
        }
      }

      // Broadcast overlay bar
      if (activeScene.overlayEnabled) {
        ctx.fillStyle = 'rgba(13, 15, 20, 0.78)';
        ctx.beginPath();
        ctx.roundRect(16, h - 46, compact ? 240 : 320, 30, 8);
        ctx.fill();

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Hyei1MultiStream · ${activeScene.name}`, 28, h - 27);
      }

      // Audio signal waveform strip at bottom-right
      const barCount = 18;
      const baseX = w - 16 - barCount * 7;
      for (let i = 0; i < barCount; i++) {
        const amp = micMuted
          ? 3
          : 4 + Math.abs(Math.sin(tick * 0.14 + i * 0.65)) * (isStreaming ? 20 : 12);
        ctx.fillStyle = micMuted ? 'rgba(148, 163, 184, 0.3)' : '#8B5CF6';
        ctx.fillRect(baseX + i * 7, h - 18 - amp, 4, amp);
      }

      if (cancelled) return;
      timeoutId = window.setTimeout(() => {
        if (!cancelled) {
          animId = window.requestAnimationFrame(drawFrame);
        }
      }, 66);
    };

    let cancelled = false;
    let timeoutId = 0;
    animId = window.requestAnimationFrame(drawFrame);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animId);
      window.clearTimeout(timeoutId);
    };
  }, [activeScene, cameraSource, compact, encoder, isRecording, isStreaming, liveStreamStream, micMuted, screenSource]);

  return (
    <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#0D0F14] border border-slate-200 dark:border-white/10">
      <video ref={videoRef} muted playsInline className="hidden" />
      <canvas
        ref={canvasRef}
        width={compact ? 640 : 960}
        height={compact ? 360 : 540}
        data-testid="live-preview-canvas"
        className="w-full h-full block object-cover"
      />
      <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
        <span
          className={`px-2.5 py-1 rounded-md text-xs font-semibold tracking-tight ${
            isStreaming
              ? 'bg-rose-600 text-white'
              : 'bg-black/70 text-slate-200 border border-white/15'
          }`}
        >
          {isStreaming ? 'LIVE' : 'PREVIEW'}
        </span>
        {isRecording && (
          <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-violet-600 text-white">
            REC
          </span>
        )}
      </div>
      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/70 border border-white/10 text-[11px] font-mono text-slate-200 tabular-nums pointer-events-none">
        {encoder.resolution} · {encoder.fps} FPS
      </div>
    </div>
  );
};
