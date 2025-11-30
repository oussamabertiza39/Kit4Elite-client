import React, { useEffect, useRef } from 'react';
import LoadingBar from 'react-top-loading-bar';
import { useLocation } from 'react-router-dom';
import { loadingService } from '../../services/loadingService';

const TopLoader = () => {
  const ref = useRef(null);
  const location = useLocation();

  // 1. Subscribe to Loading Service (Handles visual updates)
  useEffect(() => {
    const unsubscribe = loadingService.subscribe((isLoading) => {
      // Safety check: ensure ref exists before calling methods
      if (ref.current) {
        if (isLoading) {
          ref.current.continuousStart(); 
        } else {
          ref.current.complete();
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Trigger Loading on Route Change via Service
  useEffect(() => {
    // Increment loading counter on navigation
    loadingService.start();
    
    // Decrement after delay (simulates visual page load)
    // If API calls happen during this time, counter stays > 0, keeping bar active.
    const timer = setTimeout(() => {
      loadingService.finish();
    }, 500);

    return () => {
      clearTimeout(timer);
      // Ensure we clean up the counter if the effect re-runs or unmounts quickly
      loadingService.finish(); 
    };
  }, [location]);

  return (
    <LoadingBar 
      color="#ffffff" 
      ref={ref} 
      height={3} 
      shadow={true}
      className="z-[9999]"
    />
  );
};

export default TopLoader;