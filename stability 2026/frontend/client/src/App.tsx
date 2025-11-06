import React from 'react';

export const App: React.FC = () => {
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1>Stability 2026 – Client Portal</h1>
      <p>This is the separate client-facing frontend shell.</p>
      <p>
        Next step: wire this UI to the existing public/client APIs on your
        backend (e.g. portfolio, markets, trading).
      </p>
    </div>
  );
};
