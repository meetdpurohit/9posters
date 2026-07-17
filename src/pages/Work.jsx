import React, { useEffect, useRef, useState } from 'react';

const projects = [
  {
    title: 'Canvaspeople',
    category: 'Rebranding',
    year: '2023',
    imgSrc: '/public/works/Canvaspeople - Rebranding - 2023.gif',
    href: 'https://www.behance.net/gallery/223555795/CanvasPeople',
    layoutClass: 'card-left-large'
  },
  {
    title: 'Reva Consultancy',
    category: 'Rebranding',
    year: '2023',
    imgSrc: '/public/works/Reva Consultancy - Rebranding - 2023.webp',
    href: 'https://www.behance.net/gallery/190235405/Reva-Consultancy-Rebranding',
    layoutClass: 'card-right-small'
  },
  {
    title: 'Lyfe',
    category: 'Branding',
    year: '2021',
    imgSrc: '/public/works/Lyfe - Branding - 2021.jpeg',
    href: 'https://www.behance.net/gallery/115922687/Lyfe-Branding',
    layoutClass: 'card-full'
  },
  {
    title: 'Furban Carper',
    category: 'Branding',
    year: '2021',
    imgSrc: '/public/works/Furban Carper - Branding - 2021.webp',
    href: 'https://www.behance.net/gallery/118234287/Furban-Carper-Branding',
    layoutClass: 'card-left-small'
  },
  {
    title: 'Lykra',
    category: 'Branding',
    year: '2021',
    imgSrc: '/public/works/Lykra - Branding - 2021.webp',
    href: 'https://www.behance.net/gallery/115921951/Lykra-Branding',
    layoutClass: 'card-right-large'
  },
  {
    title: 'Mojcabs',
    category: 'Branding',
    year: '2019',
    imgSrc: '/public/works/Mojcabs - Branding - 2019.jpg',
    href: 'https://www.behance.net/gallery/115921127/Mojcabs-Branding',
    layoutClass: 'card-full'
  }
];

function ProjectCard({ project }) {
  const cardRef = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  return (
    <a
      href={project.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`work-project-card ${project.layoutClass} ${isInView ? 'in-view' : ''}`}
      ref={cardRef}
    >
      <div className="project-placeholder-frame">
        <img src={project.imgSrc} alt={project.title} className="project-card-img" />
      </div>
      <div className="project-card-meta">
        <span className="project-meta-left">
          <span className="project-card-title">{project.title}</span>
          <span className="project-meta-dash">—</span>
          <span className="project-card-category">{project.category}</span>
        </span>
        <span className="project-card-year">{project.year}</span>
      </div>
    </a>
  );
}

export default function Work() {
  return (
    <div id="work-view" className="view active-view">
      <div className="work-content">
        <header className="work-hero">
          <h1 className="hero-title">Selected<br /><span className="title-line-3">Work</span></h1>
          <p className="work-desc">A collection of brands, campaigns,<br />websites, posters and experiments<br />crafted with intention.</p>
        </header>
        <div className="work-grid">
          {projects.map((project, i) => (
            <ProjectCard key={i} project={project} />
          ))}
        </div>
      </div>
    </div>
  );
}
