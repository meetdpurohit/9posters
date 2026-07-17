import React, { useEffect, useState } from 'react';

export default function MobileHint() {
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const dismissMobileHint = () => {
      setIsFadingOut(true);
      setTimeout(() => {
        setIsVisible(false);
      }, 3000); // 3-second fade out transition matching CSS
    };

    window.addEventListener('touchstart', dismissMobileHint, { passive: true });
    window.addEventListener('mousedown', dismissMobileHint, { passive: true });

    return () => {
      window.removeEventListener('touchstart', dismissMobileHint);
      window.removeEventListener('mousedown', dismissMobileHint);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div id="mobile-hint" className={`mobile-hint ${isFadingOut ? 'fade-out-hint' : ''}`} style={{ opacity: isFadingOut ? 0 : 1, transition: isFadingOut ? 'opacity 3000ms cubic-bezier(0.25, 1, 0.5, 1)' : 'none' }}>
      <div className="hint-circle">
        <span>SCROLL / DRAG</span>
      </div>
    </div>
  );
}
