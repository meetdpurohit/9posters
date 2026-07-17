import React, { useMemo } from 'react';

export default function CascadeText({ text, delayMultiplier = 22 }) {
  const chars = useMemo(() => {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
      return Array.from(segmenter.segment(text), (s) => s.segment);
    }
    return [...text];
  }, [text]);

  return (
    <span className="cascade-line">
      {chars.map((char, index) => (
        <span
          key={index}
          className="cascade-char"
          style={{ transitionDelay: `${index * delayMultiplier}ms` }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}
