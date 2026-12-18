import React, { useEffect, useRef, useState, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { Camera, Check, AlertCircle } from 'lucide-react';

const REQUIRED_TAPS = 4;
const MAX_TAP_GAP_MS = 450;
const MAX_TAP_MOVE_PX = 16;

const INTERACTIVE_SELECTOR =
  'input, textarea, select, button, a, label, [role="button"], .floating-nav-wrapper, .header-info-anchor, .lock-overlay, .traveler-check-item, .step-bubble';

export default function CGestureScreenshot() {
  const tapCountRef = useRef(0);
  const lastTapTimeRef = useRef(0);
  const downPosRef = useRef(null);
  const capturingRef = useRef(false);
  const fadeTimerRef = useRef(null);
  const rippleTimerRef = useRef(null);

  const [flash, setFlash] = useState(false);
  const [ripple, setRipple] = useState(null); // { id, x, y }
  const [toast, setToast] = useState(null); // { type: 'capturing' | 'success' | 'error', text: string }

  const showToast = useCallback((type, text, autoHideMs = 2600) => {
    setToast({ type, text });
    if (autoHideMs > 0) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, autoHideMs);
    }
  }, []);

  const takeScreenshot = useCallback(async () => {
    if (capturingRef.current) return;
    capturingRef.current = true;

    setRipple(null);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 320);

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([20, 40, 20]);
      } catch {
        // Ignore on unsupported browsers
      }
    }

    showToast('capturing', 'Capturing screenshot...', 0);

    try {
      const target = document.querySelector('.app-container') || document.body;
      const renderedCanvas = await html2canvas(target, {
        backgroundColor: '#0a0c10',
        scale: Math.min(window.devicePixelRatio || 2, 2),
        useCORS: true,
        logging: false,
        ignoreElements: (el) => el?.dataset?.screenshotIgnore === 'true',
      });

      const blob = await new Promise((resolve) =>
        renderedCanvas.toBlob(resolve, 'image/png')
      );

      if (!blob) {
        throw new Error('Could not generate image');
      }

      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}-${String(
        now.getMinutes()
      ).padStart(2, '0')}-${String(now.getSeconds()).padStart(2, '0')}`;
      const filename = `CYA-screenshot-${stamp}.png`;

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);

      showToast('success', 'Screenshot saved!', 2600);
    } catch (err) {
      console.error('Screenshot capture failed:', err);
      showToast('error', 'Failed to capture screenshot', 3000);
    } finally {
      capturingRef.current = false;
    }
  }, [showToast]);

  useEffect(() => {
    const shouldIgnore = (target) => {
      if (!target || typeof target.closest !== 'function') return false;
      return Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (capturingRef.current || shouldIgnore(e.target)) {
        downPosRef.current = null;
        return;
      }
      downPosRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      const start = downPosRef.current;
      downPosRef.current = null;
      if (!start || capturingRef.current || shouldIgnore(e.target)) return;

      // Ignore drags/scrolls
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > MAX_TAP_MOVE_PX) {
        return;
      }

      const now = Date.now();
      if (now - lastTapTimeRef.current <= MAX_TAP_GAP_MS) {
        tapCountRef.current += 1;
      } else {
        tapCountRef.current = 1;
      }
      lastTapTimeRef.current = now;

      if (tapCountRef.current >= 2 && tapCountRef.current < REQUIRED_TAPS) {
        setRipple({ id: now, x: e.clientX, y: e.clientY });
        window.clearTimeout(rippleTimerRef.current);
        rippleTimerRef.current = window.setTimeout(() => setRipple(null), 360);
      }

      if (tapCountRef.current >= REQUIRED_TAPS) {
        tapCountRef.current = 0;
        lastTapTimeRef.current = 0;
        takeScreenshot();
      }
    };

    const onPointerCancel = () => {
      downPosRef.current = null;
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });

    return () => {
      window.clearTimeout(fadeTimerRef.current);
      window.clearTimeout(rippleTimerRef.current);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    };
  }, [takeScreenshot]);

  return (
    <>
      {ripple && (
        <span
          key={ripple.id}
          className="screenshot-tap-ripple"
          style={{ left: ripple.x, top: ripple.y }}
          data-screenshot-ignore="true"
          aria-hidden="true"
        />
      )}
      {flash && (
        <div
          className="c-screenshot-flash"
          data-screenshot-ignore="true"
          aria-hidden="true"
        />
      )}
      {toast && (
        <div
          className={`c-screenshot-toast ${toast.type}`}
          data-screenshot-ignore="true"
          role="status"
          aria-live="polite"
        >
          {toast.type === 'capturing' && <Camera size={16} />}
          {toast.type === 'success' && <Check size={16} />}
          {toast.type === 'error' && <AlertCircle size={16} />}
          <span>{toast.text}</span>
        </div>
      )}
    </>
  );
}
