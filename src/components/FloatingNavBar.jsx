import React, { useState, useRef, useEffect } from 'react';
import { Home, Info, Car } from 'lucide-react';

const LONG_PRESS_MS = 420;

function EvCarIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 17H4a2 2 0 0 1-2-2v-3l2-5h9l2 5" />
      <path d="M2 12h13" />
      <circle cx="6.5" cy="17" r="1.8" />
      <circle cx="13.5" cy="17" r="1.8" />
      <path d="M8.5 17h3" />
      <path d="M18 9v4a2 2 0 0 0 4 0V9" />
      <path d="M19 6v3" />
      <path d="M21 6v3" />
      <path d="M20 15v2a2 2 0 0 1-2 2h-2.5" />
    </svg>
  );
}

const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    tooltipTitle: 'Trip Split Home',
    tooltipDescription:
      'Calculate trip fuel costs, split expenses with travelers, and generate instant UPI QR codes.',
    align: 'left',
    Icon: Home,
  },
  {
    id: 'ev',
    label: 'EV Compare',
    tooltipTitle: 'EV vs Fuel Compare',
    tooltipDescription:
      'Compare petrol or diesel trip costs against EV charging costs and see estimated savings.',
    align: 'center',
    Icon: EvCarIcon,
  },
  {
    id: 'car',
    label: 'Total',
    tooltipTitle: 'Check How Much Money Spend',
    tooltipDescription:
      'Check how much you have spent on fuel for your car using odometer reading, average mileage, and fuel price.',
    align: 'right',
    Icon: Car,
  },
];

export default function FloatingNavBar({ activeSection, onSelectSection }) {
  const [tooltipId, setTooltipId] = useState(null);
  const [pressedId, setPressedId] = useState(null);
  const [isGliding, setIsGliding] = useState(false);
  const timerRef = useRef(null);
  const glideTimerRef = useRef(null);
  const longPressedRef = useRef(false);

  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeSection)
  );
  const prevIndexRef = useRef(activeIndex);

  const clearPressTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPressTimer();
      if (glideTimerRef.current) clearTimeout(glideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prevIndexRef.current === activeIndex) return;
    prevIndexRef.current = activeIndex;
    setIsGliding(true);
    if (glideTimerRef.current) clearTimeout(glideTimerRef.current);
    glideTimerRef.current = setTimeout(() => {
      setIsGliding(false);
    }, 380);
  }, [activeIndex]);

  const handlePointerDown = (itemId) => {
    clearPressTimer();
    longPressedRef.current = false;
    setPressedId(itemId);

    timerRef.current = setTimeout(() => {
      longPressedRef.current = true;
      setTooltipId(itemId);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(15);
        } catch {
          // Ignore vibration errors on unsupported devices
        }
      }
    }, LONG_PRESS_MS);
  };

  const handlePointerEnd = () => {
    clearPressTimer();
    setPressedId(null);
    setTooltipId(null);
  };

  const handleClick = (itemId) => {
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    onSelectSection(itemId);
  };

  const activeTooltipIndex = NAV_ITEMS.findIndex((item) => item.id === tooltipId);
  const activeTooltipItem = activeTooltipIndex >= 0 ? NAV_ITEMS[activeTooltipIndex] : null;

  return (
    <nav
      className="floating-nav-wrapper"
      aria-label="Primary navigation"
      style={{
        '--slot-count': NAV_ITEMS.length,
        '--slot-index': activeTooltipIndex >= 0 ? activeTooltipIndex : 0,
        '--active-index': activeIndex,
      }}
    >
      {activeTooltipItem && (
        <>
          <div
            className={`floating-tooltip align-${activeTooltipItem.align} slot-${activeTooltipIndex}`}
            role="tooltip"
          >
            <div className="floating-tooltip-header">
              <span className="floating-tooltip-icon">
                <Info size={14} strokeWidth={2.5} />
              </span>
              <span className="floating-tooltip-title">
                {activeTooltipItem.tooltipTitle}
              </span>
            </div>
            <p className="floating-tooltip-desc">
              {activeTooltipItem.tooltipDescription}
            </p>
            <div className="floating-tooltip-hint">
              Hold to view details • Release to close
            </div>
          </div>
          <span
            className={`floating-tooltip-arrow align-${activeTooltipItem.align} slot-${activeTooltipIndex}`}
            aria-hidden="true"
          />
        </>
      )}

      <div className="floating-nav-pill">
        <span
          className={`floating-nav-glider ${isGliding ? 'gliding' : ''}`}
          aria-hidden="true"
        />
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeSection === id;
          const isHeld = pressedId === id || tooltipId === id;

          return (
            <button
              key={id}
              type="button"
              className={`floating-nav-item ${isActive ? 'active' : ''} ${
                isHeld ? 'held' : ''
              }`}
              onPointerDown={() => handlePointerDown(id)}
              onPointerUp={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => handleClick(id)}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="floating-nav-glow" aria-hidden="true" />
              <span className="floating-nav-icon-wrap">
                <Icon size={22} strokeWidth={isActive || isHeld ? 2.2 : 1.75} />
                {(isActive || isHeld) && (
                  <span className="floating-nav-sparkle" aria-hidden="true">
                    ✦
                  </span>
                )}
              </span>
              <span className="floating-nav-label">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
