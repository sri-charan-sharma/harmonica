import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, XCircle, HelpCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { FEEDBACK_TRANSITION } from '../../utils/motionSystem';

export default function FeedbackPanel({
  result,          // null | { passed: boolean, mistakeMessage?: string }
  explanation,
  hint,
  showHint,
  onToggleHint,
  onRetry,
  onNext,
  hasNext,
}) {
  return (
    <div className="feedback-panel">
      {hint && !result?.passed && (
        <div className="hint-row">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleHint}>
            <HelpCircle size={14} /> {showHint ? 'Hide Hint' : 'Show Hint'}
          </button>
          <AnimatePresence>
            {showHint && (
              <motion.p className="hint-callout" {...FEEDBACK_TRANSITION}>
                {hint}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.passed ? 'pass' : `fail-${result.mistakeMessage || ''}`}
            className={`feedback-card ${result.passed ? 'is-pass' : 'is-fail'}`}
            {...FEEDBACK_TRANSITION}
          >
          <div className="feedback-card-head">
            {result.passed ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            <strong>{result.passed ? 'Correct!' : 'Not quite — try again'}</strong>
          </div>

          {!result.passed && result.mistakeMessage && (
            <p className="feedback-mistake">
              <strong>Common mistake:</strong> {result.mistakeMessage}
            </p>
          )}

          {result.passed && explanation && (
            <p className="feedback-explanation">
              <strong>Why this works:</strong> {explanation}
            </p>
          )}

          <div className="btn-row">
            {!result.passed && (
              <button type="button" className="btn btn-secondary" onClick={onRetry}>
                <RotateCcw size={14} /> Retry
              </button>
            )}
            {result.passed && hasNext && (
              <button type="button" className="btn btn-primary" onClick={onNext}>
                Next Exercise <ArrowRight size={14} />
              </button>
            )}
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

