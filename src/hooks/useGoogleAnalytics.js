import { useEffect } from 'react';

export const useGoogleAnalytics = () => {
  useEffect(() => {
    // Cria o script do gtag.js
    const script1 = document.createElement('script');
    script1.async = true;
    script1.src = 'https://www.googletagmanager.com/gtag/js?id=G-SY1FJGDH9C';
    
    // Cria o script de configuração
    const script2 = document.createElement('script');
    script2.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-SY1FJGDH9C');
    `;

    // Adiciona os scripts ao head
    document.head.appendChild(script1);
    document.head.appendChild(script2);

    // Cleanup quando o componente for desmontado
    return () => {
      document.head.removeChild(script1);
      document.head.removeChild(script2);
    };
  }, []);
}; 