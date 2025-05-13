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
  Avatar,
  Grid
} from '@mui/material';

import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';
import Autocomplete from '@mui/material/Autocomplete';
import useTracking from 'hooks/useTracking';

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
import CDNService from 'services/CDNService';

const TrackerActiveSession = ({
  isTracking,
  loading,
  elapsedSeconds,
  onStart,
  onStop,
  userTrackingStatus,
  selectedUserId,
  users,
  isAdmin,
  setSelectedUserId
}) => {
  const trackingUserId = isAdmin && selectedUserId ? selectedUserId : null;
  const trackingActive = trackingUserId
    ? userTrackingStatus[trackingUserId]?.isTracking
    : isTracking;
  const trackingElapsed = trackingUserId
    ? userTrackingStatus[trackingUserId]?.startTime
      ? Math.floor((Date.now() - new Date(userTrackingStatus[trackingUserId].startTime).getTime()) / 1000)
      : 0
    : elapsedSeconds;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      {isAdmin && (
        <FormControl size="small" sx={{ minWidth: 160, mb: 1 }}>
          <InputLabel id="user-select-label">Usuário</InputLabel>
          <Select
            labelId="user-select-label"
            value={selectedUserId || ''}
            onChange={(e) => setSelectedUserId(e.target.value)}
            label="Usuário"
            sx={{ fontSize: 13 }}
          >
            {users.map((user) => (
              <MenuItem key={user.id} value={user.id} sx={{ fontSize: 13 }}>
                {user.username}
                {userTrackingStatus[user.id]?.isTracking && ' (Em andamento)'}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
      <Typography variant="subtitle2" sx={{ mb: 0.5, fontSize: 15 }}>Registrar trabalho</Typography>
      <Box sx={{
        fontSize: 24,
        fontWeight: 'bold',
        letterSpacing: 1,
        bgcolor: '#f5f5f5',
        borderRadius: 2,
        px: 2,
        py: 1,
        mb: 1,
        minWidth: 100,
        textAlign: 'center',
        border: '1px solid #e0e0e0',
        fontFamily: 'monospace'
      }}>
        {new Date(trackingElapsed * 1000).toISOString().substr(11, 8)}
      </Box>
      <Button
        variant="contained"
        color={trackingActive ? 'error' : 'success'}
        startIcon={trackingActive ? <PauseIcon /> : <PlayArrowIcon />}
        onClick={trackingActive ? onStop : onStart}
        size="small"
        disabled={loading || (isAdmin && !selectedUserId && users.length > 0)}
        sx={{ minWidth: 120, fontSize: 13, py: 0.5 }}
      >
        {trackingActive ? 'Parar' : 'Iniciar'}
      </Button>
    </Box>
  );
};

const TrackerHistoryList = ({
  history,
  users,
  userTrackingStatus,
  isAdmin,
  selectedUserId,
  setSelectedUserId
}) => {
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
  return (
    <Box>
      {isAdmin && (
        <FormControl size="small" sx={{ minWidth: 220, mb: 2 }}>
          <InputLabel id="user-select-label">Usuário</InputLabel>
          <Select
            labelId="user-select-label"
            value={selectedUserId || ''}
            onChange={(e) => setSelectedUserId(e.target.value)}
            label="Usuário"
          >
            {users.map((user) => (
              <MenuItem key={user.id} value={user.id}>
                {user.username}
                {userTrackingStatus[user.id]?.isTracking && ' (Em andamento)'}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
      <Typography variant="h6" sx={{ mb: 2 }}>Histórico de Horas</Typography>
      <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', bgcolor: '#fafafa' }}>
        {history.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
            Nenhum histórico de rastreio encontrado
          </Typography>
        ) : (
          <List dense>
            {history.map((item, index) => (
              <React.Fragment key={item.id}>
                <ListItem alignItems="center" sx={{ py: 1 }}>
                  <ListItemIcon sx={{ minWidth: 45 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                      <PersonIcon />
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle2">{item.user?.username || 'Usuário'}</Typography>
                        <Typography variant="caption" color="text.secondary">{formatDateTime(item.startTime)}</Typography>
                      </Box>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {item.status === 'active'
                          ? 'Em andamento'
                          : `Concluído • Duração: ${Math.floor(item.totalTimeMinutes / 60)}h ${Math.round(item.totalTimeMinutes % 60)}m`}
                      </Typography>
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
  );
};

const TrackingHistorySection = ({ cardId, onHistoryUpdate, mode = 'tracker' }) => {
  const {
    isTracking,
    elapsedTime,
    history,
    error,
    loading,
    startTracking,
    stopTracking,
    pauseTracking,
    resumeTracking,
    loadHistory
  } = useTracking(cardId);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [users, setUsers] = useState([]);
  const { state, isAdmin } = useAuth();
  const userId = state.user?.id;

  useEffect(() => {
    if (isAdmin) {
      UserService.getUsers().then((response) => {
        setUsers(response);
      });
    }
  }, [isAdmin]);

  function formatElapsedTime(minutes) {
    if (!minutes && minutes !== 0) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.floor(minutes % 60);
    return `${hours.toString().padStart(2, '0')}:${remainingMinutes.toString().padStart(2, '0')}`;
  }

  if (mode === 'tracker') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
        {isAdmin && (
          <FormControl size="small" sx={{ minWidth: 160, mb: 1 }}>
            <InputLabel id="user-select-label">Usuário</InputLabel>
            <Select
              labelId="user-select-label"
              value={selectedUserId || ''}
              onChange={(e) => setSelectedUserId(e.target.value)}
              label="Usuário"
              sx={{ fontSize: 13 }}
            >
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id} sx={{ fontSize: 13 }}>
                  {user.username}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
        <Typography variant="subtitle2" sx={{ mb: 0.5, fontSize: 15 }}>Registrar trabalho</Typography>
        <Box sx={{
          fontSize: 24,
          fontWeight: 'bold',
          letterSpacing: 1,
          bgcolor: '#f5f5f5',
          borderRadius: 2,
          px: 2,
          py: 1,
          mb: 1,
          minWidth: 100,
          textAlign: 'center',
          border: '1px solid #e0e0e0',
          fontFamily: 'monospace'
        }}>
          {formatElapsedTime(elapsedTime)}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            color={isTracking ? 'error' : 'success'}
            startIcon={isTracking ? <PauseIcon /> : <PlayArrowIcon />}
            onClick={isTracking ? stopTracking : startTracking}
            size="small"
            disabled={loading || (isAdmin && !selectedUserId && users.length > 0)}
            sx={{ minWidth: 120, fontSize: 13, py: 0.5 }}
          >
            {isTracking ? 'Parar' : 'Iniciar'}
          </Button>
          {isTracking && (
            <Button
              variant="outlined"
              color="warning"
              startIcon={<PauseIcon />}
              onClick={pauseTracking}
              size="small"
              disabled={loading}
              sx={{ minWidth: 120, fontSize: 13, py: 0.5 }}
            >
              Pausar
            </Button>
          )}
        </Box>
        {error && (
          <Alert severity="error" sx={{ mt: 1, width: '100%' }}>
            {error}
          </Alert>
        )}
      </Box>
    );
  }

  console.log('history', history);
  return (
    <Box>
      {isAdmin && (
        <FormControl size="small" sx={{ minWidth: 220, mb: 2 }}>
          <InputLabel id="user-select-label">Usuário</InputLabel>
          <Select
            labelId="user-select-label"
            value={selectedUserId || ''}
            onChange={(e) => setSelectedUserId(e.target.value)}
            label="Usuário"
          >
            {users.map((user) => (
              <MenuItem key={user.id} value={user.id}>
                {user.username}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
      <Typography variant="h6" sx={{ mb: 2 }}>Histórico de Horas</Typography>
      <Paper elevation={0} sx={{ p: 2, border: '1px solid #e0e0e0', bgcolor: '#fafafa' }}>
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
                <ListItem alignItems="center" sx={{ py: 1 }}>
                  <ListItemIcon sx={{ minWidth: 45 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                      <PersonIcon />
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle2">{item.user?.username || 'Usuário'}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(item.startTime).toLocaleString('pt-BR')}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        {item.status === 'active'
                          ? 'Em andamento'
                          : `Concluído • Duração: ${formatElapsedTime(item.totalTimeMinutes)}`}
                      </Typography>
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
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [totalTrackedTime, setTotalTrackedTime] = useState(0);
  const [history, setHistory] = useState([]);
  const [trackingTab, setTrackingTab] = useState(0);
  const [imageUrl, setImageUrl] = useState(formValues.image || '');
  const [uploadingImage, setUploadingImage] = useState(false);
  const { state, isAdmin, isSuperAdmin, isUser } = useAuth();
  
  const handleFetchTrackingHistory = () => {
    // KanbanService.fetchTrackingHistory(currentEvent.id).then((response) => {
    
    //   setHistory(response);
    //   const totalTime = response.reduce((sum, item) => {
    //     if (item.status === 'completed' && item.totalTimeMinutes) {
    //       return sum + item.totalTimeMinutes;
    //     }
    //     return sum;
    //   }, 0);
    //   setTotalTrackedTime(totalTime);
    // });
  }

  useEffect(() => {
    if (open && currentEvent?.id) {
      handleFetchTrackingHistory();
    }
  }, [open, currentEvent?.id]);

  useEffect(() => {
    if (open) {
      setImageUrl(currentEvent?.imageUrl || '');
    }
  }, [open, currentEvent]);


  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setFormValues((prev) => {
      return {
        ...prev,
        startDate: newStart,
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
        endDate: newEstimated
      };
    });
  };

  const handleScheduledToggle = (e) => {
    const { checked } = e.target;
    setFormValues((prev) => ({ ...prev, scheduled: checked }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const result = await CDNService.uploadImage(file);
      setImageUrl(result.objectURL);
      setFormValues((prev) => ({ ...prev, image: result.objectURL }));
    } catch (err) {
      alert('Erro ao fazer upload da imagem.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setImageUrl('');
    setFormValues((prev) => ({ ...prev, image: '' }));
  };

  const getCompanyId = () => {
    if (isAdmin || isSuperAdmin) {
      return formValues.companyId;
    }
    return state.user.companyId;
  }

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
      companyId: getCompanyId(),
      isEditing: !!formValues.isEditing,
      userIds: assignedUsers || null,
      imageUrl: imageUrl || '',
    };

    try {
      if (isEditing) {
        await updateCard(updatedCards);
        if (assignedUsers && assignedUsers.length > 0) {
          await updateCardAssignment({
            card_id: updatedCards.id,
            user_ids: assignedUsers
          });
        }
        onClose();
      } else {
        const res = await createCard(updatedCards);
        if (assignedUsers && assignedUsers.length > 0) {
          await updateCardAssignment({
            card_id: res.id,
            user_ids: assignedUsers
          });
        }
        onClose();
      }
    } catch (error) {
      console.error('Erro ao salvar card:', error);
    }

    setAssignedUsers([]);
  };

  const [users, setUsers] = useState(null);
  const [companies, setCompanies] = useState(null);
  useEffect(() => {
    if (!open) {
      setAssignedUsers([]);
      return;
    };

    setAssignedUsers(currentEvent?.assignedUsers?.map(u => u.user_id) || []);

    CompanyService.listCompanies().then((response) => {
      setCompanies(response);
    });

    UserService.getUsers().then((response) => {
      setUsers(response);
    });
  }, [open, currentEvent]);


  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          minHeight: '80vh',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      {/* Cabeçalho estilo Jira */}
      <DialogTitle sx={{ borderBottom: '1px solid #e0e0e0', bgcolor: 'background.paper', px: 3, py: 2 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Chip
            label={formValues.status === 'done' ? 'Concluído' : formValues.status === 'in-progress' ? 'Em Progresso' : 'A Fazer'}
            color={formValues.status === 'done' ? 'success' : formValues.status === 'in-progress' ? 'primary' : 'default'}
            size="small"
            sx={{ fontWeight: 'bold', fontSize: 14 }}
          />
          <TextField
            value={formValues.title || ''}
            onChange={(e) => setFormValues(prev => ({ ...prev, title: e.target.value }))}
            variant="standard"
            placeholder="Novo Evento"
            fullWidth
            sx={{ fontSize: '1.5rem', fontWeight: 600 }}
          />
        </Box>
      </DialogTitle>
      <DialogContent sx={{ p: 3, flex: 1, overflow: 'auto' }}>
        <Grid container spacing={3}>
          {/* Coluna Esquerda */}
          <Grid item xs={12} md={8} mt={2}>
            <TextField
              multiline
              minRows={7}
              label="Descrição"
              value={formValues.comments || ''}
              onChange={e => setFormValues(prev => ({ ...prev, comments: e.target.value }))}
              fullWidth
              sx={{ mb: 3 }}
            />
            <CommentsSection cardId={currentEvent?.id} />
          </Grid>
          {/* Coluna Direita */}
          <Grid item xs={12} md={4} mt={2}>
            <Paper sx={{ p: 2, mb: 2 }}>
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                  <PersonIcon />
                </Avatar>
                {/* <Typography>{users?.find(u => u.id === assignedUser)?.username || 'Sem responsável'}</Typography> */}
              </Box>
              <Divider sx={{ my: 1 }} />
              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel id="status-label">Status</InputLabel>
                <Select
                  labelId="status-label"
                  name="status"
                  value={formValues.status}
                  onChange={e => setFormValues(prev => ({ ...prev, status: e.target.value }))}
                  label="Status"
                >
                  <MenuItem value="todo">A Fazer</MenuItem>
                  <MenuItem value="in-progress">Em Andamento</MenuItem>
                  <MenuItem value="done">Concluído</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel id="priority-label">Prioridade</InputLabel>
                <Select
                  labelId="priority-label"
                  name="priority"
                  value={formValues.priority}
                  onChange={e => setFormValues(prev => ({ ...prev, priority: e.target.value }))}
                  label="Prioridade"
                >
                  {priorityOptions.map((p) => (
                    <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              {isAdmin || isSuperAdmin && (
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel id="project-label">Projeto</InputLabel>
                  <Select
                  labelId="project-label"
                  name="company"
                  value={formValues.companyId}
                  onChange={e => setFormValues(prev => ({ ...prev, companyId: e.target.value }))}
                  label="Projeto"
                >
                  {companies && companies.map((company) => (
                    <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                  ))}
                  </Select>
                </FormControl>
              )}
              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <Autocomplete
                  multiple
                  id="assigned-users"
                  options={users || []}
                  value={users?.filter(u => assignedUsers.includes(u.id)) || []}
                  onChange={(event, newValue) => setAssignedUsers(newValue.map(u => u.id))}
                  getOptionLabel={(option) => option.username}
                  renderOption={(props, option) => (
                    <li {...props} key={option.id}>
                      <Avatar src={option.avatarUrl} sx={{ width: 24, height: 24, mr: 1 }}>
                        {!option.avatarUrl && option.username[0]}
                      </Avatar>
                      {option.username}
                    </li>
                  )}
                  renderTags={(selected, getTagProps) =>
                    selected.map((option, index) => (
                      <Chip
                        key={option.id}
                        avatar={<Avatar src={option.avatarUrl}>{!option.avatarUrl && option.username[0]}</Avatar>}
                        label={option.username}
                        {...getTagProps({ index })}
                        sx={{ fontSize: 13 }}
                      />
                    ))
                  }
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  disableCloseOnSelect
                  fullWidth
                  size="small"
                  renderInput={(params) => (
                    <TextField {...params} label="Responsáveis" placeholder="Selecione os responsáveis..." />
                  )}
                  sx={{ mb: 2 }}
                />
              </FormControl>
              {/* Upload de Imagem */}
              <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Button
                  variant="outlined"
                  component="label"
                  size="small"
                  disabled={uploadingImage}
                  sx={{ minWidth: 0, p: 0.5 }}
                >
                  {uploadingImage ? 'Enviando...' : 'Anexar Imagem'}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImageChange}
                  />
                </Button>
                {imageUrl && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 36, height: 36, borderRadius: 1, overflow: 'hidden', border: '1px solid #eee', ml: 1 }}>
                      <img src={imageUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </Box>
                    <Button size="small" onClick={handleRemoveImage} color="error">Remover</Button>
                  </Box>
                )}
              </Box>
              <Divider sx={{ my: 2 }} />
              <TextField
                size="small"
                name="startDate"
                label="Início"
                type="datetime-local"
                variant="outlined"
                value={formValues.startDate}
                onChange={handleStartDateChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
                sx={{ mb: 2 }}
              />
              <TextField
                size="small"
                name="endDate"
                label="Término"
                type="datetime-local"
                variant="outlined"
                value={formValues.endDate}
                onChange={handleEndDateChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
                sx={{ mb: 2 }}
              />
              <TextField
                size="small"
                name="estimatedDelivery"
                label="Entrega"
                type="datetime-local"
                variant="outlined"
                value={formValues.estimatedDelivery}
                onChange={e => setFormValues(prev => ({ ...prev, estimatedDelivery: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                fullWidth
                sx={{ mb: 2 }}
              />
              <TextField
                size="small"
                name="developmentHours"
                label="Horas Previstas"
                type="number"
                variant="outlined"
                value={formValues.developmentHours}
                onChange={handleDevelopmentHoursChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
                sx={{ mb: 2 }}
              />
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
                    <Typography variant="body2">Evento Agendado</Typography>
                  </Box>
                }
                sx={{ mt: 1 }}
              />
            </Paper>
            {/* Tracking destacado abaixo dos detalhes */}
            {currentEvent?.id && (
              <Paper sx={{ p: 2, mb: 2, bgcolor: 'background.default', border: '1px solid #e0e0e0' }}>
                <Tabs value={trackingTab} onChange={(_, v) => setTrackingTab(v)} aria-label="tracking tabs" sx={{ mb: 2 }}>
                  <Tab label="Rastreio" />
                  <Tab label="Histórico" />
                </Tabs>
                {trackingTab === 0 && (
                  <Box>
                    <TrackingHistorySection 
                      cardId={currentEvent?.id} 
                      onHistoryUpdate={handleFetchTrackingHistory}
                      mode="tracker"
                    />
                  </Box>
                )}
                {trackingTab === 1 && (
                  <Box>
                    <TrackingHistorySection 
                      cardId={currentEvent?.id} 
                      onHistoryUpdate={handleFetchTrackingHistory}
                      mode="history"
                    />
                  </Box>
                )}
              </Paper>
            )}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 2, borderTop: '1px solid #e0e0e0', bgcolor: 'background.paper' }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={onSave} variant="contained" color="primary">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModalEvent;
