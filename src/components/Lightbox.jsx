import React, { useEffect, useState, useRef } from 'react';

const posterDescriptions = [
  "A composition that explores isolation and the emotional weight of anticipation, using scale and negative space to emphasize the distance between an individual and their destination.",
  "An expressive portrait that combines vibrant color, geometric elements, and movement to capture confidence, individuality, and contemporary culture.",
  "An experimental study of beauty and distortion, where intense color treatments transform a familiar face into an almost surreal visual experience.",
  "An abstract exploration of how reality changes through perspective, blending photography and graphic elements to question what is seen and what is interpreted.",
  "A typographic portrait examining identity and masculinity, using contrast and repetition to communicate strength, complexity, and introspection.",
  "A commemorative poster that visualizes transformation and intensity, symbolizing the energy, challenges, and moments that defined a significant period.",
  "An investigation into uniqueness and individuality, where organic forms and layered textures create an object that feels both familiar and impossible to replicate.",
  "A fragmented portrait that studies the relationship between identity and memory, revealing how different layers of self coexist within a single composition.",
  "A dynamic composition centered on ideas and ambition, portraying the human drive to transform imagination into opportunity."
];

export default function Lightbox({ posterNum, onClose }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const sliderContainerRef = useRef(null);
  const sliderTrackRef = useRef(null);
  const isDraggingSlideRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);

  useEffect(() => {
    if (!posterNum) return;

    // Lock scrolling
    document.body.style.overflow = 'hidden';

    // Show swipe hint with animation
    setShowSwipeHint(true);
    const hintTimer = setTimeout(() => {
      setShowSwipeHint(false);
    }, 2500);

    // Escape key handler
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(hintTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [posterNum, onClose]);

  if (!posterNum) return null;

  const desc = posterDescriptions[posterNum - 1] || "A CREATIVE EXPLORATION OF COMPOSITION, TYPOGRAPHY AND COLOUR.";
  const img1 = `/public/posters hover and preview/Poster ${posterNum}-1.png`;
  const img2 = `/public/posters hover and preview/Poster ${posterNum}.png`;

  const getEventX = (e) => (e.clientX !== undefined ? e.clientX : e.touches[0].clientX);
  const getEventY = (e) => (e.clientY !== undefined ? e.clientY : e.touches[0].clientY);

  const handleDragStart = (e) => {
    isDraggingSlideRef.current = true;
    startXRef.current = getEventX(e);
    startYRef.current = getEventY(e);
    setShowSwipeHint(false);
    if (sliderTrackRef.current) {
      sliderTrackRef.current.style.transition = 'none';
    }
  };

  const handleDragMove = (e) => {
    if (!isDraggingSlideRef.current) return;

    // If touchscreen drag, disable normal scroll behavior inside preview
    if (e.cancelable && e.type === 'touchmove') {
      e.preventDefault();
    }

    const currentX = getEventX(e);
    const dx = currentX - startXRef.current;
    const cardWidth = sliderContainerRef.current?.clientWidth || window.innerWidth;
    const dragPercent = (dx / (cardWidth * 2)) * 100;
    let targetPercent = (currentSlide === 0 ? 0 : -50) + dragPercent;

    // Add boundaries resistance
    if (targetPercent > 0) {
      targetPercent /= 3;
    } else if (targetPercent < -50) {
      targetPercent = -50 + (targetPercent + 50) / 3;
    }

    if (sliderTrackRef.current) {
      sliderTrackRef.current.style.transform = `translate3d(${targetPercent}%, 0, 0)`;
    }
  };

  const handleDragEnd = (e) => {
    if (!isDraggingSlideRef.current) return;
    isDraggingSlideRef.current = false;

    if (sliderTrackRef.current) {
      sliderTrackRef.current.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
    }

    let endX = startXRef.current;
    let endY = startYRef.current;

    if (e.clientX !== undefined) {
      endX = e.clientX;
      endY = e.clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
      endX = e.changedTouches[0].clientX;
      endY = e.changedTouches[0].clientY;
    }

    const dx = endX - startXRef.current;
    const dy = endY - startYRef.current;

    let nextSlide = currentSlide;

    if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
      // Tap navigation
      const rect = sliderContainerRef.current.getBoundingClientRect();
      const clickXRelative = startXRef.current - rect.left;
      nextSlide = clickXRelative > rect.width / 2 ? 1 : 0;
    } else {
      // Swipe threshold check
      const threshold = 60;
      if (dx < -threshold) {
        nextSlide = 1;
      } else if (dx > threshold) {
        nextSlide = 0;
      }
    }

    setCurrentSlide(nextSlide);
    if (sliderTrackRef.current) {
      sliderTrackRef.current.style.transform = nextSlide === 0 ? 'translate3d(0%, 0, 0)' : 'translate3d(-50%, 0, 0)';
    }
  };

  return (
    <div className="lightbox active" id="lightbox" aria-hidden="false">
      <div className="lightbox-overlay" id="lightbox-overlay" onClick={onClose}></div>

      <div className="lightbox-card" id="lightbox-card">
        <button className="lightbox-close-btn" id="lightbox-close-btn" aria-label="Close Fullscreen" onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 6L18 18M6 18L18 6" stroke="white" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>

        <div
          className="lightbox-slider-container"
          id="lightbox-slider-container"
          ref={sliderContainerRef}
          onMouseDown={handleDragStart}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onTouchStart={handleDragStart}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        >
          {showSwipeHint && (
            <div className="lightbox-swipe-hint hint-active" id="lightbox-swipe-hint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
              <span>SWIPE</span>
            </div>
          )}
          <div
            className="lightbox-slider-track"
            id="lightbox-slider-track"
            ref={sliderTrackRef}
            style={{
              transform: currentSlide === 0 ? 'translate3d(0%, 0, 0)' : 'translate3d(-50%, 0, 0)',
              transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)'
            }}
          >
            <div className="lightbox-slide">
              <img className="lightbox-slide-img" id="lightbox-img-1" src={img1} alt="Poster Mockup" />
            </div>
            <div className="lightbox-slide">
              <img className="lightbox-slide-img" id="lightbox-img-2" src={img2} alt="Poster Artwork" />
            </div>
          </div>
        </div>

        <div className="lightbox-footer">
          <div className="lightbox-desc" id="lightbox-desc">{desc}</div>
          <img className="lightbox-footer-logo" src="/public/9posters logo icon/9Posters.png" alt="9POSTERS" />
        </div>
      </div>
    </div>
  );
}
