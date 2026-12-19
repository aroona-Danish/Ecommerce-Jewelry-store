import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Heading } from '../../../shared/components/Heading.jsx';
import { api } from '../../../shared/api/client.js';
import { useStore } from '../../../shared/context/StoreContext.jsx';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { setSession } = useStore();
  const [status, setStatus] = useState(token ? 'verifying' : 'missing');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) return;
    api
      .verifyEmail({ token })
      .then((res) => {
        if (res.user) setSession(res.user);
        setStatus('success');
        setMessage(res.message || 'Your email has been confirmed.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Verification link is invalid or expired.');
      });
  }, [token, setSession]);

  return (
    <main className="wrap narrow">
      <Heading over="EMAIL CONFIRMATION" title="Account Verification" />
      <div className="account-panel center">
        {status === 'verifying' && <p>Confirming your email address...</p>}
        {status === 'missing' && (
          <>
            <AlertCircle size={32} color="#a44" />
            <p className="error">No verification token was provided.</p>
            <Link className="btn" to="/account">
              GO TO ACCOUNT
            </Link>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle2 size={36} color="#47754e" />
            <p className="success">{message}</p>
            <Link className="btn" to="/shop">
              EXPLORE COLLECTION
            </Link>
          </>
        )}
        {status === 'error' && (
          <>
            <AlertCircle size={36} color="#a44" />
            <p className="error">{message}</p>
            <Link className="btn" to="/account">
              REQUEST NEW LINK
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
