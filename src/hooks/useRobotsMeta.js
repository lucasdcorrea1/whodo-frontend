import { useEffect } from 'react';

export const useRobotsMeta = (content = 'noindex') => {
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'robots';
      document.head.appendChild(meta);
    }
    
    meta.content = content;

    return () => {
      // Cleanup: reseta para noindex ao desmontar
      meta.content = 'noindex';
    };
  }, [content]);
}; 