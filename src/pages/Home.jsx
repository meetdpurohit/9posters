import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { posters } from '../config/posters';
import PageLoader from '../components/PageLoader';
import CursorTag from '../components/CursorTag';
import MobileHint from '../components/MobileHint';

export default function Home({ onOpenLightbox, isFrozen }) {
  const viewportRef = useRef(null);
  const containerRef = useRef(null);
  const dragDistanceRef = useRef(0);

  // React state to determine visible range of cols/rows
  const [gridRange, setGridRange] = useState({
    minCol: 0,
    maxCol: 0,
    minRow: 0,
    maxRow: 0,
    tileSize: 0,
  });

  // Lock scroll bar on the homepage, restore it on unmount
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    
    // Smooth scrolling window resets on mount/homepage loading
    window.scrollTo(0, 0);

    return () => {
      document.body.style.overflow = 'auto';
      document.body.style.height = 'auto';
    };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const container = containerRef.current;
    if (!viewport || !container) return;

    // High-performance physics variables as closure variables (matching app.js)
    let offsetX = 0;
    let offsetY = 0;
    let vx = 0;
    let vy = 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let dragDistance = 0;
    let tileSize = 0;
    let animationFrameId = null;

    const updateTileSize = () => {
      const isMobile = window.innerWidth <= 768;
      tileSize = isMobile ? window.innerWidth / 2 : window.innerWidth / 3;
      updateGridRange();
    };

    const updateGridRange = () => {
      // Directly translate the container in DOM for maximum performance
      container.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;

      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      const minCol = Math.floor(-offsetX / tileSize) - 1;
      const maxCol = Math.ceil((viewportW - offsetX) / tileSize) + 1;
      const minRow = Math.floor(-offsetY / tileSize) - 1;
      const maxRow = Math.ceil((viewportH - offsetY) / tileSize) + 1;

      setGridRange((prev) => {
        if (
          prev.minCol !== minCol ||
          prev.maxCol !== maxCol ||
          prev.minRow !== minRow ||
          prev.maxRow !== maxRow ||
          prev.tileSize !== tileSize
        ) {
          return { minCol, maxCol, minRow, maxRow, tileSize };
        }
        return prev;
      });
    };

    const loop = () => {
      if (isDragging) {
        updateGridRange();
        animationFrameId = requestAnimationFrame(loop);
        return;
      }

      // Apply inertia decay
      offsetX += vx;
      offsetY += vy;
      vx *= 0.95;
      vy *= 0.95;

      updateGridRange();

      if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
        animationFrameId = requestAnimationFrame(loop);
      } else {
        vx = 0;
        vy = 0;
        animationFrameId = null;
      }
    };

    const startAnimation = () => {
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    const onDragStart = (clientX, clientY) => {
      if (isFrozen) return;
      isDragging = true;
      startX = clientX;
      startY = clientY;
      lastX = clientX;
      lastY = clientY;
      dragDistance = 0;
      dragDistanceRef.current = 0;
      vx = 0;
      vy = 0;
      startAnimation();
    };

    const onDragMove = (clientX, clientY) => {
      if (!isDragging) return;
      const dx = clientX - lastX;
      const dy = clientY - lastY;

      offsetX += dx;
      offsetY += dy;
      dragDistance += Math.sqrt(dx * dx + dy * dy);
      dragDistanceRef.current = dragDistance;

      // EMA smoothing for velocity representation
      vx = vx * 0.3 + dx * 0.7;
      vy = vy * 0.3 + dy * 0.7;

      lastX = clientX;
      lastY = clientY;
    };

    const onDragEnd = () => {
      isDragging = false;
    };

    // Event Handlers directly attached to DOM elements (matching app.js)
    const handleMouseDown = (e) => {
      if (e.button !== 0) return;
      onDragStart(e.clientX, e.clientY);
    };

    const handleMouseMove = (e) => {
      onDragMove(e.clientX, e.clientY);
    };

    const handleMouseUp = () => {
      onDragEnd();
    };

    const handleTouchStart = (e) => {
      if (e.touches.length > 1) return;
      onDragStart(e.touches[0].clientX, e.touches[0].clientY);
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        onDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleTouchEnd = () => {
      onDragEnd();
    };

    viewport.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    viewport.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    window.addEventListener('resize', updateTileSize);

    // Initial setup
    updateTileSize();

    return () => {
      viewport.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);

      viewport.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);

      window.removeEventListener('resize', updateTileSize);

      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isFrozen]);

  // Build grid tile elements based on calculated boundaries
  const tiles = [];
  const { minCol, maxCol, minRow, maxRow, tileSize } = gridRange;

  if (tileSize > 0) {
    const N = posters.length;
    const W = 3; // Grid width in columns
    const H = Math.ceil(N / W);

    for (let col = minCol; col <= maxCol; col++) {
      for (let row = minRow; row <= maxRow; row++) {
        // Seamless pattern repeating for any number of posters N
        const colIdx = ((col % W) + W) % W;
        const rowIdx = ((row % H) + H) % H;
        let index = colIdx + rowIdx * W;
        if (index >= N) {
          index = index % N;
        }
        const posterNum = posters[index]?.id || (index + 1);

        tiles.push({
          key: `${col}_${row}`,
          col,
          row,
          posterNum,
        });
      }
    }
  }

  const GridTile = ({ col, row, posterNum }) => {
    const [isTouchActive, setIsTouchActive] = useState(false);
    const posterData = posters.find(p => p.id === posterNum) || {};

    const handleTileClick = () => {
      if (dragDistanceRef.current < 5) {
        onOpenLightbox(posterNum);
      }
    };

    return (
      <div
        className="grid-tile"
        style={{
          left: `${col * tileSize}px`,
          top: `${row * tileSize}px`,
          WebkitTransform: `translate3d(0,0,0)`,
          transform: `translate3d(0,0,0)`,
          '--tile-size': `${tileSize}px`,
        }}
      >
        <div
          className={`tile-inner ${isTouchActive ? 'active-color' : ''}`}
          onTouchStart={() => setIsTouchActive(true)}
          onTouchEnd={() => setIsTouchActive(false)}
          onTouchCancel={() => setIsTouchActive(false)}
          onClick={handleTileClick}
        >
          <img
            className="tile-img bw"
            src={posterData.images?.bw}
            alt={`${posterData.title || `Poster ${posterNum}`} Black & White`}
            loading="lazy"
          />
          <img
            className="tile-img color"
            src={posterData.images?.color}
            alt={`${posterData.title || `Poster ${posterNum}`} Color`}
            loading="lazy"
          />
        </div>
      </div>
    );
  };

  const portalTarget = document.getElementById('homepage-portal-target');

  return (
    <>
      {/* Low-priority background prefetching of dialog images */}
      {posters.map((p) => (
        <React.Fragment key={p.id}>
          {p.images.mockup && <link rel="prefetch" href={p.images.mockup} as="image" />}
          {p.images.artwork && <link rel="prefetch" href={p.images.artwork} as="image" />}
        </React.Fragment>
      ))}

      {/* Render homepage specific background items via React Portal */}
      {portalTarget && createPortal(
        <>
          <PageLoader />
          <CursorTag />
          <MobileHint />
        </>,
        portalTarget
      )}

      <div id="homepage-view" className="view active-view" style={{ overflow: 'hidden' }}>
        <div
          className="canvas-viewport"
          id="canvas-viewport"
          ref={viewportRef}
        >
          <div
            className="canvas-container"
            id="canvas-container"
            ref={containerRef}
          >
            {tiles.map((tile) => (
              <GridTile
                key={tile.key}
                col={tile.col}
                row={tile.row}
                posterNum={tile.posterNum}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
