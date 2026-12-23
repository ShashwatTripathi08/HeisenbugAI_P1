import { useEffect, useRef } from 'react';

/**
 * Squares — ultra-subtle animated drafting-squares canvas background.
 * Designed for cobalt, blush, stone, and espresso bands with smooth hover trails,
 * HiDPI crisp hairlines, ResizeObserver syncing, and full reduced-motion support.
 */
export function Squares({
  className = '',
  borderColor = 'rgba(255,255,255,0.08)',
  hoverFillColor = 'rgba(250,219,229,0.14)',
  squareSize = 48,
  speed = 0.25,
  ...rest
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reduced = Boolean(motionQuery?.matches);

    const size = Math.max(18, Number(squareSize) || 48);
    const driftSpeed = Number.isFinite(Number(speed)) ? Number(speed) : 0.25;

    let width = 0;
    let height = 0;
    let offsetX = 0;
    let offsetY = 0;
    let rafId = 0;
    let lastTime = performance.now();

    // Recently hovered grid cells (world index key -> 0..1 intensity)
    const trails = new Map();
    let pointerX = null;
    let pointerY = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGrid = (dtSec) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduced && driftSpeed !== 0) {
        const pxPerSec = driftSpeed * 28;
        offsetX = (offsetX + pxPerSec * dtSec) % size;
        offsetY = (offsetY + pxPerSec * 0.65 * dtSec) % size;
      }

      const startX = -size + (offsetX % size);
      const startY = -size + (offsetY % size);

      // Update trail intensities
      if (!reduced) {
        for (const [key, alpha] of trails.entries()) {
          const nextAlpha = alpha - dtSec * 1.45;
          if (nextAlpha <= 0.01) {
            trails.delete(key);
          } else {
            trails.set(key, nextAlpha);
          }
        }

        if (pointerX !== null && pointerY !== null) {
          const col = Math.floor((pointerX - startX) / size);
          const row = Math.floor((pointerY - startY) / size);
          const cellKey = `${col}:${row}`;
          trails.set(cellKey, 1);
        }
      }

      // Draw hovered / trailing squares first (under crisp hairlines)
      if (trails.size > 0) {
        ctx.save();
        ctx.fillStyle = hoverFillColor;
        for (const [key, alpha] of trails.entries()) {
          const [colStr, rowStr] = key.split(':');
          const col = Number(colStr);
          const row = Number(rowStr);
          const x = startX + col * size;
          const y = startY + row * size;
          if (x + size < 0 || y + size < 0 || x > width || y > height) continue;
          ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
          ctx.fillRect(x, y, size, size);
        }
        ctx.restore();
      }

      // Draw crisp pixel-snapped drafting grid hairlines
      ctx.beginPath();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;

      for (let x = startX; x <= width + size; x += size) {
        const px = Math.round(x) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = startY; y <= height + size; y += size) {
        const py = Math.round(y) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Tiny drafting intersection ticks every 2nd cell for architectural feel
      ctx.save();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      let colIdx = 0;
      for (let x = startX; x <= width + size; x += size) {
        if (colIdx % 2 === 0) {
          let rowIdx = 0;
          for (let y = startY; y <= height + size; y += size) {
            if (rowIdx % 2 === 0) {
              const px = Math.round(x) + 0.5;
              const py = Math.round(y) + 0.5;
              ctx.moveTo(px - 3, py);
              ctx.lineTo(px + 3, py);
              ctx.moveTo(px, py - 3);
              ctx.lineTo(px, py + 3);
            }
            rowIdx += 1;
          }
        }
        colIdx += 1;
      }
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now) => {
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      drawGrid(dtSec);
      if (!reduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e) => {
      if (reduced || e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointerX = e.clientX - rect.left;
        pointerY = e.clientY - rect.top;
      } else {
        pointerX = null;
        pointerY = null;
      }
    };

    const handlePointerLeaveWindow = () => {
      pointerX = null;
      pointerY = null;
    };

    const handleMotionChange = (e) => {
      reduced = e.matches;
      if (reduced) {
        cancelAnimationFrame(rafId);
        trails.clear();
        drawGrid(0);
      } else {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    resize();
    drawGrid(0);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      resize();
      if (reduced) drawGrid(0);
    }) : null;
    ro?.observe(canvas);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);
    motionQuery?.addEventListener?.('change', handleMotionChange);

    if (!reduced) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
      motionQuery?.removeEventListener?.('change', handleMotionChange);
    };
  }, [borderColor, hoverFillColor, squareSize, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
      style={{
        maskImage:
          'radial-gradient(ellipse 92% 88% at 50% 45%, #000 52%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 92% 88% at 50% 45%, #000 52%, transparent 100%)',
      }}
      {...rest}
    />
  );
}

export default Squares;
