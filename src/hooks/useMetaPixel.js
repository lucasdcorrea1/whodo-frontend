import { useEffect } from 'react';

export const useMetaPixel = () => {
  useEffect(() => {
    // Cria o script principal do Meta Pixel
    const script = document.createElement('script');
    script.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '1511193796407003');
      fbq('track', 'PageView');
    `;

    // Cria a tag noscript com a imagem
    const noscriptTag = document.createElement('noscript');
    const img = document.createElement('img');
    img.height = "1";
    img.width = "1";
    img.style.display = "none";
    img.src = "https://www.facebook.com/tr?id=1511193796407003&ev=PageView&noscript=1";
    noscriptTag.appendChild(img);

    // Adiciona os elementos ao DOM
    document.head.appendChild(script);
    document.body.appendChild(noscriptTag);

    // Cleanup quando o componente for desmontado
    return () => {
      document.head.removeChild(script);
      document.body.removeChild(noscriptTag);
    };
  }, []);
}; 

