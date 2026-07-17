import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function CursorTag() {
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const tagRef = useRef(null);

  const isHomepage = location.pathname === '/' || location.pathname === '/contact';

  useEffect(() => {
    // If not homepage or already interacted, hide
    if (!isHomepage || hasInteracted) {
      setIsVisible(false);
      return;
    }

    const handleMouseMove = (e) => {
      if (hasInteracted) return;
      setIsVisible(true);
      if (tagRef.current) {
        tagRef.current.style.left = `${e.clientX}px`;
        tagRef.current.style.top = `${e.clientY}px`;
      }
    };

    const dismissTag = () => {
      setHasInteracted(true);
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', dismissTag);
    window.addEventListener('wheel', dismissTag);
    window.addEventListener('touchstart', dismissTag);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', dismissTag);
      window.removeEventListener('wheel', dismissTag);
      window.removeEventListener('touchstart', dismissTag);
    };
  }, [isHomepage, hasInteracted]);

  if (!isHomepage || hasInteracted || !isVisible) return null;

  return (
    <div
      id="cursor-tag"
      ref={tagRef}
      className="cursor-tag"
      style={{ display: 'flex', opacity: 1, position: 'fixed', pointerEvents: 'none', transform: 'translate(-50%, -50%)', zIndex: 9998 }}
    >
      SCROLL / DRAG
    </div>
  );
}
