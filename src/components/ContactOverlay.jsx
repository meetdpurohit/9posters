import React, { useState } from 'react';
import CascadeText from './CascadeText';

export default function ContactOverlay() {
  const [emailText, setEmailText] = useState('( 9postersofficial@gmail.com )');
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = (e) => {
    e.preventDefault();
    if (isCopied) return;

    const emailStr = '9postersofficial@gmail.com';

    const handleCopySuccess = () => {
      setEmailText('( Copied to clipboard )');
      setIsCopied(true);

      setTimeout(() => {
        setEmailText('( 9postersofficial@gmail.com )');
        setIsCopied(false);
      }, 2000);
    };

    const copyToClipboardFallback = (text) => {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.top = '0';
      textarea.style.left = '0';
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        document.execCommand('copy');
      } catch (err) {
        console.error('Fallback copy failed', err);
      }
      document.body.removeChild(textarea);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(emailStr)
        .then(handleCopySuccess)
        .catch(() => {
          copyToClipboardFallback(emailStr);
          handleCopySuccess();
        });
    } else {
      copyToClipboardFallback(emailStr);
      handleCopySuccess();
    }
  };

  return (
    <div id="contact-overlay" className="contact-overlay active" style={{ display: 'flex' }}>
      <div className="contact-overlay-content">
        <p className="contact-overlay-para">
          Whether you're building a new brand, refining an existing one, or simply exploring an idea, we'd love to hear what you're working on.
        </p>
        <a
          href="mailto:9postersofficial@gmail.com"
          className="contact-overlay-email cascade-text"
          onClick={handleCopy}
          style={{ pointerEvents: isCopied ? 'none' : 'auto' }}
        >
          <CascadeText text={emailText} delayMultiplier={15} />
        </a>
      </div>
    </div>
  );
}
