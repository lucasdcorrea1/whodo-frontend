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
      if (card.workSessions && Array.isArray(card.workSessions)) {
        const activeSession = card.workSessions.find(session => 
          session?.status === 'active' && (
            !isAdmin && session?.userId === userId
          ) || (
            isAdmin && card.workSessions?.some(ws => ws.status === 'active')
          )
        );
        if (activeSession && activeSession.startTime) {
          initialTrackingStates[card.id] = {
            trackingStartedAt: activeSession.startTime,
            userId: activeSession.userId
          };
        }
      }
    });
    setTrackingStates(initialTrackingStates);
  }, [tasks, userId]);

  const handleStartTracking = async (card) => {
    try {
      await KanbanService.startTracking(card.id, userId);
    } catch (error) {
      console.error('Erro ao iniciar tracking:', error);
    } finally {
      onFetchTasks();
    }
  };

  const handleEndTracking = async (card) => {
    try {
      await KanbanService.endTracking(card.id, userId);
    } catch (error) {
      console.error('Erro ao parar tracking:', error);
    } finally {

      onFetchTasks();
    }
  };

  const handleMenuOpen = (event, task) => {
    setAnchorEl(event.currentTarget);
    setSelectedTaskId(task.id);
    setActiveSessions(task.workSessions?.filter(ws => ws.status === 'active') || []);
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
    <Paper sx={{ p: 2 }}>
      <List>
        {tasks.map((card, index) => (
          <React.Fragment key={card.id}>
            <ListItem
              sx={{
                bgcolor: 'background.paper',
                mb: 1,
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
                alignItems: 'flex-start'
              }}
            >
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {card.title}
                    </Typography>
                    <Chip
                      label={card.status === 'todo' ? 'A Fazer' : card.status === 'in_progress' ? 'Em Andamento' : 'Concluído'}
                      size="small"
                      sx={{
                        backgroundColor: statusColors[card.status] || '#ccc',
                        color: '#fff'
                      }}
                    />
                  </Box>
                }
                secondary={
                  <Box display="flex" flexDirection="column" gap={0.5} mt={1}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <PriorityHighIcon sx={{ fontSize: 16, color: priorityColors[card.priority] }} />
                        <Typography variant="caption">
                          {priorityLabels[card.priority]}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <AccessTimeIcon sx={{ fontSize: 16 }} />
                        <Typography variant="caption">
                          {formatDuration(card.developmentHours)}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <CalendarIcon sx={{ fontSize: 16 }} />
                        <Typography variant="caption">
                          {formatDateTime(card.estimatedDelivery)}
                        </Typography>
                      </Box>
                    </Box>
                    {trackingStates[card.id]?.trackingStartedAt && (
                      <Typography variant="caption" color="error" sx={{ fontStyle: 'italic' }}>
                        Em andamento
                      </Typography>
                    )}
                    {card.comments && (
                      <Typography variant="caption" color="text.secondary">
                        {card.comments}
                      </Typography>
                    )}
                  </Box>
                }
              />
              <ListItemSecondaryAction>
                <Box display="flex" alignItems="center" gap={1}>
                  {card.assignedUser && (
                    <AvatarGroup max={3} spacing="small">
                      <Avatar
                        src={card.assignedUser.profile?.image_profile || undefined}
                        sx={{
                          width: 32,
                          height: 32,
                          fontSize: '0.75rem',
                          bgcolor: card.assignedUser.profile?.image_profile ? 'transparent' : deepPurple[500]
                        }}
                      >
                        {!card.assignedUser.profile?.image_profile && getInitials(card.assignedUser.username)}
                      </Avatar>
                    </AvatarGroup>
                  )}
                  {!isAdmin && (
                    <Tooltip title={trackingStates[card.id]?.trackingStartedAt ? 'Parar tracking' : 'Iniciar tracking'}>
                      <IconButton
                        onClick={async (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const activeSession = await handleGetUserTrackingActive(card.id, userId);
                          console.log({activeSession});
                          if (activeSession) {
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
                </Box>
                {trackingStates[card.id]?.trackingStartedAt && (
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      Tracking iniciado em: {formatDateTime(trackingStates[card.id]?.trackingStartedAt)}
                    </Typography>
                    <LinearProgress sx={{ mt: 0.5 }} color="primary" variant="indeterminate" />
                  </Box>
                )}
              </ListItemSecondaryAction>
            </ListItem>
            {index < tasks.length - 1 && <Divider />}
          </React.Fragment>
        ))}
      </List>
    </Paper>
  );
};

export default TaskList; 