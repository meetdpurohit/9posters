import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function PageLoader() {
  const location = useLocation();
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const isHomepage = location.pathname === '/' || location.pathname === '/contact';

    // If we bypass the homepage, hide the loader immediately
    if (!isHomepage) {
      setIsVisible(false);
      return;
    }

    // Preload poster assets
    const posterAssets = [];
    for (let i = 1; i <= 9; i++) {
      posterAssets.push(`/public/posters b&w/Poster ${i}.png`);
      posterAssets.push(`/public/posters hover and preview/Poster ${i}.png`);
    }

    let loadedCount = 0;
    const totalAssets = posterAssets.length;
    let minLoaderTimerDone = false;
    let allAssetsLoaded = false;

    const fadeOutLoader = () => {
      setIsFadingOut(true);
      setTimeout(() => {
        setIsVisible(false);
      }, 600); // 600ms fade-out transition
    };

    const checkAssetsLoaded = () => {
      loadedCount++;
      if (loadedCount >= totalAssets) {
        allAssetsLoaded = true;
        if (minLoaderTimerDone) {
          fadeOutLoader();
        }
      }
    };

    // Min loader timer of 1.2 seconds to show rotation animation
    const timer = setTimeout(() => {
      minLoaderTimerDone = true;
      if (allAssetsLoaded) {
        fadeOutLoader();
      }
    }, 1200);

    posterAssets.forEach((src) => {
      const img = new Image();
      img.onload = checkAssetsLoaded;
      img.onerror = checkAssetsLoaded;
      img.src = src;
    });

    return () => {
      clearTimeout(timer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div id="page-loader" className={isFadingOut ? 'fade-out' : ''}>
      <img src="/public/9posters logo icon/9Posters.png" alt="Loading..." className="loader-logo" />
      <div className="loader-text">9POSTERS</div>
    </div>
  );
}
