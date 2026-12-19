import React from 'react';
import { X } from 'lucide-react';

export function EmailPreviewModal({ email, onClose }) {
  if (!email) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <small>
              {email.type.replace('_', ' ').toUpperCase()} · {email.status.toUpperCase()}
            </small>
            <h3>{email.subject}</h3>
            <p className="hint">To: {email.to}</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close preview">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <iframe
            title="Email HTML preview"
            srcDoc={email.html}
            sandbox=""
            className="email-preview-frame"
          />
        </div>
      </div>
    </div>
  );
}
