import React, { useEffect, useState } from 'react';

import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  Button,
  TextField,
  Box,
  InputLabel,
  Typography,
  Chip,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Avatar
} from '@mui/material';

import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';

import {
  priorityOptions,
  toDatetimeLocalString,
} from '../utils/calendarUtils';

import { useCards } from 'contexts/card/cards';
import { useAuth } from 'contexts/auth-reducer/auth';
import UserService from 'services/UserService';
import CompanyService from 'services/CompanyService';
import KanbanService from 'services/KanbanService';
import CommentService from 'services/CommentService';

const TrackingHistorySection = ({ cardId, history, onHistoryUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [trackingStartedAt, setTrackingStartedAt] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [users, setUsers] = useState([]);
  const [userTrackingStatus, setUserTrackingStatus] = useState({});
  const [activeSessionsTime, setActiveSessionsTime] = useState({});
  const { state } = useAuth();
  const userId = state.user?.id;
  
  const isAdmin = state.user?.roles?.some(role => role.name === 'admin');

  useEffect(() => {
    if (isAdmin) {
      UserService.getUsers().then((response) => {
        setUsers(response);
      });
    }
  }, [isAdmin]);

  useEffect(() => {
    const trackingStatus = {};
    const activeSessions = {};
    history.forEach(session => {
      if (session.status === 'active') {
        trackingStatus[session.userId] = {
          isTracking: true,
          startTime: session.startTime
        };
        activeSessions[session.userId] = Math.floor((new Date().getTime() - new Date(session.startTime).getTime()) / 1000);
      }
    });
    setUserTrackingStatus(trackingStatus);
    setActiveSessionsTime(activeSessions);

    const activeSession = history?.find(session => session.status === 'active' && session.userId === userId);
    if (activeSession) {
      setIsTracking(true);
      setTrackingStartedAt(activeSession.startTime);
    } else {
      setIsTracking(false);
      setTrackingStartedAt(null);
    }
  }, [history, userId]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      const updatedTimes = {};
      history.forEach(session => {
        if (session.status === 'active') {
          updatedTimes[session.userId] = Math.floor((new Date().getTime() - new Date(session.startTime).getTime()) / 1000);
        }
      });
      setActiveSessionsTime(updatedTimes);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [history]);

  useEffect(() => {
    let intervalId;
    if (isTracking && trackingStartedAt) {
      intervalId = setInterval(() => {
        const startTime = new Date(trackingStartedAt).getTime();
        const currentTime = new Date().getTime();
        const elapsed = Math.floor((currentTime - startTime) / (1000 * 60));
        const elapsedSecs = Math.floor((currentTime - startTime) / 1000);
        setElapsedTime(elapsed);
        setElapsedSeconds(elapsedSecs);
      }, 1000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isTracking, trackingStartedAt]);

  const startTracking = async () => {
    try {
      setLoading(true);
      await KanbanService.startTracking(cardId, selectedUserId || userId);
      setIsTracking(true);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      await new Promise(resolve => setTimeout(resolve, 200));
      onHistoryUpdate(cardId);
    }
  };

  const stopTracking = async () => {
    try {
      setLoading(true);
      await KanbanService.endTracking(cardId, selectedUserId || userId);
      setIsTracking(false);
      setTrackingStartedAt(null);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      await new Promise(resolve => setTimeout(resolve, 200));
      onHistoryUpdate(cardId);
    }
  };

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

  const formatElapsedSeconds = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${remainingSeconds}s`;
  };

  return (
    <Paper elevation={0} sx={{ p: 2, mt: 2, border: '1px solid #e0e0e0' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          Histórico de Tracking
        </Typography>
        {isAdmin ? (
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel id="user-select-label">Usuário</InputLabel>
              <Select
                labelId="user-select-label"
                value={selectedUserId || ''}
                onChange={(e) => setSelectedUserId(e.target.value)}
                label="Usuário"
              >
                {users.map((user) => (
                  <MenuItem 
                    key={user.id} 
                    value={user.id}
                  >
                    {user.username}
                    {userTrackingStatus[user.id]?.isTracking && ' (Em andamento)'}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {selectedUserId && (
              <Button
                variant="contained"
                color={userTrackingStatus[selectedUserId]?.isTracking ? "error" : "success"}
                startIcon={userTrackingStatus[selectedUserId]?.isTracking ? <PauseIcon /> : <PlayArrowIcon />}
                onClick={userTrackingStatus[selectedUserId]?.isTracking ? stopTracking : startTracking}
                size="small"
                disabled={loading}
              >
                {userTrackingStatus[selectedUserId]?.isTracking ? "Parar" : "Iniciar"}
              </Button>
            )}
          </Box>
        ) : (
          <Button
            variant="contained"
            color={isTracking ? "error" : "success"}
            startIcon={isTracking ? <PauseIcon /> : <PlayArrowIcon />}
            onClick={isTracking ? stopTracking : startTracking}
            size="small"
            disabled={loading}
          >
            {isTracking ? "Parar" : "Iniciar"}
          </Button>
        )}
      </Box>

      {isTracking && (
        <Alert 
          severity="info" 
          sx={{ 
            mb: 2,
            '& .MuiAlert-message': {
              width: '100%'
            }
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography variant="body2">
              Tracking em andamento desde {formatDateTime(trackingStartedAt)}
              {isAdmin && selectedUserId && (
                <> • Usuário: {users.find(u => u.id === selectedUserId)?.username}</>
              )}
            </Typography>
          </Box>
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
          Nenhum histórico de tracking encontrado
        </Typography>
      ) : (
        <List dense>
          {history.map((item, index) => (
            <React.Fragment key={item.id}>
              <ListItem 
                alignItems="center" 
                sx={{ 
                  py: 1,
                  ...(item.status === 'active' && {
                    backgroundColor: 'rgba(25, 118, 210, 0.08)',
                    borderRadius: 1,
                    transform: 'scale(1.00)!important',
                    '@keyframes pulse': {
                      '0%': { backgroundColor: 'rgba(25, 118, 210, 0.08)' },
                      '50%': { backgroundColor: 'rgba(25, 118, 210, 0.15)' },
                      '100%': { backgroundColor: 'rgba(25, 118, 210, 0.08)' }
                    },
                    animation: 'pulse 2s infinite'
                  }),
                }}
              >
                <ListItemIcon sx={{ minWidth: 45 }}>
                  <Avatar 
                    alt={item.user?.username || 'Usuário'} 
                    src={item.user?.profile?.image_profile || ''}
                    sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}
                  >
                    {!item.user?.profile?.image_profile && <PersonIcon />}
                  </Avatar>
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Stack spacing={0.5}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle2">
                          {item.user?.username || 'Usuário'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDateTime(item.startTime)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography 
                          variant="caption" 
                          color={item.status === 'active' ? 'primary' : 'text.secondary'}
                          fontWeight={item.status === 'active' ? 'medium' : 'regular'}
                        >
                          {item.status === 'active' 
                            ? `Em andamento • Tempo decorrido: ${formatElapsedSeconds(activeSessionsTime[item.userId] || 0)}`
                            : `Concluído • Duração: ${Math.floor(item.totalTimeMinutes / 60)}h ${Math.round(item.totalTimeMinutes % 60)}m`
                          }
                        </Typography>
                      </Box>
                    </Stack>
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

const CommentsSection = ({ cardId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadComments = async () => {
    try {
      setLoading(true);
      const response = await CommentService.getCardComments(cardId);
      setComments(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cardId) {
      loadComments();
    }
  }, [cardId]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setLoading(true);
      const { comment } = await CommentService.createComment(newComment);

      await CommentService.linkCommentToCard(comment.id, cardId);

      await loadComments();

      setNewComment('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Paper elevation={0} sx={{ p: 2, mt: 2, border: '1px solid #e0e0e0' }}>
      <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
        Comentários
      </Typography>

      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          multiline
          rows={2}
          variant="outlined"
          placeholder="Digite seu comentário..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          sx={{ mb: 1 }}
        />
        <Button
          variant="contained"
          onClick={handleAddComment}
          disabled={loading || !newComment.trim()}
          size="small"
        >
          Adicionar Comentário
        </Button>
      </Box>

      {loading && !comments.length ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
          <CircularProgress size={24} />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : comments.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
          Nenhum comentário encontrado
        </Typography>
      ) : (
        <List>
          {comments.map((comment) => {
            const { user } = comment;
            return (
              <React.Fragment key={comment.id}>
              <ListItem alignItems="flex-start">
                <ListItemIcon>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    <PersonIcon />
                  </Avatar>
                </ListItemIcon>
                <ListItemText
                  sx={{ marginLeft: 2 }}
                  primary={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2">
                        {user.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(comment.created_at)}
                      </Typography>
                    </Box>
                  }
                  secondary={comment.content}
                />
              </ListItem>
              <Divider component="li" />
            </React.Fragment>
            )
          })}
        </List>
      )}
    </Paper>
  );
};

const ModalEvent = ({
  open,
  onClose,
  currentEvent,
  formValues,
  setFormValues,
}) => {
  const { updateCard, createCard, updateCardAssignment } = useCards();
  const isScheduled = formValues.scheduled || false;
  const [assignedUser, setAssignedUser] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [totalTrackedTime, setTotalTrackedTime] = useState(0);
  const [history, setHistory] = useState([]);

  const handleFetchTrackingHistory = () => {
    KanbanService.fetchTrackingHistory(currentEvent.id).then((response) => {
    
      setHistory(response);
      const totalTime = response.reduce((sum, item) => {
        if (item.status === 'completed' && item.totalTimeMinutes) {
          return sum + item.totalTimeMinutes;
        }
        return sum;
      }, 0);
      setTotalTrackedTime(totalTime);
    });
  }

  useEffect(() => {
    if (open && currentEvent?.id) {
      handleFetchTrackingHistory();
    }
  }, [open, currentEvent?.id]);

  const currentPriority = formValues.priority || 0;
  const priorityObj = priorityOptions.find((p) => p.value === Number(currentPriority));

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setFormValues((prev) => {
      const currentDevHours = Number(prev.developmentHours) || 0;
      const newEstimated =
        newStart && currentDevHours
          ? toLocalISOString(new Date(new Date(newStart).getTime() + currentDevHours * 60 * 60 * 1000))
          : '';
      return {
        ...prev,
        startDate: newStart,
        endDate: newEstimated,
      };
    });
  };

  const handleEndDateChange = (e) => {
    const newEnd = e.target.value;
    setFormValues((prev) => {
      const start = prev.startDate ? new Date(prev.startDate) : null;
      const devHours = start ? ((new Date(newEnd) - start) / (1000 * 60 * 60)).toFixed(2) : prev.developmentHours;
      return {
        ...prev,
        endDate: newEnd,
        developmentHours: devHours,
        // estimatedDelivery: newEnd
      };
    });
  };

  const handleDevelopmentHoursChange = (e) => {
    const newDevHours = e.target.value;
    setFormValues((prev) => {
      const start = prev.startDate ? new Date(prev.startDate) : null;
      const newEstimated = start
        ? toDatetimeLocalString(new Date(start.getTime() + Number(newDevHours) * 60 * 60 * 1000))
        : '';

      return {
        ...prev,
        developmentHours: newDevHours,
        // estimatedDelivery: newEstimated,
        endDate: newEstimated
      };
    });
  };

  const handleScheduledToggle = (e) => {
    const { checked } = e.target;
    setFormValues((prev) => ({ ...prev, scheduled: checked }));
  };

  const onSave = async () => {
    const { isEditing } = formValues;

    const originalDate = new Date(formValues.estimatedDelivery);
    const newEstimatedDelivery = new Date(formValues.estimatedDelivery);

    newEstimatedDelivery.setHours(
      originalDate.getHours(),
      originalDate.getMinutes(),
      originalDate.getSeconds(),
      originalDate.getMilliseconds()
    );

    const updatedCards = {
      ...currentEvent,
      ...formValues,
      startDate: new Date(formValues.startDate),
      endDate: new Date(formValues.endDate),
      estimatedDelivery: newEstimatedDelivery.toISOString(),
      developmentHours: Number(formValues.developmentHours),
      companyId: formValues.companyId,
      isEditing: !!formValues.isEditing,
      userId: assignedUser || null
    };

    try {
      if (isEditing) {
        delete updatedCards.company;
        await updateCard(updatedCards);
        
        if (assignedUser) {
          await updateCardAssignment({
            card_id: updatedCards.id,
            user_id: assignedUser
          });
        }
        onClose();
      } else {
        delete updatedCards.id;
        const res = await createCard(updatedCards);
        
        if (assignedUser) {
          await updateCardAssignment({
            card_id: res.id,
            user_id: assignedUser
          });
        }
        onClose();
      }
    } catch (error) {
      console.error('Erro ao salvar card:', error);
    }

    setAssignedUser(false);
  };

  const [users, setUsers] = useState(null);
  const [companies, setCompanies] = useState(null);
  useEffect(() => {
    if (!open) {
      setAssignedUser(false);
      return;
    };

    setAssignedUser(currentEvent?.assignedUser?.id || false);

    CompanyService.listCompanies().then((response) => {
      setCompanies(response);
    });

    UserService.getUsers().then((response) => {
      setUsers(response);
    });
  }, [open]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{currentEvent ? 'Editar Evento' : 'Criar Evento'}</DialogTitle>
      <DialogContent>
        <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 2 }}>
          <Tab label="Detalhes" />
          {currentEvent && <Tab label="Tracking" />}
        </Tabs>

        {activeTab === 0 && (
          <>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Informações Básicas
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={isScheduled}
                    onChange={handleScheduledToggle}
                    color="success"
                    name="scheduled"
                  />
                }
                label={
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <EventAvailableIcon sx={{ fontSize: 20 }} />
                    <Typography variant="body2">Agendado</Typography>
                  </Box>
                }
              />
            </Stack>
            <TextField
              autoFocus
              margin="dense"
              name="title"
              label="Título"
              fullWidth
              variant="outlined"
              value={formValues.title}
              onChange={(e) => setFormValues((prev) => ({ ...prev, title: e.target.value }))}
            />
            {/* Datas: Início e Fim */}
            <Stack direction="row" spacing={2} mt={2}>
              <TextField
                fullWidth
                margin="dense"
                name="startDate"
                label="Início"
                type="datetime-local"
                variant="outlined"
                value={formValues.startDate}
                onChange={handleStartDateChange}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth
                margin="dense"
                name="endDate"
                label="Fim"
                type="datetime-local"
                variant="outlined"
                value={formValues.endDate}
                onChange={handleEndDateChange}
                InputLabelProps={{ shrink: true }}
              />
            </Stack>
            <TextField
              margin="dense"
              name="customData"
              label="Local / Dados Customizados"
              fullWidth
              variant="outlined"
              value={formValues.customData}
              onChange={(e) => setFormValues((prev) => ({ ...prev, customData: e.target.value }))}
              sx={{ mt: 2 }}
            />
            {/* Prioridade */}
            <Stack direction="row" spacing={2} mt={2} alignItems="center">
              <Box flexGrow={1}>
                <TextField
                  margin="dense"
                  name="priority"
                  label="Prioridade"
                  select
                  fullWidth
                  variant="outlined"
                  value={formValues.priority}
                  onChange={(e) => setFormValues((prev) => ({ ...prev, priority: e.target.value }))}
                >
                  {priorityOptions.map((p) => (
                    <MenuItem key={p.value} value={p.value}>
                      {p.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Box>
              {priorityObj && (
                <Chip
                  label={priorityObj.label}
                  icon={<PriorityHighIcon />}
                  sx={{
                    backgroundColor: priorityObj.color,
                    color: '#fff',
                    fontWeight: 'bold',
                    '& .MuiChip-icon': { color: '#fff' }
                  }}
                />
              )}
            </Stack>
            {/* Status */}
            <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
              <InputLabel id="status-label">Status</InputLabel>
              <Select
                labelId="status-label"
                name="status"
                value={formValues.status}
                onChange={(e) => setFormValues((prev) => ({ ...prev, status: e.target.value }))}
                label="Status"
              >
                <MenuItem value="todo">A Fazer</MenuItem>
                <MenuItem value="in-progress">Em Andamento</MenuItem>
                <MenuItem value="done">Concluído</MenuItem>
              </Select>
            </FormControl>
            {/* Estimativa de Entrega */}
            <TextField
              margin="dense"
              name="estimatedDelivery"
              label="Data de Entrega"
              type="datetime-local"
              fullWidth
              variant="outlined"
              value={formValues.estimatedDelivery}
              onChange={(e) => setFormValues((prev) => ({ ...prev, estimatedDelivery: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              sx={{ mt: 2 }}
            />
            {/* Horas de Desenvolvimento */}
            <TextField
              margin="dense"
              name="developmentHours"
              label="Horas de Desenvolvimento"
              type="number"
              fullWidth
              variant="outlined"
              value={formValues.developmentHours}
              onChange={handleDevelopmentHoursChange}
              InputLabelProps={{ shrink: true }}
              sx={{ mt: 2 }}
            />
            <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
              <InputLabel id="assigned-user-label">Atribuir Usuário</InputLabel>
              <Select
                labelId="assigned-user-label"
                name="assignedUser"
                value={assignedUser}
                onChange={(e) => setAssignedUser(e.target.value)}
                label="Atribuir Usuário"
              >
                {users && users.map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.username}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {/* Projeto */}
            <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
              <InputLabel id="project-label">Projeto</InputLabel>
              <Select
                labelId="project-label"
                name="company"
                value={formValues.companyId}
                onChange={(e) => setFormValues((prev) => ({ ...prev, companyId: e.target.value }))}
                label="Projeto"
              >
                {companies && companies.map((company) => (
                  <MenuItem key={company.id} value={company.id}>
                    {company.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {currentEvent && (
              <Box sx={{ mt: 4 }}>
                <Divider sx={{ my: 2 }} />
                <CommentsSection cardId={currentEvent.id} />
              </Box>
            )}
          </>
        )}

        {activeTab === 1 && currentEvent && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Histórico de Tracking
            </Typography>
            
            {/* Resumo de Tempo */}
            <Paper elevation={0} sx={{ p: 2, mb: 2, border: '1px solid #e0e0e0', bgcolor: 'rgba(0,0,0,0.02)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AccessTimeIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="subtitle1" fontWeight="medium">
                  Tempo Gasto
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h4" fontWeight="bold" color="primary">
                  {Math.floor(totalTrackedTime / 60)}h {(totalTrackedTime % 60).toFixed(0)}m
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CalendarTodayIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    {history?.filter(item => item.status === 'completed')?.length || 0} sessões
                  </Typography>
                </Box>
              </Box>
            </Paper>
            
            {/* Histórico Detalhado */}
            <TrackingHistorySection 
              cardId={currentEvent.id} 
              history={history || []}
              onHistoryUpdate={handleFetchTrackingHistory}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={onSave} variant="contained" color="primary">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModalEvent;
