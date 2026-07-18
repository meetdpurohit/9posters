import React, { useState } from 'react';
import studioBannerImg from '../assets/profile & bg/studio_banner.jpg?w=1200&format=jpg';

const clientLogosGlob = import.meta.glob('../assets/client logos/*.png', {
  query: '?w=200&format=png',
  import: 'default',
  eager: true
});

const clientLogos = [
  { src: clientLogosGlob['../assets/client logos/CanvasPeople.png'], alt: 'Canvas People' },
  { src: clientLogosGlob['../assets/client logos/Reva.png'], alt: 'Reva' },
  { src: clientLogosGlob['../assets/client logos/Mojcabs.png'], alt: 'Mojcabs' },
  { src: clientLogosGlob['../assets/client logos/Carvew.png'], alt: 'Carvew' },
  { src: clientLogosGlob['../assets/client logos/CabCircle.png'], alt: 'Cab Circle' },
  { src: clientLogosGlob['../assets/client logos/Gearage.png'], alt: 'Gearage' },
  { src: clientLogosGlob['../assets/client logos/Prasang.png'], alt: 'Prasang' },
  { src: clientLogosGlob['../assets/client logos/Tsg Solutions.png'], alt: 'Tsg Solutions' }
];

const services = [
  { title: 'ART DIRECTION', description: 'Shaping ideas into cohesive visual stories and meaningful experiences.' },
  { title: 'DIGITAL DESIGN', description: 'Creating thoughtful digital experiences that balance beauty and functionality.' },
  { title: 'EDITORIAL DESIGN', description: 'Designing publications and layouts where content and typography work together.' },
  { title: 'GRAPHIC DESIGN', description: 'Turning ideas into clear, engaging and memorable visual communication.' },
  { title: 'VISUAL LANGUAGE', description: 'Building distinctive visual systems that give brands their own voice.' },
  { title: 'MOTION DESIGN', description: 'Bringing ideas to life through movement, rhythm and interaction.' },
  { title: 'USER EXPERIENCE', description: 'Designing intuitive journeys that feel simple, useful and human.' },
  { title: 'USER INTERFACE', description: 'Crafting interfaces that are clear, functional and visually refined.' }
];

export default function Studio() {
  const [activeAccordion, setActiveAccordion] = useState(null);

  const handleAccordionClick = (index) => {
    setActiveAccordion((prev) => (prev === index ? null : index));
  };

  return (
    <div id="studio-view" className="view active-view">
      <div className="studio-content">
        <header className="studio-hero">
          <div className="studio-hero-image-wrapper mobile-only-banner">
            <img src={studioBannerImg} className="studio-hero-img" alt="Studio Banner" />
          </div>
          <div className="studio-hero-text">
            <h1 className="hero-title">
              <span className="title-line-1">SMALL STUDIO.</span>
              <span className="title-line-2">BIG OBSESSION</span>
              <span className="title-line-3">WITH GOOD DESIGN.</span>
            </h1>
            <p className="studio-desc">
              WE CREATE IDENTITIES, WEBSITES AND VISUAL EXPERIENCES THAT HELP BRANDS BECOME MEMORABLE. CURIOSITY DRIVES OUR PROCESS. POSTERS TAUGHT US TO EXPERIMENT, SIMPLIFY AND COMMUNICATE WITH INTENTION. EVERY PROJECT IS AN OPPORTUNITY TO MAKE SOMETHING WORTH REMEMBERING.
            </p>
          </div>
          <div className="studio-hero-image-wrapper desktop-only-banner">
            <img src={studioBannerImg} className="studio-hero-img" alt="Studio Banner" />
          </div>
        </header>

        <section className="studio-clients">
          <div className="clients-layout">
            <h2 className="clients-title">Clients</h2>
            <p className="clients-desc">WORKING WITH STARTUPS, FOUNDERS AND GROWING BRANDS THAT CARE ABOUT THOUGHTFUL DESIGN.</p>
          </div>
          <div className="marquee-container">
            <div className="marquee-track">
              <div className="marquee-content">
                {clientLogos.map((logo, i) => (
                  <img key={`logo-1-${i}`} src={logo.src} alt={logo.alt} />
                ))}
              </div>
              <div className="marquee-content" aria-hidden="true">
                {clientLogos.map((logo, i) => (
                  <img key={`logo-2-${i}`} src={logo.src} alt={logo.alt} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="studio-info">
          <div className="info-column">
            <h2 className="column-title">What We Do</h2>
            <div className="accordion-list">
              {services.map((service, index) => {
                const isActive = activeAccordion === index;
                return (
                  <div key={index} className={`accordion-item ${isActive ? 'active' : ''}`}>
                    <div className="accordion-header" onClick={() => handleAccordionClick(index)}>
                      <span>{service.title}</span>
                      <span className="accordion-icon">
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 2.5L4 5.5L7 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    </div>
                    <div
                      className="accordion-content"
                      style={{
                        maxHeight: isActive ? '100px' : '0px',
                        overflow: 'hidden',
                        transition: 'max-height 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
                      }}
                    >
                      <p>{service.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="info-column get-in-touch-column">
            <h2 className="column-title">Get in touch</h2>
            <ul className="column-list">
              <li><a href="https://www.instagram.com/9postersofficial/" target="_blank" rel="noopener noreferrer">INSTAGRAM</a></li>
              <li><a href="https://in.linkedin.com/company/9posters" target="_blank" rel="noopener noreferrer">LINKEDIN</a></li>
              <li><a href="https://www.behance.net/9posters" target="_blank" rel="noopener noreferrer">BEHANCE</a></li>
              <li><a href="https://dribbble.com/9postersofficial" target="_blank" rel="noopener noreferrer">DRIBBBLE</a></li>
              <li><a href="https://x.com/9posters" target="_blank" rel="noopener noreferrer">TWITTER / X</a></li>
              <li><a href="mailto:9postersofficial@gmail.com" target="_blank" rel="noopener noreferrer">EMAIL</a></li>
            </ul>
          </div>
          <div className="info-column copyright-column">
            <h2 className="column-title">&nbsp;</h2>
            <div className="column-content">
              <p className="copyright-pitch" style={{ fontSize: '11px', lineHeight: '2.4', letterSpacing: '0.08em', color: '#666666', textTransform: 'uppercase', margin: 0 }}>
                © 2026 9posters.<br />
                All rights reserved.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
