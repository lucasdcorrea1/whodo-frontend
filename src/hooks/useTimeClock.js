import { useState, useEffect, useCallback } from 'react';
import { useAuth } from 'contexts/auth-reducer/auth';
import TimeClockService from 'services/TimeClockService';

// Função auxiliar para extrair data local sem problemas de fuso horário
const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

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

  const loadHistory = useCallback(async (selectedUserId, startDate, endDate) => {
    if (!userId) return;
    try {
      const now = new Date();

      if (!startDate) {
        startDate = getLocalDateString(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
      }
      if (!endDate) {
        endDate = getLocalDateString(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
      }

      console.log('selectedUserId', selectedUserId);
      console.log('startDate', startDate);
      console.log('endDate', endDate);
      setLoading(true);
      const finalId = isAdmin || isSuperAdmin ? selectedUserId : userId;
      
      let data;
      if (finalId && finalId !== 0 && finalId !== '0') {
        const response = await TimeClockService.getPointHistoryByUser(finalId, startDate, endDate);
        const events = response.tracking || [];
        const groupedByDate = events.reduce((acc, event) => {
          const eventDateTime = new Date(event.eventTimestamp);
          const eventDate = eventDateTime.getFullYear() + '-' + 
                           String(eventDateTime.getMonth() + 1).padStart(2, '0') + '-' + 
                           String(eventDateTime.getDate()).padStart(2, '0');
          
          if (!acc[eventDate]) {
            acc[eventDate] = {
              date: eventDate,
              events: []
            };
          }
          
          acc[eventDate].events.push({
            id: event.id,
            userId: event.userId,
            eventTimestamp: event.eventTimestamp,
            details: event.details,
            user: event.user
          });
          
          return acc;
        }, {});
        
        data = Object.values(groupedByDate).sort((a, b) => new Date(b.date) - new Date(a.date));
      } else {
        data = await TimeClockService.getPointHistory(startDate, endDate, null);
      }
      
      setHistory(data);

      const today = new Date();
      const todayStr = getLocalDateString(today);
      
      const todayRecords = data.filter(item => item.date === todayStr);
      
      if (todayRecords.length > 0 && todayRecords[0].events.length > 0) {
        const todayEvents = todayRecords[0].events.sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp));
        const lastRecord = todayEvents[todayEvents.length - 1];

        setLastPoint(lastRecord);
        setIsClockedIn(lastRecord.details === 'Entrada');
      } else {
        setLastPoint(null);
        setIsClockedIn(false);
      }
    } catch (err) {
      console.error('Erro ao carregar histórico:', err);
      setError(err.message);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, [userId, isAdmin, isSuperAdmin]);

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