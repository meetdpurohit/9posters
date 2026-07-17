import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import PageLoader from './components/PageLoader';
import CursorTag from './components/CursorTag';
import MobileHint from './components/MobileHint';
import Navigation from './components/Navigation';
import Lightbox from './components/Lightbox';
import ContactOverlay from './components/ContactOverlay';
import Home from './pages/Home';
import Work from './pages/Work';
import Studio from './pages/Studio';

export default function App() {
  const location = useLocation();
  const [lightboxPoster, setLightboxPoster] = useState(null);

  // Synchronize document scroll state based on current route
  useEffect(() => {
    const isHomepage = location.pathname === '/' || location.pathname === '/contact';
    if (isHomepage) {
      document.body.style.overflow = 'hidden';
      document.body.style.height = '100vh';
    } else {
      document.body.style.overflow = 'auto';
      document.body.style.height = 'auto';
    }
    // Smooth scrolling window resets on route change
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const openLightbox = (posterNum) => {
    setLightboxPoster(posterNum);
  };

  const closeLightbox = () => {
    setLightboxPoster(null);
  };

  return (
    <>
      {/* Global Background UI elements */}
      <PageLoader />
      <CursorTag />
      <MobileHint />

      {/* Primary Page views */}
      <Routes>
        <Route path="/" element={<Home onOpenLightbox={openLightbox} isFrozen={false} />} />
        <Route path="/work" element={<Work />} />
        <Route path="/studio" element={<Studio />} />
        <Route
          path="/contact"
          element={<Home onOpenLightbox={openLightbox} isFrozen={true} />}
        />
      </Routes>

      {/* Floating Overlays */}
      {location.pathname === '/contact' && <ContactOverlay />}
      <Lightbox posterNum={lightboxPoster} onClose={closeLightbox} />

      {/* Navigation */}
      <Navigation />
    </>
  );
}
