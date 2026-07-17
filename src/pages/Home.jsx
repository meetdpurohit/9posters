import React, { useEffect, useRef, useState } from 'react';
import { posters } from '../config/posters';

export default function Home({ onOpenLightbox, isFrozen }) {
  const viewportRef = useRef(null);
  const containerRef = useRef(null);

  // Refs for high-performance physics variables
  const stateRef = useRef({
    offsetX: 0,
    offsetY: 0,
    vx: 0,
    vy: 0,
    isDragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    dragDistance: 0,
    tileSize: 0,
    animationFrameId: null,
  });

  // React state to determine visible range of cols/rows
  const [gridRange, setGridRange] = useState({
    minCol: 0,
    maxCol: 0,
    minRow: 0,
    maxRow: 0,
    tileSize: 0,
  });

  // Calculate tile size and update grid boundaries
  const updateTileSizeAndRange = () => {
    const isMobile = window.innerWidth <= 768;
    const size = isMobile ? window.innerWidth / 2 : window.innerWidth / 3;
    stateRef.current.tileSize = size;

    const { offsetX, offsetY } = stateRef.current;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    const minCol = Math.floor(-offsetX / size) - 1;
    const maxCol = Math.ceil((viewportW - offsetX) / size) + 1;
    const minRow = Math.floor(-offsetY / size) - 1;
    const maxRow = Math.ceil((viewportH - offsetY) / size) + 1;

    setGridRange({
      minCol,
      maxCol,
      minRow,
      maxRow,
      tileSize: size,
    });
  };

  // Render loop for inertia and layout updates
  useEffect(() => {
    const state = stateRef.current;

    const loop = () => {
      if (isFrozen) {
        state.vx = 0;
        state.vy = 0;
        state.animationFrameId = null;
        return;
      }

      if (state.isDragging) {
        // Render position directly
        if (containerRef.current) {
          containerRef.current.style.transform = `translate3d(${state.offsetX}px, ${state.offsetY}px, 0)`;
        }
        updateGridRangeOnly();
        state.animationFrameId = requestAnimationFrame(loop);
        return;
      }

      // Inertia decay
      state.offsetX += state.vx;
      state.offsetY += state.vy;
      state.vx *= 0.95;
      state.vy *= 0.95;

      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${state.offsetX}px, ${state.offsetY}px, 0)`;
      }

      updateGridRangeOnly();

      if (Math.abs(state.vx) > 0.05 || Math.abs(state.vy) > 0.05) {
        state.animationFrameId = requestAnimationFrame(loop);
      } else {
        state.vx = 0;
        state.vy = 0;
        state.animationFrameId = null;
      }
    };

    const startAnimation = () => {
      if (!state.animationFrameId) {
        state.animationFrameId = requestAnimationFrame(loop);
      }
    };

    const updateGridRangeOnly = () => {
      const size = state.tileSize;
      if (!size) return;
      const viewportW = window.innerWidth;
      const viewportH = window.innerHeight;

      const minCol = Math.floor(-state.offsetX / size) - 1;
      const maxCol = Math.ceil((viewportW - state.offsetX) / size) + 1;
      const minRow = Math.floor(-state.offsetY / size) - 1;
      const maxRow = Math.ceil((viewportH - state.offsetY) / size) + 1;

      setGridRange((prev) => {
        if (
          prev.minCol !== minCol ||
          prev.maxCol !== maxCol ||
          prev.minRow !== minRow ||
          prev.maxRow !== maxRow ||
          prev.tileSize !== size
        ) {
          return { minCol, maxCol, minRow, maxRow, tileSize: size };
        }
        return prev;
      });
    };

    state.startAnimation = startAnimation;

    window.addEventListener('resize', updateTileSizeAndRange);
    updateTileSizeAndRange();

    // Trigger initial loop
    startAnimation();

    return () => {
      window.removeEventListener('resize', updateTileSizeAndRange);
      if (state.animationFrameId) {
        cancelAnimationFrame(state.animationFrameId);
      }
    };
  }, [isFrozen]);

  // Handle Drag Start
  const onDragStart = (clientX, clientY) => {
    if (isFrozen) return;
    const state = stateRef.current;
    state.isDragging = true;
    state.startX = clientX;
    state.startY = clientY;
    state.lastX = clientX;
    state.lastY = clientY;
    state.dragDistance = 0;
    state.vx = 0;
    state.vy = 0;
    if (state.startAnimation) {
      state.startAnimation();
    }
  };

  // Handle Drag Move
  const onDragMove = (clientX, clientY) => {
    const state = stateRef.current;
    if (!state.isDragging) return;

    const dx = clientX - state.lastX;
    const dy = clientY - state.lastY;

    state.offsetX += dx;
    state.offsetY += dy;
    state.dragDistance += Math.sqrt(dx * dx + dy * dy);

    state.vx = state.vx * 0.3 + dx * 0.7;
    state.vy = state.vy * 0.3 + dy * 0.7;

    state.lastX = clientX;
    state.lastY = clientY;
  };

  // Handle Drag End
  const onDragEnd = () => {
    stateRef.current.isDragging = false;
  };

  // Interactive mouse events
  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // Only capture left click
    onDragStart(e.clientX, e.clientY);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      onDragMove(e.clientX, e.clientY);
    };

    const handleMouseUp = () => {
      onDragEnd();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Touch handlers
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

  // Build grid tile elements
  const tiles = [];
  const { minCol, maxCol, minRow, maxRow, tileSize } = gridRange;

  if (tileSize > 0) {
    for (let col = minCol; col <= maxCol; col++) {
      for (let row = minRow; row <= maxRow; row++) {
        // Seamless pattern repeating
        const colIdx = ((col % 3) + 3) % 3;
        const rowIdx = ((row % 3) + 3) % 3;
        const posterNum = colIdx + rowIdx * 3 + 1;

        tiles.push({
          key: `${col}_${row}`,
          col,
          row,
          posterNum,
        });
      }
    }
  }

  // Individual tile component to manage color active classes on touch
  const GridTile = ({ col, row, posterNum }) => {
    const [isTouchActive, setIsTouchActive] = useState(false);
    const posterData = posters.find(p => p.id === posterNum) || {};

    const handleTileClick = () => {
      if (stateRef.current.dragDistance < 5) {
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
            src={posterData.images?.bw || `/posters b&w/Poster ${posterNum}.png`}
            alt={`${posterData.title || `Poster ${posterNum}`} Black & White`}
            loading="lazy"
          />
          <img
            className="tile-img color"
            src={posterData.images?.color || `/posters hover and preview/Poster ${posterNum}.png`}
            alt={`${posterData.title || `Poster ${posterNum}`} Color`}
            loading="lazy"
          />
        </div>
      </div>
    );
  };

  return (
    <div id="homepage-view" className="view active-view" style={{ overflow: 'hidden' }}>
      <div
        className="canvas-viewport"
        id="canvas-viewport"
        ref={viewportRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="canvas-container"
          id="canvas-container"
          ref={containerRef}
          style={{
            transform: `translate3d(${stateRef.current.offsetX}px, ${stateRef.current.offsetY}px, 0)`,
          }}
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
  );
}
