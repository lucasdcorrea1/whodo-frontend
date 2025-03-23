// useWebSocketNotifications.js
import { useEffect } from 'react';
import { toast } from 'react-toastify';

const useWebSocketNotifications = (wsUrl) => {
  useEffect(() => {
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('Conexão WebSocket estabelecida');
    };

    ws.onmessage = (event) => {
      // Aqui você pode customizar o toast conforme o conteúdo da mensagem
      toast.info(event.data, {
        icon: '🔔',
      });
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      toast.error('Erro na conexão WebSocket');
    };

    ws.onclose = () => {
      console.log('WebSocket fechado');
      toast.warn('Conexão WebSocket fechada');
    };

    // Cleanup: fecha a conexão ao desmontar o componente
    return () => {
      ws.close();
    };
  }, [wsUrl]);
};

export default useWebSocketNotifications;
