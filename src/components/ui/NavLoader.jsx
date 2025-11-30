import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { loadingService } from '../../services/loadingService';

const NavLoader = () => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = loadingService.subscribe((status) => {
      // status is boolean: true = loading, false = finished
      if (status === true) {
        setIsLoading(true);
      } else {
        // Add a tiny delay so it doesn't flicker on super fast API calls
        setTimeout(() => setIsLoading(false), 500);
      }
    });
    return () => unsubscribe();
  }, []);

  if (!isLoading) return null;

  return (
    <div className="animate-fade-in flex items-center justify-center text-white">
      <Loader2 size={18} className="animate-spin" />
    </div>
  );
};

export default NavLoader;