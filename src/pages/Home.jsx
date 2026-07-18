import React, { useEffect, useRef, useState } from 'react';
import { posters } from '../config/posters';
import PageLoader from '../components/PageLoader';
import CursorTag from '../components/CursorTag';
import MobileHint from '../components/MobileHint';
import Lightbox from '../components/Lightbox';
import ContactOverlay from '../components/ContactOverlay';

export default function Home({ isFrozen = false }) {
  const viewportRef = useRef(null);
  const containerRef = useRef(null);
  const [lightboxPoster, setLightboxPoster] = useState(null);

  // Lock scroll on homepage, restore on unmount
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = 'auto';
      document.body.style.height = 'auto';
    };
  }, []);

  // Fully imperative canvas engine — no React state in the animation loop
  useEffect(() => {
    const viewport = viewportRef.current;
    const container = containerRef.current;
    if (!viewport || !container) return;

    let offsetX = 0;
    let offsetY = 0;
    let vx = 0;
    let vy = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragDistance = 0;
    let tileSize = 0;
    let animationFrameId = null;

    const activeTiles = new Map();
    const N = posters.length;
    const W = 3;
    const H = Math.ceil(N / W);

    function getPosterIndex(col, row) {
      const colIdx = ((col % W) + W) % W;
      const rowIdx = ((row % H) + H) % H;
      let index = colIdx + rowIdx * W;
      if (index >= N) index = index % N;
      return index;
    }

    function renderGrid() {
      container.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;

      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      const minCol = Math.floor(-offsetX / tileSize) - 1;
      const maxCol = Math.ceil((viewportW - offsetX) / tileSize) + 1;
      const minRow = Math.floor(-offsetY / tileSize) - 1;
      const maxRow = Math.ceil((viewportH - offsetY) / tileSize) + 1;

      const visibleKeys = new Set();

      for (let col = minCol; col <= maxCol; col++) {
        for (let row = minRow; row <= maxRow; row++) {
          const key = `${col}_${row}`;
          visibleKeys.add(key);

          if (!activeTiles.has(key)) {
            const index = getPosterIndex(col, row);
            const posterData = posters[index] || {};
            const posterNum = posterData.id || (index + 1);

            const tile = document.createElement('div');
            tile.className = 'grid-tile';
            tile.style.left = `${col * tileSize}px`;
            tile.style.top = `${row * tileSize}px`;
            tile.style.setProperty('--tile-size', `${tileSize}px`);

            const inner = document.createElement('div');
            inner.className = 'tile-inner';

            const imgBW = document.createElement('img');
            imgBW.className = 'tile-img bw';
            imgBW.src = posterData.images?.bw || '';
            imgBW.alt = `${posterData.title || `Poster ${posterNum}`} Black & White`;
            imgBW.loading = 'lazy';

            const imgColor = document.createElement('img');
            imgColor.className = 'tile-img color';
            imgColor.src = posterData.images?.color || '';
            imgColor.alt = `${posterData.title || `Poster ${posterNum}`} Color`;
            imgColor.loading = 'lazy';

            inner.appendChild(imgBW);
            inner.appendChild(imgColor);
            tile.appendChild(inner);
            container.appendChild(tile);

            inner.addEventListener('touchstart', () => inner.classList.add('active-color'), { passive: true });
            inner.addEventListener('touchend', () => inner.classList.remove('active-color'), { passive: true });
            inner.addEventListener('touchcancel', () => inner.classList.remove('active-color'), { passive: true });

            inner.addEventListener('click', () => {
              if (dragDistance < 5) setLightboxPoster(posterNum);
            });

            activeTiles.set(key, tile);
          }
        }
      }

      activeTiles.forEach((tile, key) => {
        if (!visibleKeys.has(key)) {
          tile.remove();
          activeTiles.delete(key);
        }
      });
    }

    function loop() {
      if (isDragging) {
        renderGrid();
        animationFrameId = requestAnimationFrame(loop);
        return;
      }

      offsetX += vx;
      offsetY += vy;
      vx *= 0.95;
      vy *= 0.95;

      renderGrid();

      if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
        animationFrameId = requestAnimationFrame(loop);
      } else {
        vx = 0;
        vy = 0;
        animationFrameId = null;
      }
    }

    function startAnimation() {
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(loop);
      }
    }

    function onDragStart(x, y) {
      if (isFrozen) return;
      isDragging = true;
      lastX = x;
      lastY = y;
      dragDistance = 0;
      vx = 0;
      vy = 0;
      startAnimation();
    }

    function onDragMove(x, y) {
      if (!isDragging) return;
      const dx = x - lastX;
      const dy = y - lastY;
      offsetX += dx;
      offsetY += dy;
      dragDistance += Math.sqrt(dx * dx + dy * dy);
      vx = vx * 0.3 + dx * 0.7;
      vy = vy * 0.3 + dy * 0.7;
      lastX = x;
      lastY = y;
    }

    function onDragEnd() {
      isDragging = false;
    }

    const handleMouseDown = (e) => { if (e.button !== 0) return; onDragStart(e.clientX, e.clientY); };
    const handleMouseMove = (e) => onDragMove(e.clientX, e.clientY);
    const handleMouseUp = () => onDragEnd();
    const handleTouchStart = (e) => { if (e.touches.length > 1) return; onDragStart(e.touches[0].clientX, e.touches[0].clientY); };
    const handleTouchMove = (e) => { if (e.touches.length > 0) onDragMove(e.touches[0].clientX, e.touches[0].clientY); };
    const handleTouchEnd = () => onDragEnd();

    const updateTileSize = () => {
      const isMobile = window.innerWidth <= 768;
      tileSize = isMobile ? window.innerWidth / 2 : window.innerWidth / 3;
      activeTiles.forEach(tile => tile.remove());
      activeTiles.clear();
      renderGrid();
    };

    viewport.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    viewport.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('resize', updateTileSize);

    updateTileSize();

    return () => {
      viewport.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      viewport.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('resize', updateTileSize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      activeTiles.forEach(tile => tile.remove());
      activeTiles.clear();
    };
  }, [isFrozen]);

  return (
    <>
      {!isFrozen && <>
        <PageLoader />
        <CursorTag />
        <MobileHint />
      </>}

      {posters.map((p) => (
        <React.Fragment key={p.id}>
          {p.images.mockup && <link rel="prefetch" href={p.images.mockup} as="image" />}
          {p.images.artwork && <link rel="prefetch" href={p.images.artwork} as="image" />}
        </React.Fragment>
      ))}

      <div id="homepage-view" className="view active-view" style={{ overflow: 'hidden' }}>
        <div className="canvas-viewport" id="canvas-viewport" ref={viewportRef}>
          <div className="canvas-container" id="canvas-container" ref={containerRef} />
        </div>
      </div>

      <Lightbox posterNum={lightboxPoster} onClose={() => setLightboxPoster(null)} />
      {isFrozen && <ContactOverlay />}
    </>
  );
}
