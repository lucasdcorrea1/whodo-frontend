import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  Button,
  CircularProgress,
  Alert
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useAuth } from 'contexts/auth-reducer/auth';
import KanbanService from 'services/KanbanService';

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatDuration = (hours) => {
  if (!hours && hours !== 0) return 'N/A';
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours}h${minutes ? ` ${minutes}m` : ''}`;
};

const TrackingHistory = ({ cardId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [trackingStartedAt, setTrackingStartedAt] = useState(null);
  const { state, isAdmin } = useAuth();
  const userId = state.user?.id;

  const fetchTrackingHistory = async () => {
    try {
      setLoading(true);
      const data = await KanbanService.fetchTrackingHistory(cardId);
      setHistory(data);
      
      const activeSession = data.find(session => session.status === 'active');
      if (activeSession) {
        setIsTracking(true);
        setTrackingStartedAt(activeSession.startTime);
      } else {
        setIsTracking(false);
        setTrackingStartedAt(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startTracking = async () => {
    try {
      const card = await KanbanService.getCards().then(cards => cards.find(c => c.id === cardId));
      const userIdToUse = isAdmin ? card?.assignedUser?.id : userId;
      if (!userIdToUse) {
        setError('Não é possível iniciar o tracking: usuário responsável não definido');
        return;
      }
      const data = await KanbanService.startTracking(cardId, userIdToUse);
      setIsTracking(true);
      setTrackingStartedAt(data.workSession.startTime);
      fetchTrackingHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  const stopTracking = async () => {
    try {
      const card = await KanbanService.getCards().then(cards => cards.find(c => c.id === cardId));
      
      const userIdToUse = isAdmin ? card?.assignedUser?.id : userId;
      if (!userIdToUse) {
        setError('Não é possível parar o tracking: usuário responsável não definido');
        return;
      }
      
      await KanbanService.endTracking(cardId, userIdToUse);
      setIsTracking(false);
      setTrackingStartedAt(null);
      fetchTrackingHistory();
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchTrackingHistory();
  }, [cardId]);

  return !isAdmin ? (
    <Box 
      sx={{ 
        position: 'relative',
        perspective: 'none',
        WebkitPerspective: 'none',
        transformStyle: 'flat',
        WebkitTransformStyle: 'flat'
      }}
    >
      <Paper 
        elevation={0} 
        sx={{ 
          p: 2, 
          mt: 2, 
          border: '1px solid #e0e0e0',
          transform: 'none',
          touchAction: 'manipulation',
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          userSelect: 'none',
          maxHeight: '80vh',
          overflowY: 'auto',
          position: 'relative',
          zIndex: 1000,
          '& *': {
            touchAction: 'manipulation'
          },
          WebkitOverflowScrolling: 'touch',
          '-webkit-transform': 'translate3d(0,0,0)',
          isolation: 'isolate'
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold">
            Histórico de Rastreio
          </Typography>
          <Button
            variant="contained"
            color={isTracking ? "error" : "success"}
            startIcon={isTracking ? <PauseIcon /> : <PlayArrowIcon />}
            onClick={isTracking ? stopTracking : startTracking}
            size="small"
          >
            {isTracking ? "Parar" : "Iniciar"}
          </Button>
        </Box>

        {isTracking && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Tracking em andamento desde {formatDateTime(trackingStartedAt)}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <CircularProgress size={24} />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : history.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
            Nenhum histórico de rastreio encontrado
          </Typography>
        ) : (
          <List dense>
            {history.map((item, index) => (
              <React.Fragment key={item.id}>
                <ListItem>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AccessTimeIcon fontSize="small" color="action" />
                        <Typography variant="body2">
                          {item.status === 'active' ? 'Em andamento' : 'Concluído'} - {formatDateTime(item.startTime)}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      item.endTime && (
                        <Typography variant="caption" color="text.secondary">
                          Duração: {formatDuration(item.totalTimeMinutes / 60)}
                        </Typography>
                      )
                    }
                  />
                </ListItem>
                {index < history.length - 1 && <Divider component="li" />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  ) : (
    <Paper 
      elevation={0} 
      sx={{ 
        p: 2, 
        mt: 2, 
        border: '1px solid #e0e0e0',
        transform: 'none',
        touchAction: 'manipulation',
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
        userSelect: 'none',
        maxHeight: '80vh',
        overflowY: 'auto',
        position: 'relative',
        zIndex: 'auto',
        '& *': {
          touchAction: 'manipulation'
        }
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          Histórico de Rastreio
        </Typography>
        <Button
          variant="contained"
          color={isTracking ? "error" : "success"}
          startIcon={isTracking ? <PauseIcon /> : <PlayArrowIcon />}
          onClick={isTracking ? stopTracking : startTracking}
          size="small"
        >
          {isTracking ? "Parar" : "Iniciar"}
        </Button>
      </Box>

      {isTracking && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Tracking em andamento desde {formatDateTime(trackingStartedAt)}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
          <CircularProgress size={24} />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : history.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
          Nenhum histórico de rastreio encontrado
        </Typography>
      ) : (
        <List dense>
          {history.map((item, index) => (
            <React.Fragment key={item.id}>
              <ListItem>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccessTimeIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {item.status === 'active' ? 'Em andamento' : 'Concluído'} - {formatDateTime(item.startTime)}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    item.endTime && (
                      <Typography variant="caption" color="text.secondary">
                        Duração: {formatDuration(item.totalTimeMinutes / 60)}
                      </Typography>
                    )
                  }
                />
              </ListItem>
              {index < history.length - 1 && <Divider component="li" />}
            </React.Fragment>
          ))}
        </List>
      )}
    </Paper>
  );
};

export default TrackingHistory;
