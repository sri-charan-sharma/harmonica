import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Loader2 } from 'lucide-react';
import { registerUser, loginUser, loginWithProvider } from '../utils/auth';
import { MOTION_DURATION, MOTION_EASE } from '../utils/motionSystem';

export default function AuthModal({ initialMode = 'signup', onClose, onSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState('');

  const isBusy = isSubmitting || Boolean(oauthLoading);

  const handleOAuth = async (provider) => {
    if (isBusy) return;
    setError('');
    setOauthLoading(provider);
    const result = await loginWithProvider(provider);
    if (!result.ok) {
      setError(result.error);
      setOauthLoading('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;
    setError('');
    setIsSubmitting(true);

    try {
      const result =
        mode === 'signup'
          ? await registerUser({ name, email, password })
          : await loginUser({ email, password });

      if (!result.ok) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }
      onSuccess(result.user);
    } catch {
      setError('Unable to connect. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      className="auth-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Authentication"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
    >
      <motion.div
        className="auth-modal"
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
      >
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div className="auth-header">
          <h2 className="auth-brand">HARMONICA</h2>
          <p>{mode === 'signup' ? 'Create your account to enter the Theory Lab.' : 'Welcome back. Log in to continue.'}</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'signup' ? 'is-active' : ''}`}
            onClick={() => { setMode('signup'); setError(''); }}
            disabled={isBusy}
          >
            SIGN UP
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'is-active' : ''}`}
            onClick={() => { setMode('login'); setError(''); }}
            disabled={isBusy}
          >
            LOGIN
          </button>
        </div>

        <button
          type="button"
          className="auth-oauth-btn"
          onClick={() => handleOAuth('google')}
          disabled={isBusy}
        >
          {oauthLoading === 'google' ? (
            <>
              <Loader2 size={16} className="spin-icon" />
              <span>REDIRECTING TO GOOGLE...</span>
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.92h5.27c-.45 2.38-2.48 3.98-5.27 3.98a6 6 0 1 1 0-12c1.54 0 2.93.58 4 1.53l2.18-2.18A9 9 0 1 0 12.18 21c4.96 0 9.17-3.58 9.17-9 0-.62-.06-1.28-.17-1.9z"
                />
              </svg>
              <span>CONTINUE WITH GOOGLE</span>
            </>
          )}
        </button>

        <div className="auth-divider" aria-hidden="true">
          <span>OR</span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <label className="auth-field">
              <span>Name</span>
              <input
                type="text"
                placeholder="Alex"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              placeholder="6+ characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="btn btn-primary auth-submit" disabled={isBusy}>
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="spin-icon" />
                <span>{mode === 'signup' ? 'CREATING ACCOUNT...' : 'VERIFYING...'}</span>
              </>
            ) : (
              mode === 'signup' ? 'CREATE ACCOUNT & ENTER' : 'LOGIN & ENTER'
            )}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

