import { useState, useEffect, useCallback } from 'react';
import { useAuth } from 'contexts/auth-reducer/auth';
import TimeClockService from 'services/TimeClockService';

function getWorkId(userId) {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return Number(`${userId}${year}${month}${day}`);
}

const useTimeClock = (selectedUserId = null) => {
  const { state } = useAuth();
  const userId = state.user?.id;
  const userRole = state.user?.roles?.[0]?.name || 'user';
  const isAdmin = userRole === 'admin' || userRole === 'super_admin' || userRole === 'super.admin';
  const effectiveUserId = isAdmin && (selectedUserId === 0 || selectedUserId === '0') ? null : selectedUserId;
  const workId = userId ? getWorkId(effectiveUserId || userId) : null;

  const [isClockedIn, setIsClockedIn] = useState(false);
  const [lastClockIn, setLastClockIn] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // WebSocket connection
  const [ws, setWs] = useState(null);

  // Inicializar WebSocket
  useEffect(() => {
    if (!userId || !workId) return;
    const socket = new WebSocket('ws://localhost:8045/ws/tracking');

    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: 'auth',
        userId: effectiveUserId || userId,
        entityId: workId,
        entityType: 'work'
      }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    socket.onclose = () => {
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
  }, [userId, workId, effectiveUserId]);

  const handleWebSocketMessage = (data) => {
    if (data.entityType !== 'work' || data.entityId !== workId) return;
    switch (data.type) {
      case 'tracking_start':
        setIsClockedIn(true);
        setLastClockIn(data.startTime);
        loadHistory();
        break;
      case 'tracking_end':
        setIsClockedIn(false);
        setLastClockIn(null);
        loadHistory();
        break;
      default:
        break;
    }
  };

  const loadHistory = useCallback(async () => {
    if (!userId || !workId) return;
    try {
      setLoading(true);
      // Se for admin ou super admin, pode filtrar por selectedUserId
      let data;
      if (isAdmin && effectiveUserId) {
        data = await TimeClockService.getWorkHistory(workId, effectiveUserId);
      } else {
        data = await TimeClockService.getWorkHistory(workId, userId);
      }
      setHistory(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId, workId, effectiveUserId, isAdmin]);

  const loadCurrentStatus = useCallback(async () => {
    if (!userId || !workId) return;
    try {
      setLoading(true);
      const data = await TimeClockService.getCurrentStatus(effectiveUserId || userId, workId);
      setIsClockedIn(data.isClockedIn);
      setLastClockIn(data.lastClockIn);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [userId, workId, effectiveUserId]);

  const clockIn = async () => {
    if (!userId || !workId) return;
    try {
      setLoading(true);
      await TimeClockService.clockIn(userId, workId);
      setIsClockedIn(true);
      setLastClockIn(new Date().toISOString());
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clockOut = async () => {
    if (!userId || !workId) return;
    try {
      setLoading(true);
      await TimeClockService.clockOut(userId, workId);
      setIsClockedIn(false);
      setLastClockIn(null);
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentStatus();
    loadHistory();
  }, [loadCurrentStatus, loadHistory]);

  return {
    isClockedIn,
    lastClockIn,
    history,
    error,
    loading,
    clockIn,
    clockOut,
    loadHistory,
    workId,
    userRole
  };
};

export default useTimeClock; 