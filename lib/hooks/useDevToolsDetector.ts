import { useState, useEffect, useRef } from 'react';

type DevToolsDetectorOptions = {
  /** The interval in milliseconds to check for DevTools. Defaults to 1000. */
  checkIntervalMs?: number;
  /** The custom message to send to the worker. Defaults to 'ping'. */
  pingMessage?: string;
  /** The custom message the worker should send back. Defaults to 'pong'. */
  pongMessage?: string;
};

/**
 * A React hook to detect if the browser's developer tools are open.
 *
 * @param {DevToolsDetectorOptions} options - The configuration options for the detector.
 * @returns {boolean} - True if DevTools are detected as open, false otherwise.
 */
export const useDevToolsDetector = (options: DevToolsDetectorOptions = {}): boolean => {
  const {
    checkIntervalMs = 1000,
    pingMessage = 'ping',
    pongMessage = 'pong',
  } = options;

  const [isDevToolsOpen, setIsDevToolsOpen] = useState<boolean>(false);
  const workerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.Worker) {
      console.warn("Web Workers are not supported. DevTools detector cannot run.");
      return;
    }
    
    // Note: It's important that the messages are simple strings and not untrusted user input
    // to avoid potential security risks in the worker's code.
    const workerCode = `
      self.onmessage = function(e) {
        if (e.data === '${pingMessage}') {
          debugger;
          self.postMessage('${pongMessage}');
        }
      }
    `;

    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    workerRef.current = worker;

    const checkWorkerStatus = () => {
      timeoutRef.current = window.setTimeout(() => {
        setIsDevToolsOpen(true);
        checkWorkerStatus();
      }, checkIntervalMs);

      worker.postMessage(pingMessage);
    };

    worker.onmessage = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsDevToolsOpen(false);
      setTimeout(checkWorkerStatus, checkIntervalMs);
    };

    checkWorkerStatus();

    return () => {
      worker.terminate();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      URL.revokeObjectURL(workerUrl);
    };
    // The worker must be re-created if the messages or interval change.
  }, [checkIntervalMs, pingMessage, pongMessage]); 

  return isDevToolsOpen;
};