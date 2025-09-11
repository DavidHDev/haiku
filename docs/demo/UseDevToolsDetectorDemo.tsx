import React from 'react';
import { useDevToolsDetector } from '../../lib/hooks/useDevToolsDetector';

/**
 * Demo component for useDevToolsDetector hook (TypeScript).
 */
const UseDevToolsDetectorDemo: React.FC = () => {
  const isDevToolsOpen = useDevToolsDetector();

  return (
    <div style={{ padding: 24, border: '1px solid #eee', borderRadius: 8 }}>
      <h2>useDevToolsDetector Demo</h2>
      <p>
        <strong>Status:</strong>{' '}
        {isDevToolsOpen ? (
          <span style={{ color: 'red' }}>DevTools are OPEN</span>
        ) : (
          <span style={{ color: 'green' }}>DevTools are CLOSED</span>
        )}
      </p>
      <small>
        This demo uses a Web Worker and <code>debugger</code> statement to
        detect if browser DevTools are open.
        <br />
        Try opening/closing DevTools to see the status update.
      </small>
    </div>
  );
};

export default UseDevToolsDetectorDemo;
