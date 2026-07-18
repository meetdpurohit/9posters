import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navigation from './components/Navigation';
import Lightbox from './components/Lightbox';
import ContactOverlay from './components/ContactOverlay';
import Home from './pages/Home';
import Work from './pages/Work';
import Studio from './pages/Studio';

export default function App() {
  const location = useLocation();
  const [lightboxPoster, setLightboxPoster] = useState(null);

  const openLightbox = (posterNum) => {
    setLightboxPoster(posterNum);
  };

  const closeLightbox = () => {
    setLightboxPoster(null);
  };

  return (
    <>
      {/* Portal placeholder for Homepage specific assets */}
      <div id="homepage-portal-target"></div>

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
