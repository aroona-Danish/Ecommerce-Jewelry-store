import React from 'react';

export const WHATSAPP_NUMBER = '923328363262';

export function WhatsAppIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16.04 2.67A13.25 13.25 0 0 0 4.68 22.75L2.9 29.25l6.66-1.75a13.27 13.27 0 1 0 6.48-24.83Zm0 24.1c-1.9 0-3.76-.5-5.38-1.46l-.39-.23-3.95 1.04 1.06-3.85-.25-.4a10.82 10.82 0 1 1 8.91 4.9Zm5.94-8.1c-.33-.17-1.94-.96-2.24-1.07-.3-.11-.52-.17-.74.17-.22.33-.85 1.07-1.04 1.29-.19.22-.39.25-.72.08-.33-.17-1.4-.52-2.67-1.65-.99-.88-1.66-1.97-1.85-2.3-.19-.33-.02-.52.14-.69.15-.15.33-.39.5-.58.17-.2.22-.33.33-.55.11-.22.06-.41-.03-.58-.08-.17-.74-1.79-1.01-2.45-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.58.08-.88.41-.3.33-1.15 1.12-1.15 2.73s1.18 3.17 1.35 3.39c.17.22 2.32 3.54 5.62 4.96.79.34 1.4.55 1.88.7.79.25 1.51.21 2.08.13.63-.09 1.94-.79 2.21-1.56.27-.77.27-1.43.19-1.56-.08-.14-.3-.22-.63-.39Z" />
    </svg>
  );
}

export function WhatsAppContact({ message = 'Hello Zenvora, I need assistance with my order.' }) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  return (
    <a
      className="whatsapp-float"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Zenvora on WhatsApp"
      title="Chat with Zenvora on WhatsApp"
    >
      <WhatsAppIcon size={27} />
      <span>WhatsApp</span>
    </a>
  );
}
