import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Loader2, LogOut, X } from 'lucide-react';
import { MOTION_DURATION, MOTION_EASE } from '../utils/motionSystem';

export function LogoutConfirmModal({
  isSubmitting = false,
  error = '',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSubmitting, onCancel]);

  return (
    <motion.div
      className="logout-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
      onClick={() => {
        if (!isSubmitting) onCancel();
      }}
    >
      <motion.div
        className="logout-modal"
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="logout-close-btn"
          onClick={onCancel}
          disabled={isSubmitting}
          aria-label="Cancel logout"
        >
          <X size={18} />
        </button>

        <div className="logout-header">
          <span className="badge badge-primary">Session Check</span>
          <h2 id="logout-confirm-title" className="logout-confirm-title">
            Log out of Harmonica?
          </h2>
          <p>
            Your progress, streaks, and saved ideas are safe. Are you sure you want to end this
            session?
          </p>
        </div>

        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <div className="logout-confirm-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Stay in Studio
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={15} className="spin" /> Signing out...
              </>
            ) : (
              <>
                <LogOut size={15} /> Log out
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function FarewellScreen({ userName = '', onContinue }) {
  const cleanName = userName.trim();

  useEffect(() => {
    const timer = setTimeout(() => {
      onContinue?.();
    }, 1800);
    return () => clearTimeout(timer);
  }, [onContinue]);

  return (
    <motion.div
      className="farewell-screen"
      role="status"
      aria-live="polite"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
    >
      <motion.div
        className="farewell-card"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
      >
        <h2 className="loader-brand">HARMONICA</h2>

        <motion.span
          className="badge"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION_DURATION.base, delay: 0.04, ease: MOTION_EASE }}
        >
          Until next time
        </motion.span>

        <motion.h3
          className="farewell-headline"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION_DURATION.reveal, delay: 0.08, ease: MOTION_EASE }}
        >
          {cleanName ? `Keep making music, ${cleanName}.` : 'Keep making music.'}
        </motion.h3>

        <motion.p
          className="farewell-subtext"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: MOTION_DURATION.base, delay: 0.14, ease: MOTION_EASE }}
        >
          Your progress is safe. Your next session awaits.
        </motion.p>

        <motion.button
          type="button"
          className="btn btn-secondary farewell-continue-btn"
          onClick={onContinue}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: MOTION_DURATION.base, delay: 0.2, ease: MOTION_EASE }}
        >
          <span>Return to Login</span>
          <ArrowRight size={15} />
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
