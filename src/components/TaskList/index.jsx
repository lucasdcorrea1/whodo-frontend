import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Avatar,
  AvatarGroup,
  Paper,
  Divider,
  Tooltip,
  LinearProgress,
  Menu,
  MenuItem,
  ListItemAvatar,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Edit as EditIcon,
  AccessTime as AccessTimeIcon,
  CalendarToday as CalendarIcon,
  PriorityHigh as PriorityHighIcon,
  Person as PersonIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { useAuth } from '../../contexts/auth-reducer/auth';
import KanbanService from '../../services/KanbanService';
import { deepPurple } from '@mui/material/colors';

const statusColors = {
  todo: '#f44336',
  'in_progress': '#ff9800',
  done: '#4caf50'
};

const priorityColors = {
  1: '#f44336',
  2: '#ff9800',
  3: '#4caf50'
};

const priorityLabels = {
  1: 'Alta',
  2: 'Média',
  3: 'Baixa'
};

function formatDateTime(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatDuration(decimalHours) {
  if (!decimalHours && decimalHours !== 0) return '';
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  return `${hours}h${minutes ? ` ${minutes}m` : ''}`;
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  return parts.map((p) => p[0]?.toUpperCase() || '').join('');
}

const TaskList = ({ tasks, onEditTask, onFetchTasks }) => {
  const { state } = useAuth();
  const userId = state.user?.id;
  const isAdmin = state.user?.roles?.some(role => role.name === 'admin');
  const [trackingStates, setTrackingStates] = useState({});
  const [loadingCards, setLoadingCards] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [activeSessions, setActiveSessions] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  useEffect(() => {
    const initialTrackingStates = {};
    tasks.forEach(card => {
      if (card.trackingReference) {
        const activeSession = card.trackingReference.status === 'active';
        if (activeSession) {
          initialTrackingStates[card.id] = {
            trackingStartedAt: card.trackingReference.startTime,
            userId: card.trackingReference.userId
          };
        }
      }
    });
    setTrackingStates(initialTrackingStates);
  }, [tasks]);

  const handleStartTracking = async (card) => {
    try {
      setLoadingCards(prev => ({ ...prev, [card.id]: true }));
      await KanbanService.startTracking(card.id, userId);
      onFetchTasks();
    } catch (error) {
      console.error('Erro ao iniciar tracking:', error);
    } finally {
      setLoadingCards(prev => ({ ...prev, [card.id]: false }));
    }
  };

  const handleEndTracking = async (card) => {
    try {
      setLoadingCards(prev => ({ ...prev, [card.id]: true }));
      await KanbanService.endTracking(card.id, userId);
      onFetchTasks();
    } catch (error) {
      console.error('Erro ao parar tracking:', error);
    } finally {
      setLoadingCards(prev => ({ ...prev, [card.id]: false }));
    }
  };

  const handleMenuOpen = (event, task) => {
    setAnchorEl(event.currentTarget);
    setSelectedTaskId(task.id);
    setActiveSessions(task.trackingReference?.status === 'active' ? [task.trackingReference] : []);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTaskId(null);
  };

  const handleStopUserTracking = async (taskId, userId) => {
    try {
      await KanbanService.endTracking(taskId, userId);
      handleMenuClose();
    } catch (error) {
      console.error('Erro ao parar tracking:', error);
    }
  };

  const handleGetUserTrackingActive = async (taskId, userId) => {
    try {
      const task = tasks.find(card => card.id === taskId);
      const workSessions = task.workSessions || [];
      const activeSession = workSessions.find(ws => ws.userId === userId && ws.status === 'active');

      return activeSession;
    } catch (error) {
      console.error('Erro ao iniciar tracking:', error);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 2, bgcolor: 'background.default', border: '1px solid #e0e0e0' }}>
      <List>
        {tasks.map((card, index) => (
          <React.Fragment key={card.id}>
            <ListItem
              sx={{
                bgcolor: 'background.paper',
                mb: 1,
                borderRadius: 1,
                '&:hover': {
                  bgcolor: 'action.hover'
                }
              }}
            >
              <ListItemText
                primary={
                  <Typography variant="subtitle1" component="div">
                    {card.title}
                  </Typography>
                }
                secondary={
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {card.description}
                    </Typography>
                    {Array.isArray(card?.assignedUsers) && card.assignedUsers.length > 0 && (
                      <Box display="flex" alignItems="center" gap={-0.5}>
                        {card.assignedUsers.map((au, idx) => (
                          <Tooltip key={au.user?.id || idx} title={au.user?.username || 'Usuário'}>
                            <Avatar
                              src={au.user?.profile?.image_profile}
                              sx={{
                                width: 24,
                                height: 24,
                                fontSize: '0.75rem',
                                bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[500],
                                border: '2px solid #fff',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                ml: idx === 0 ? 0 : -1
                              }}
                            >
                              {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                            </Avatar>
                          </Tooltip>
                        ))}
                      </Box>
                    )}
                  </Box>
                }
              />
              <ListItemSecondaryAction>
                {!isAdmin && (
                  <Tooltip title={trackingStates[card.id]?.trackingStartedAt ? 'Parar tracking' : 'Iniciar tracking'}>
                    <IconButton
                      onClick={async (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (trackingStates[card.id]?.trackingStartedAt) {
                          await handleEndTracking(card);
                        } else {
                          await handleStartTracking(card);
                        }
                      }}
                      disabled={loadingCards[card.id]}
                      sx={{
                        color: trackingStates[card.id]?.trackingStartedAt ? 'error.main' : 'primary.main'
                      }}
                    >
                      {trackingStates[card.id]?.trackingStartedAt ? <PauseIcon /> : <PlayIcon />}
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Editar tarefa">
                  <IconButton
                    variant="outlined"
                    size="small"
                    onClick={() => onEditTask(card)}
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                {isAdmin && card.workSessions?.some(ws => ws.status === 'active') && (
                  <>
                    <Tooltip title="Gerenciar sessões ativas">
                      <IconButton
                        color="primary"
                        onClick={e => handleMenuOpen(e, card)}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </Tooltip>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl) && selectedTaskId === card.id}
                      onClose={handleMenuClose}
                    >
                      {activeSessions.map((session) => (
                        <MenuItem key={session.id} onClick={() => handleStopUserTracking(card.id, session.userId)}>
                          <ListItemAvatar>
                            <Avatar
                              src={session.user?.profile?.image_profile}
                              alt={session.user?.username || 'Usuário'}
                              sx={{ width: 24, height: 24 }}
                            >
                              <PersonIcon fontSize="small" />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={session.user?.username || 'Usuário'}
                            secondary={`Iniciado em: ${formatDateTime(session.startTime)}`}
                          />
                        </MenuItem>
                      ))}
                    </Menu>
                  </>
                )}
              </ListItemSecondaryAction>
            </ListItem>
            {trackingStates[card.id]?.trackingStartedAt && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Tracking iniciado em: {formatDateTime(trackingStates[card.id]?.trackingStartedAt)}
                </Typography>
                <LinearProgress sx={{ mt: 0.5 }} color="primary" variant="indeterminate" />
              </Box>
            )}
            {index < tasks.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </List>
    </Paper>
  );
};

export default TaskList; 