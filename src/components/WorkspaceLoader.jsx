import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getSessionUser } from '../utils/auth';
import { MOTION_DURATION, MOTION_EASE } from '../utils/motionSystem';

function getDisplayName(explicitName) {
  const raw = (explicitName || getSessionUser()?.name || '').trim();
  if (!raw) return '';
  return raw;
}

function getLoaderCopy({ operation, displayName, targetLabel, message }) {
  const hasName = Boolean(displayName);

  switch (operation) {
    case 'login':
      return {
        greeting: hasName
          ? `Hey ${displayName}. What are we making today?`
          : 'Welcome back. What are we making today?',
        subtext: message || 'Restoring your studio, progress, and saved ideas...',
      };
    case 'module':
      return {
        greeting: hasName
          ? `Hey ${displayName}, opening ${targetLabel || 'your studio'}...`
          : `Opening ${targetLabel || 'your studio'}...`,
        subtext: message || 'Preparing interactive keys, notation, and audio...',
      };
    case 'progress':
      return {
        greeting: hasName
          ? `Pulling up ${displayName}'s progress...`
          : 'Loading your progress...',
        subtext: message || 'Gathering your mastery units, streaks, and badges...',
      };
    case 'logout':
      return {
        greeting: hasName ? `See you soon, ${displayName}.` : 'Signing out...',
        subtext: message || 'Wrapping up your session cleanly...',
      };
    case 'initial':
    default:
      return {
        greeting: hasName
          ? `Hey ${displayName}. What are we making today?`
          : 'Welcome to Harmonica.',
        subtext: message || 'Warming up your Theory Lab and audio engine...',
      };
  }
}

export default function WorkspaceLoader({
  operation = 'initial',
  userName = '',
  targetLabel = '',
  message = '',
}) {
  const displayName = getDisplayName(userName);
  const { greeting, subtext } = getLoaderCopy({
    operation,
    displayName,
    targetLabel,
    message,
  });

  const transitionKey = `${operation}|${targetLabel}|${subtext}`;

  return (
    <div className="workspace-loader" role="status" aria-live="polite">
      <motion.div
        className="loader-card"
        initial={{ opacity: 0, y: 8, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
      >
        <div className="equalizer-bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <h2 className="loader-brand">HARMONICA</h2>

        <AnimatePresence mode="wait">
          <motion.div
            key={transitionKey}
            className="loader-copy"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
          >
            <p className="loader-greeting">{greeting}</p>
            <p className="loader-message">{subtext}</p>
          </motion.div>
        </AnimatePresence>

        <div className="loader-track">
          <div className="loader-fill" />
        </div>
      </motion.div>
    </div>
  );
}
