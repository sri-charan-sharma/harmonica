import React from 'react';

export default function WorkspaceLoader({ message = 'Preparing your Theory Lab...' }) {
  return (
    <div className="workspace-loader" role="status" aria-live="polite">
      <div className="loader-card">
        <div className="equalizer-bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <h2 className="loader-brand">HARMONICA</h2>
        <p className="loader-message">{message}</p>
        <div className="loader-track">
          <div className="loader-fill" />
        </div>
      </div>
    </div>
  );
}

