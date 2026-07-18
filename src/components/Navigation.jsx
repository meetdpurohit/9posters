import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import CascadeText from './CascadeText';
import logoImg from '../assets/9posters logo icon/9Posters.png?w=100&format=png';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);

  const isStudio = location.pathname === '/studio';

  // Synchronize close menu when switching page/route
  const handleLinkClick = (e, targetPath) => {
    e.preventDefault();
    setIsOpen(false);
    navigate(targetPath);
  };

  // Keep height state synchronized for transitions
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    if (isOpen) {
      // Set to scrollHeight to animate opening
      nav.style.height = `${nav.scrollHeight}px`;
    } else {
      // Set back to closed state height
      nav.style.height = '52px';
    }
  }, [isOpen]);

  const navClass = `floating-nav ${isStudio ? 'studio-nav-theme' : ''}`;

  return (
    <nav className={navClass} id="floating-nav" ref={navRef}>
      {/* Closed State Content */}
      <div
        className="nav-closed"
        id="nav-closed"
        style={{ display: isOpen ? 'none' : 'flex' }}
      >
        <Link to="/" className="nav-brand cascade-text">
          <CascadeText text="9POSTERS" />
        </Link>
        <button
          className="nav-toggle-btn"
          id="nav-open-btn"
          aria-label="Open Menu"
          onClick={() => setIsOpen(true)}
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
      </div>

      {/* Open State Content */}
      <div
        className="nav-open"
        id="nav-open"
        style={{ display: isOpen ? 'flex' : 'none' }}
      >
        <img
          src={logoImg}
          className="nav-logo-icon"
          alt="9POSTERS Icon"
        />
        <ul className="nav-menu">
          <li>
            <a
              href="/studio"
              className={`nav-link cascade-text ${location.pathname === '/studio' ? 'active-link' : ''}`}
              onClick={(e) => handleLinkClick(e, '/studio')}
            >
              <CascadeText text="STUDIO" />
            </a>
          </li>
          <li>
            <a
              href="/work"
              className={`nav-link cascade-text ${location.pathname === '/work' ? 'active-link' : ''}`}
              onClick={(e) => handleLinkClick(e, '/work')}
            >
              <CascadeText text="WORK" />
            </a>
          </li>
          <li>
            <a
              href="/contact"
              className={`nav-link cascade-text ${location.pathname === '/contact' ? 'active-link' : ''}`}
              onClick={(e) => handleLinkClick(e, '/contact')}
            >
              <CascadeText text="CONTACT" />
            </a>
          </li>
        </ul>
        <div className="nav-socials">
          <div className="social-row">
            <a
              href="https://www.instagram.com/9postersofficial/"
              target="_blank"
              rel="noopener noreferrer"
              className="cascade-text"
            >
              <CascadeText text="INSTAGRAM" />
            </a>
            <span className="social-sep">/</span>
            <a
              href="https://in.linkedin.com/company/9posters"
              target="_blank"
              rel="noopener noreferrer"
              className="cascade-text"
            >
              <CascadeText text="LINKEDIN" />
            </a>
          </div>
          <div className="social-row">
            <a
              href="https://www.behance.net/9posters"
              target="_blank"
              rel="noopener noreferrer"
              className="cascade-text"
            >
              <CascadeText text="BEHANCE" />
            </a>
            <span className="social-sep">/</span>
            <a
              href="https://x.com/9posters"
              target="_blank"
              rel="noopener noreferrer"
              className="cascade-text"
            >
              <CascadeText text="X" />
            </a>
            <span className="social-sep">/</span>
            <a
              href="https://dribbble.com/9postersofficial"
              target="_blank"
              rel="noopener noreferrer"
              className="cascade-text"
            >
              <CascadeText text="DRIBBBLE" />
            </a>
          </div>
        </div>
        <div className="nav-bottom">
          <Link
            to="/"
            className="nav-brand cascade-text"
            onClick={(e) => handleLinkClick(e, '/')}
          >
            <CascadeText text="9POSTERS" />
          </Link>
          <button
            className="nav-close-btn"
            id="nav-close-btn"
            aria-label="Close Menu"
            onClick={() => setIsOpen(false)}
          >
            <svg
              className="close-icon"
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M1 1L11 11M1 11L11 1"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}
