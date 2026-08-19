// src/hooks/usePageLoader.js
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const usePageLoader = (delay = 5000) => {
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Show loader on route change
    setLoading(true);

    // Hide loader after delay (5 seconds default)
    const timer = setTimeout(() => {
      setLoading(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [location.pathname, delay]);

  return loading;
};

export default usePageLoader;