import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

function forceScrollTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export default function ScrollToTop() {
  const { pathname, search, key } = useLocation();

  // Disable browser scroll restoration so page refreshes always land at the top section
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const handlePageReset = () => forceScrollTop();
    window.addEventListener('beforeunload', handlePageReset);
    window.addEventListener('pageshow', handlePageReset);
    forceScrollTop();

    return () => {
      window.removeEventListener('beforeunload', handlePageReset);
      window.removeEventListener('pageshow', handlePageReset);
    };
  }, []);

  // Scroll cleanly to top on every button/link navigation (including clicking same route)
  useLayoutEffect(() => {
    forceScrollTop();
  }, [pathname, search, key]);

  return null;
}
