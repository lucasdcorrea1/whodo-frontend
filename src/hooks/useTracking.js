import { useState, useEffect, useCallback } from 'react';
import { useAuth } from 'contexts/auth-reducer/auth';
import TrackingService from 'services/TrackingService';

const useTracking = (cardId = null) => {
  const [isTracking, setIsTracking] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [trackingStartedAt, setTrackingStartedAt] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { state, isAdmin } = useAuth();
  const userId = state.user?.id;

  // WebSocket connection
  const [ws, setWs] = useState(null);

  // Inicializar WebSocket
  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8045/ws/tracking');

    socket.onopen = () => {
      console.log('WebSocket conectado');
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    socket.onclose = () => {
      console.log('WebSocket desconectado');
      // Tentar reconectar após 5 segundos
      setTimeout(() => {
        setWs(null);
      }, 5000);
    };

    setWs(socket);

    return () => {
      if (socket) {
        socket.close();
      }
    };
  }, []);

  // Reconectar WebSocket se desconectado
  useEffect(() => {
    if (!ws) {
      const socket = new WebSocket('ws://localhost:8045/ws/tracking');
      setWs(socket);
    }
  }, [ws]);

  // Atualizar tempo decorrido
  useEffect(() => {
    let intervalId;
    if (isTracking && trackingStartedAt) {
      intervalId = setInterval(() => {
        const startTime = new Date(trackingStartedAt).getTime();
        const currentTime = new Date().getTime();
        setElapsedTime(Math.floor((currentTime - startTime) / 1000));
      }, 1000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isTracking, trackingStartedAt]);

  // Carregar histórico inicial
  useEffect(() => {
    if (cardId) {
      loadHistory();
    }
  }, [cardId]);

  // Carregar sessões ativas
  // useEffect(() => {
  //   loadActiveSessions();
  // }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const response = await TrackingService.getCardHistory(cardId);
      setHistory(response.sessions || response || []); // Fallback para compatibilidade
      
      // Verificar se há sessão ativa para o usuário atual
      const sessions = response.sessions || response || [];
      const activeSession = sessions.find(
        session => session.status === 'active' && session.userId === userId
      );
      
      if (activeSession) {
        setIsTracking(true);
        setTrackingStartedAt(activeSession.startTime);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // const loadActiveSessions = async () => {
  //   try {
  //     const response = await TrackingService.getActiveSessions(isAdmin ? null : userId);
  //     setActiveSessions(response);
  //   } catch (err) {
  //     console.error('Erro ao carregar sessões ativas:', err);
  //   }
  // };

  const handleWebSocketMessage = (data) => {
    switch (data.type) {
      case 'tracking_started':
        if (data.userId === userId) {
          setIsTracking(true);
          setTrackingStartedAt(data.startTime);
        }
        // loadActiveSessions();
        break;
      
      case 'tracking_stopped':
        if (data.userId === userId) {
          setIsTracking(false);
          setTrackingStartedAt(null);
          setElapsedTime(0);
        }
        // loadActiveSessions();
        loadHistory();
        break;
      
      case 'tracking_paused':
      case 'tracking_resumed':
        // loadActiveSessions();
        loadHistory();
        break;
      
      default:
        break;
    }
  };

  const startTracking = async () => {
    try {
      setLoading(true);
      await TrackingService.startTracking(cardId, userId);
      setIsTracking(true);
      setTrackingStartedAt(new Date().toISOString());
      // loadActiveSessions();
    } catch (err) {
      toast.error(err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const stopTracking = async () => {
    try {
      setLoading(true);
      await TrackingService.stopTracking(cardId, userId);
      setIsTracking(false);
      setTrackingStartedAt(null);
      setElapsedTime(0);
      //  loadActiveSessions();
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const pauseTracking = async () => {
    try {
      setLoading(true);
      await TrackingService.pauseTracking(cardId, userId);
      //  loadActiveSessions();
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resumeTracking = async () => {
    try {
      setLoading(true);
      await TrackingService.resumeTracking(cardId, userId);
      //  loadActiveSessions();
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    isTracking,
    elapsedTime,
    trackingStartedAt,
    history,
    activeSessions,
    error,
    loading,
    startTracking,
    stopTracking,
    pauseTracking,
    resumeTracking,
    loadHistory,
    // loadActiveSessions
  };
};

export default useTracking; 