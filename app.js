document.addEventListener('DOMContentLoaded', () => {
  // Set initial body state for homepage canvas view
  document.body.style.overflow = 'hidden';
  document.body.style.height = '100vh';
  
  // Handle Page Loader Fade Out (5s)
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('fade-out');
      initMobileHint();
      setTimeout(() => {
        loader.style.display = 'none';
      }, 600);
    }, 5000);
  } else {
    initMobileHint();
  }

  // Handle Custom Cursor Tag Tracking & Dismissal
  const cursorTag = document.getElementById('cursor-tag');
  let hasInteracted = false;
  
  if (cursorTag) {
    window.addEventListener('mousemove', (e) => {
      if (hasInteracted) return;
      
      // Show tag once cursor moves
      if (cursorTag.style.opacity === '0' || !cursorTag.style.opacity) {
        cursorTag.style.opacity = '1';
      }
      
      // Position tag above mouse coordinates
      cursorTag.style.left = `${e.clientX}px`;
      cursorTag.style.top = `${e.clientY}px`;
    });
    
    // Function to dismiss tag upon interaction
    const dismissTag = () => {
      if (!hasInteracted) {
        hasInteracted = true;
        cursorTag.style.opacity = '0';
        setTimeout(() => {
          cursorTag.remove();
        }, 300);
        
        // Remove event listeners
        window.removeEventListener('mousedown', dismissTag);
        window.removeEventListener('wheel', dismissTag);
        window.removeEventListener('touchstart', dismissTag);
      }
    };
    
    window.addEventListener('mousedown', dismissTag);
    window.addEventListener('wheel', dismissTag);
    window.addEventListener('touchstart', dismissTag);
  }

  initNavigation();
  initInfiniteCanvas();
  initLightbox();
  initAccordions();
});

// --- ROUTING / VIEW NAVIGATION ---
function initNavigation() {
  const nav = document.getElementById('floating-nav');
  const navClosed = document.getElementById('nav-closed');
  const navOpen = document.getElementById('nav-open');
  const openBtn = document.getElementById('nav-open-btn');
  const closeBtn = document.getElementById('nav-close-btn');
  const navLinks = document.querySelectorAll('.nav-link');
  
  const homepageView = document.getElementById('homepage-view');
  const studioView = document.getElementById('studio-view');

  // Toggle open
  openBtn.addEventListener('click', () => {
    navClosed.style.display = 'none';
    navOpen.style.display = 'flex';
    nav.style.height = 'auto'; // Let it auto-expand
    const height = nav.scrollHeight;
    nav.style.height = '52px'; // start from closed height
    // Force reflow
    nav.offsetHeight;
    nav.style.height = `${height}px`;
  });

  // Toggle close
  const closeMenu = () => {
    nav.style.height = `${nav.scrollHeight}px`;
    nav.offsetHeight; // force reflow
    nav.style.height = '52px';
    
    // Switch content display after height animation
    setTimeout(() => {
      if (nav.style.height === '52px') {
        navOpen.style.display = 'none';
        navClosed.style.display = 'flex';
      }
    }, 350);
  };

  closeBtn.addEventListener('click', closeMenu);

  // Brand click (return to homepage)
  const navBrands = document.querySelectorAll('.nav-brand');
  navBrands.forEach(brand => {
    brand.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Close menu if it is open
      if (navOpen.style.display === 'flex') {
        closeMenu();
      }

      // Reset active link styling to highlight WORK
      navLinks.forEach(l => l.classList.remove('active-link'));
      const workLink = Array.from(navLinks).find(link => link.getAttribute('data-target') === 'work');
      if (workLink) {
        workLink.classList.add('active-link');
      }

      // Switch view back to homepage
      studioView.classList.remove('active-view');
      homepageView.classList.add('active-view');
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100vh';
      
      // Trigger canvas resize recalculation
      window.dispatchEvent(new Event('resize'));
    });
  });

  // Link navigation
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-target');
      
      navLinks.forEach(l => l.classList.remove('active-link'));
      link.classList.add('active-link');

      if (target === 'work') {
        studioView.classList.remove('active-view');
        homepageView.classList.add('active-view');
        document.body.style.overflow = 'hidden';
        document.body.style.height = '100vh';
        // Trigger window resize to adjust canvas size
        window.dispatchEvent(new Event('resize'));
      } else if (target === 'studio') {
        homepageView.classList.remove('active-view');
        studioView.classList.add('active-view');
        document.body.style.overflow = 'auto';
        document.body.style.height = 'auto';
      } else {
        // Other links (ARTICLES, PLAY, CONTACT) can just go to homepage/studio as mockup
        alert(`${target.toUpperCase()} page placeholder. Navigate to WORK or STUDIO.`);
      }
      
      closeMenu();
    });
  });
}

// --- INFINITE DRAGGABLE CANVAS ENGINE ---
function initInfiniteCanvas() {
  const viewport = document.getElementById('canvas-viewport');
  const container = document.getElementById('canvas-container');
  if (!viewport || !container) return;

  // State variables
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
  let animationFrameId = null;

  // Tile dimensions (calculated on resize)
  let tileSize = 0;
  
  // Track active DOM tiles: key "col_row" -> element
  const activeTiles = new Map();

  function updateTileSize() {
    const isMobile = window.innerWidth <= 768;
    tileSize = isMobile ? window.innerWidth / 2 : window.innerWidth / 3;
    // Clear and redraw canvas when resizing to prevent grid misalignment
    activeTiles.forEach((tile) => tile.remove());
    activeTiles.clear();
    renderGrid();
  }

  window.addEventListener('resize', updateTileSize);
  updateTileSize();

  // Grid layout rendering based on current offset
  function renderGrid() {
    container.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;

    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    // Determine grid range visible in viewport
    const minCol = Math.floor(-offsetX / tileSize) - 1;
    const maxCol = Math.ceil((viewportW - offsetX) / tileSize) + 1;
    const minRow = Math.floor(-offsetY / tileSize) - 1;
    const maxRow = Math.ceil((viewportH - offsetY) / tileSize) + 1;

    // Create a set of keys that should be visible
    const visibleKeys = new Set();

    for (let col = minCol; col <= maxCol; col++) {
      for (let row = minRow; row <= maxRow; row++) {
        const key = `${col}_${row}`;
        visibleKeys.add(key);

        if (!activeTiles.has(key)) {
          // Calculate poster index repeating seamlessly (1-9)
          const colIdx = ((col % 3) + 3) % 3;
          const rowIdx = ((row % 3) + 3) % 3;
          const posterNum = (colIdx + rowIdx * 3) + 1;

          // Create the tile element
          const tile = document.createElement('div');
          tile.className = 'grid-tile';
          tile.style.left = `${col * tileSize}px`;
          tile.style.top = `${row * tileSize}px`;
          tile.style.setProperty('--tile-size', `${tileSize}px`);

          const inner = document.createElement('div');
          inner.className = 'tile-inner';
          
          // Image elements
          const imgBW = document.createElement('img');
          imgBW.className = 'tile-img bw';
          imgBW.src = `/public/posters b&w/Poster ${posterNum}.png`;
          imgBW.alt = `Poster ${posterNum} Black & White`;
          imgBW.loading = 'lazy';

          const imgColor = document.createElement('img');
          imgColor.className = 'tile-img color';
          imgColor.src = `/public/posters hover and preview/Poster ${posterNum}.png`;
          imgColor.alt = `Poster ${posterNum} Color`;
          imgColor.loading = 'lazy';

          inner.appendChild(imgBW);
          inner.appendChild(imgColor);
          tile.appendChild(inner);
          container.appendChild(tile);

          // Add mobile touch/hold handlers for showing color version
          let touchTimer = null;
          inner.addEventListener('touchstart', (e) => {
            inner.classList.add('active-color');
          }, { passive: true });

          inner.addEventListener('touchend', () => {
            inner.classList.remove('active-color');
          }, { passive: true });

          inner.addEventListener('touchcancel', () => {
            inner.classList.remove('active-color');
          }, { passive: true });

          // Lightbox trigger on click
          inner.addEventListener('click', (e) => {
            // Only trigger lightbox if the drag distance is negligible
            if (dragDistance < 5) {
              openLightbox(posterNum);
            }
          });

          activeTiles.set(key, tile);
        }
      }
    }

    // Clean up out of bounds tiles
    activeTiles.forEach((tile, key) => {
      if (!visibleKeys.has(key)) {
        tile.remove();
        activeTiles.delete(key);
      }
    });
  }

  // Animation Loop (inertia & rendering)
  function loop() {
    if (isDragging) {
      // Just keep rendering updates
      renderGrid();
      animationFrameId = requestAnimationFrame(loop);
      return;
    }

    // Apply inertia decay
    offsetX += vx;
    offsetY += vy;
    vx *= 0.95;
    vy *= 0.95;

    renderGrid();

    // Stop animation frame request if velocity becomes extremely low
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

  // Mouse & Touch Drag Event Handlers
  function onDragStart(x, y) {
    isDragging = true;
    startX = x;
    startY = y;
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
    
    // Smooth the velocity representation
    vx = vx * 0.3 + dx * 0.7;
    vy = vy * 0.3 + dy * 0.7;

    lastX = x;
    lastY = y;
  }

  function onDragEnd() {
    isDragging = false;
  }

  // Mouse Listeners
  viewport.addEventListener('mousedown', (e) => {
    // Only capture left click drag
    if (e.button !== 0) return;
    onDragStart(e.clientX, e.clientY);
  });

  window.addEventListener('mousemove', (e) => {
    onDragMove(e.clientX, e.clientY);
  });

  window.addEventListener('mouseup', () => {
    onDragEnd();
  });

  // Touch Listeners
  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) return; // ignore multitouch
    onDragStart(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      onDragMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    onDragEnd();
  }, { passive: true });

  // Initial draw
  renderGrid();
}

// --- LIGHTBOX IMPLEMENTATION ---
let openLightbox; // Expose globally for grid tile bindings

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const overlay = document.getElementById('lightbox-overlay');
  const closeBtn = document.getElementById('lightbox-close-btn');
  
  const img1 = document.getElementById('lightbox-img-1');
  const img2 = document.getElementById('lightbox-img-2');
  const desc = document.getElementById('lightbox-desc');
  const sliderContainer = document.getElementById('lightbox-slider-container');
  const sliderTrack = document.getElementById('lightbox-slider-track');

  // 9POSTERS descriptions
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

  openLightbox = function(posterNum) {
    // Reset slider state to first image
    currentSlide = 0;
    sliderTrack.style.transition = 'none';
    sliderTrack.style.transform = 'translate3d(0%, 0, 0)';
    
    // Trigger onboarding swipe-peek animation
    sliderTrack.classList.remove('hint-active');
    sliderTrack.offsetHeight; // force reflow
    sliderTrack.classList.add('hint-active');
    
    // Set content
    img1.src = `/public/posters hover and preview/Poster ${posterNum}-1.png`;
    img2.src = `/public/posters hover and preview/Poster ${posterNum}.png`;
    desc.textContent = posterDescriptions[posterNum - 1] || "A CREATIVE EXPLORATION OF COMPOSITION, TYPOGRAPHY AND COLOUR.";

    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Lock body scrolling

    // Remove hint-active class on user interaction or after animation duration
    const removeHint = () => {
      sliderTrack.classList.remove('hint-active');
      sliderTrack.removeEventListener('mousedown', removeHint);
      sliderTrack.removeEventListener('touchstart', removeHint);
    };
    sliderTrack.addEventListener('mousedown', removeHint);
    sliderTrack.addEventListener('touchstart', removeHint);
    
    setTimeout(() => {
      sliderTrack.classList.remove('hint-active');
    }, 1200);
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    // Restore scrolling only if on Studio view
    if (!document.getElementById('homepage-view').classList.contains('active-view')) {
      document.body.style.overflow = '';
    }
  };

  closeBtn.addEventListener('click', closeLightbox);
  overlay.addEventListener('click', closeLightbox);
  
  // ESC key listener
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  let startX = 0;
  let startY = 0;
  let isDraggingSlide = false;
  let currentSlide = 0;

  // Slider Drag & Swipe Functionality
  function getEventX(e) {
    return e.clientX !== undefined ? e.clientX : e.touches[0].clientX;
  }
  
  function getEventY(e) {
    return e.clientY !== undefined ? e.clientY : e.touches[0].clientY;
  }

  function dragStart(e) {
    isDraggingSlide = true;
    startX = getEventX(e);
    startY = getEventY(e);
    sliderTrack.style.transition = 'none';
  }

  function dragMove(e) {
    if (!isDraggingSlide) return;
    
    // Disable default vertical scroll behavior while dragging inside the preview area
    if (e.cancelable) e.preventDefault();

    const currentX = getEventX(e);
    const dx = currentX - startX;
    const cardWidth = sliderContainer.clientWidth;
    
    // Convert drag pixel offset to percentage (sliderTrack width is 200%, i.e. 2 * cardWidth)
    const dragPercent = (dx / (cardWidth * 2)) * 100;
    let targetPercent = (currentSlide === 0 ? 0 : -50) + dragPercent;
    
    // Add elastic dampening boundary resistance
    if (targetPercent > 0) {
      targetPercent /= 3;
    } else if (targetPercent < -50) {
      targetPercent = -50 + (targetPercent + 50) / 3;
    }
    
    sliderTrack.style.transform = `translate3d(${targetPercent}%, 0, 0)`;
  }

  function dragEnd(e) {
    if (!isDraggingSlide) return;
    isDraggingSlide = false;
    
    sliderTrack.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
    
    let endX = startX;
    let endY = startY;
    if (e.clientX !== undefined) {
      endX = e.clientX;
      endY = e.clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
      endX = e.changedTouches[0].clientX;
      endY = e.changedTouches[0].clientY;
    }
    
    const dx = endX - startX;
    const dy = endY - startY;
    
    // If pointer movement is under 5px, treat it as a click navigation event
    if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
      const rect = sliderContainer.getBoundingClientRect();
      const clickXRelative = startX - rect.left;
      
      // Right half click goes to next slide, left half click returns to previous
      if (clickXRelative > rect.width / 2) {
        currentSlide = 1;
      } else {
        currentSlide = 0;
      }
    } else {
      const threshold = 60; // Pixels required to trigger a slide transition
      if (dx < -threshold) {
        currentSlide = 1;
      } else if (dx > threshold) {
        currentSlide = 0;
      }
    }
    
    sliderTrack.style.transform = currentSlide === 0 ? 'translate3d(0%, 0, 0)' : 'translate3d(-50%, 0, 0)';
  }

  // Bind mouse drag listeners
  sliderContainer.addEventListener('mousedown', dragStart);
  window.addEventListener('mousemove', dragMove);
  window.addEventListener('mouseup', dragEnd);

  // Bind touch swipe listeners
  sliderContainer.addEventListener('touchstart', dragStart, { passive: true });
  window.addEventListener('touchmove', dragMove, { passive: false });
  window.addEventListener('touchend', dragEnd);
}

// --- ACCORDION LISTENER FOR WHAT WE DO ---
function initAccordions() {
  const headers = document.querySelectorAll('.accordion-header');
  
  headers.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      const content = item.querySelector('.accordion-content');
      const isActive = item.classList.contains('active');
      
      // Close other accordion items if any
      document.querySelectorAll('.accordion-item').forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          otherItem.querySelector('.accordion-content').style.maxHeight = null;
        }
      });
      
      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        content.style.maxHeight = null;
      } else {
        item.classList.add('active');
        content.style.maxHeight = `${content.scrollHeight}px`;
      }
    });
  });
}

// --- MOBILE INTERACTION HINT ---
function initMobileHint() {
  const mobileHint = document.getElementById('mobile-hint');
  let mobileInteracted = false;
  
  if (mobileHint) {
    const dismissMobileHint = () => {
      if (!mobileInteracted) {
        mobileInteracted = true;
        mobileHint.style.transition = 'opacity 3000ms cubic-bezier(0.25, 1, 0.5, 1)';
        mobileHint.style.opacity = '0';
        setTimeout(() => {
          mobileHint.remove();
        }, 3000);
        
        window.removeEventListener('touchstart', dismissMobileHint);
        window.removeEventListener('mousedown', dismissMobileHint);
      }
    };
    
    window.addEventListener('touchstart', dismissMobileHint, { passive: true });
    window.addEventListener('mousedown', dismissMobileHint, { passive: true });
  }
}
