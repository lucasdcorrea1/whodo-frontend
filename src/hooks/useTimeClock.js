import { useState, useEffect, useCallback } from 'react';
import { useAuth } from 'contexts/auth-reducer/auth';
import TimeClockService from 'services/TimeClockService';

const useTimeClock = (selectedUserId = null) => {
  const { state, isAdmin, isSuperAdmin } = useAuth();
  const userId = state.user?.id;
  const userRole = state.user?.roles?.[0]?.name || 'user';
  const effectiveUserId = isAdmin || isSuperAdmin && (selectedUserId === 0 || selectedUserId === '0') ? null : selectedUserId;

  const [isClockedIn, setIsClockedIn] = useState(false);
  const [lastPoint, setLastPoint] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadHistory = useCallback(async (selectedUserId,startDate, endDate) => {
    if (!userId) return;
    try {
      const now = new Date();

      if (!startDate) {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
      };
      if (!endDate) {
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      }
      setLoading(true);
      const finalId = isAdmin || isSuperAdmin ? selectedUserId : userId;
      const data = await TimeClockService.getPointHistory(startDate, endDate, finalId);
      setHistory(data);

      const today = new Date();
      const todayStr = today.toLocaleDateString('pt-BR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).split('/').reverse().join('-');
      

      const todayRecords = data.filter(item => item.date === todayStr);
      
      if (todayRecords.length > 0) {
        
        const lastRecord = todayRecords[0].events[todayRecords[0].events.length - 1];

        if (!lastRecord) {
          setLastPoint(null);
          setIsClockedIn(false);
          return;
        }

        setLastPoint(lastRecord);
        setIsClockedIn(lastRecord.details === 'Entrada');
      } else {
        setLastPoint(null);
        setIsClockedIn(false);
      }
    } catch (err) {
      setError(err.message);
      setHistory([]); // Reset history on error
    } finally {
      setLoading(false);
    }
  }, [userId, effectiveUserId]);

  const registerPoint = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      TimeClockService.registerPoint(effectiveUserId || userId).then(() => {
        loadHistory();
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    isClockedIn,
    lastPoint,
    history,
    error,
    loading,
    registerPoint,
    loadHistory,
    userRole
  };
};

export default useTimeClock; 