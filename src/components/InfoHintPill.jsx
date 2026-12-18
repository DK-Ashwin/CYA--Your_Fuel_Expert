import React, { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';

const AUTO_CLOSE_MS = 3000;

export default function InfoHintPill() {
  const [expanded, setExpanded] = useState(false);
  const pillRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!expanded) return;

    const autoCloseTimer = setTimeout(() => {
      setExpanded(false);
      buttonRef.current?.blur();
    }, AUTO_CLOSE_MS);

    const handleOutside = (e) => {
      if (pillRef.current && !pillRef.current.contains(e.target)) {
        setExpanded(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setExpanded(false);
        buttonRef.current?.blur();
      }
    };

    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(autoCloseTimer);
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [expanded]);

  const handleMouseEnter = (e) => {
    // Only trigger hover expand for mouse/pen, not touch taps
    if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;
    if (e.type === 'pointerenter' && e.pointerType === 'touch') return;
    setExpanded(true);
  };

  const handleMouseLeave = (e) => {
    if (e.type === 'pointerleave' && e.pointerType === 'touch') return;
    setExpanded(false);
  };

  return (
    <div className="header-info-anchor" ref={pillRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`header-info-pill ${expanded ? 'expanded' : ''}`}
        onPointerEnter={handleMouseEnter}
        onPointerLeave={handleMouseLeave}
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-label="Tap 4 times on screen to take a screenshot"
      >
        <span className="header-info-text">
          Tap 4 times on screen to take a screenshot
        </span>
        <span className="header-info-icon" aria-hidden="true">
          <Info size={18} />
        </span>
      </button>
    </div>
  );
}
