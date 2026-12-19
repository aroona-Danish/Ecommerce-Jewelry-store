import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { api } from '../api/client.js';
import { useStore } from '../context/StoreContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function ConfirmEmailBanner() {
  const { session } = useStore();
  const { showToast } = useToast();
  const [sending, setSending] = useState(false);

  if (!session || session.isVerified || session.role === 'admin') {
    return null;
  }

  const resend = async () => {
    setSending(true);
    try {
      await api.resendVerification();
      showToast(`Confirmation email sent to ${session.email}.`, 'success');
    } catch (error) {
      showToast(error.message || 'Could not send verification email.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="verify-banner">
      <div className="verify-banner-inner">
        <span className="verify-banner-copy">
          <MailCheck size={16} />
          <span>
            Please confirm your email address (<strong>{session.email}</strong>) to complete your customer profile.
          </span>
        </span>
        <div className="verify-banner-actions">
          <Link to="/account" className="text-button">
            Enter verification code
          </Link>
          <button type="button" className="text-button" onClick={resend} disabled={sending}>
            {sending ? 'Sending...' : 'Resend email'}
          </button>
        </div>
      </div>
    </div>
  );
}
