import { useEffect, useRef, useState } from 'react';
import { useEventListener } from './useEventListener';

interface UseElementExposureOptions {
  threshold?: number;
  root?: Element | null;
  rootMargin?: string;
}

export function useElementExposure(
  elementRef: React.RefObject<Element>,
  options: UseElementExposureOptions = {}
) {
  const [exposureSeconds, setExposureSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const isVisibleRef = useRef(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const { threshold = 0, root = null, rootMargin = '0px' } = options;

  // Update exposure time
  const updateExposureTime = () => {
    if (startTimeRef.current && isVisibleRef.current) {
      const currentTime = Date.now();
      const elapsedSeconds = Math.floor((currentTime - startTimeRef.current) / 1000);
      setExposureSeconds(elapsedSeconds);
    }
  };

  // Start tracking exposure
  const startTracking = () => {
    if (!isVisibleRef.current) {
      isVisibleRef.current = true;
      startTimeRef.current = Date.now();
      
      // Update every second using browser setInterval
      timerRef.current = window.setInterval(updateExposureTime, 1000);
    }
  };

  // Stop tracking exposure
  const stopTracking = () => {
    if (isVisibleRef.current) {
      isVisibleRef.current = false;
      
      if (timerRef.current !== null) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      updateExposureTime(); // Final update
    }
  };

  // Handle page visibility change
  const handleVisibilityChange = () => {
    if (document.hidden) {
      stopTracking();
    } else if (isVisibleRef.current) {
      // Only restart if the element was previously visible
      startTracking();
    }
  };

  // Use page visibility API
  useEventListener('visibilitychange', handleVisibilityChange);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Setup Intersection Observer
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startTracking();
          } else {
            stopTracking();
          }
        });
      },
      {
        threshold,
        root,
        rootMargin,
      }
    );

    observerRef.current.observe(element);

    return () => {
      // Cleanup
      stopTracking();
      
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [elementRef, threshold, root, rootMargin]);

  return { exposureSeconds };
}