import React, { useEffect, useState } from 'react';
import RichTextEditor from '../../RichTextEditor';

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
  Grid,
  IconButton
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
import SearchIcon from '@mui/icons-material/Search';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import CloseIcon from '@mui/icons-material/Close';
import ArchiveIcon from '@mui/icons-material/Archive';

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
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentValue, setEditingCommentValue] = useState('');
  const [users, setUsers] = useState([]);
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionAnchor, setMentionAnchor] = useState(null);
  const [mentionQuery, setMentionQuery] = useState('');

  useEffect(() => {
    UserService.getUsers().then(setUsers);
  }, []);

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
      setIsEditing(false);
      setLoading(false);
    }
  };

  const handleEditComment = (comment) => {
    setEditingCommentId(comment.id);
    setEditingCommentValue(comment.content);
  };

  const handleSaveEditComment = async (commentId, value) => {
    try {
      setLoading(true);
      await CommentService.updateComment(commentId, value);
      setEditingCommentId(null);
      setEditingCommentValue('');
      await loadComments();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Estrutura básica para menção (exemplo, não funcional ainda)
  const handleRichTextKeyDown = (e) => {
    if (e.key === '@') {
      setShowMentionDropdown(true);
      setMentionAnchor(e.target);
      setMentionQuery('');
    }
    if (showMentionDropdown && e.key.length === 1) {
      setMentionQuery((prev) => prev + e.key);
    }
    if (showMentionDropdown && e.key === 'Escape') {
      setShowMentionDropdown(false);
      setMentionQuery('');
    }
  };

  const filteredUsers = users.filter(u => u.username.toLowerCase().includes(mentionQuery.toLowerCase()));

  const [isEditing, setIsEditing] = useState(false);

  const formatDate = (date) => {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }
  return (
    <Paper elevation={0} sx={{ p: 2, mt: 2, border: '1px solid #e0e0e0' }}>
      <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
        Comentários
      </Typography>
      <Box sx={{ mb: 2 }}>
        {isEditing ? (
          <RichTextEditor
            value={newComment}
            onChange={(value) => setNewComment(value)}
            onSave={
              () => {
                handleAddComment();
                // setIsEditing(false);
              }
            }
            onCancel={() => {
              setIsEditing(false);
            }}
          />
        ) : (
          <Box 
            onClick={() => setIsEditing(true)}
          >
            <Typography color="text.disabled" sx={{ mb: 1 }}>Clique para adicionar uma descrição...</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                {quickDescriptions.map((desc, idx) => (
                  <Button
                    key={idx}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: 13, textTransform: 'none', bgcolor: 'background.default' }}
                    onClick={e => {
                      e.stopPropagation();
                      setIsEditing(true);
                      setNewComment(desc);
                    }}
                  >
                    {desc}
                  </Button>
                ))}
                </Box>
            <Divider />
          </Box>
        )}
        {/* Dropdown de menção (esqueleto) */}
        {showMentionDropdown && (
          <Paper sx={{ position: 'absolute', zIndex: 10, mt: 1, minWidth: 200 }}>
            {filteredUsers.map(user => (
              <Box key={user.id} sx={{ p: 1, cursor: 'pointer', '&:hover': { bgcolor: 'grey.200' } }}>
                @{user.username}
              </Box>
            ))}
          </Paper>
        )}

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
            const isEditing = editingCommentId === comment.id;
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
                    secondary={
                      isEditing ? (
                        <RichTextEditor
                          value={editingCommentValue}
                          onSave={valor => handleSaveEditComment(comment.id, valor)}
                          onCancel={() => setEditingCommentId(null)}
                        />
                      ) : (
                        <Box
                          sx={{
                            color: 'text.primary',
                            fontSize: 15,
                            cursor: 'pointer',
                            minHeight: 32,
                            px: 1,
                            py: 0.5,
                            borderRadius: 1
                          }}
                          // onClick={() => handleEditComment(comment)}
                          dangerouslySetInnerHTML={{ __html: comment.content }}
                        />
                      )
                    }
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

const RelatedTasksSection = ({ cardId, relatedTasks, taskRelated, onAddRelated, onRemoveRelated }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);

  const handleSearch = async (value) => {
    setSearchTerm(value);
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    if (!value.trim()) {
      setSearchResults([]);
      return;
    }

    setSearchTimeout(setTimeout(async () => {
      try {
        setLoading(true);
        const results = await KanbanService.searchTasks(value);
        setSearchResults(results.filter(task => task.id !== cardId));
      } catch (error) {
        console.error('Erro ao buscar tasks:', error);
      } finally {
        setLoading(false);
      }
    }, 500));
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
        Relacionamentos do Card
      </Typography>

      {/* Campo de pesquisa para adicionar relacionamentos */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
          Adicionar Relacionamento
        </Typography>
        <TextField
          fullWidth
          size="small"
          placeholder="Pesquisar cards para vincular..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
          }}
        />
      </Box>

      {/* Resultados da pesquisa */}
      {searchTerm && (
        <Box sx={{ mb: 3, bgcolor: 'background.default', p: 1, borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            Resultados da pesquisa
          </Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 1 }}>
              <CircularProgress size={20} />
            </Box>
          ) : (
            <List dense>
              {searchResults.map((task) => (
                <ListItem
                  key={task.id}
                  secondaryAction={
                    <Button
                      size="small"
                      startIcon={<LinkIcon />}
                      onClick={() => onAddRelated(task.id)}
                    >
                      Vincular
                    </Button>
                  }
                >
                  <ListItemText
                    primary={task.title}
                    secondary={`Status: ${task.status}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      )}

      {/* Cards Filhos (cards que este card é pai) */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinkIcon fontSize="small" />
          Cards Filhos
        </Typography>
        {taskRelated?.length > 0 ? (
          <List dense>
            {taskRelated?.map((related) => (
              <ListItem
                key={related.related_id}
                sx={{ bgcolor: 'background.default', borderRadius: 1, mb: 1 }}
                secondaryAction={
                  <Button
                    size="small"
                    color="error"
                    startIcon={<LinkOffIcon />}
                    onClick={() => onRemoveRelated(related.related_id)}
                  >
                    Remover
                  </Button>
                }
              >
                <ListItemText
                  primary={related.task?.title || 'Carregando...'}
                  secondary={`ID: ${related.related_id}`}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ pl: 1 }}>
            Nenhum card filho vinculado
          </Typography>
        )}
      </Box>

      {/* Cards Pais (cards que têm este card como filho) */}
      <Box>
        <Typography variant="subtitle2" color="primary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <LinkIcon fontSize="small" sx={{ transform: 'rotate(180deg)' }} />
          Cards Pais
        </Typography>
        {relatedTasks?.length > 0 ? (
          <List dense>
            {relatedTasks.map((task) => (
              <ListItem
                key={task.task_id}
                sx={{ bgcolor: 'background.default', borderRadius: 1, mb: 1 }}
              >
                <ListItemText
                  primary={task.task?.title || 'Carregando...'}
                  secondary={`ID: ${task.task_id}`}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ pl: 1 }}>
            Nenhum card pai vinculado
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

const quickDescriptions = [
  '🚀 Pronto para revisão!',
  '🔍 Precisa de revisão',
  '❓ Precisa de esclarecimento',
  '⚠️ Bloqueado por dependência',
  '✅ Tudo certo!',
];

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
  const [imageUrl, setImageUrl] = useState(formValues.image || '');
  const [uploadingImage, setUploadingImage] = useState(false);
  const { state, isAdmin, isSuperAdmin, isUser } = useAuth();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [openArchiveModal, setOpenArchiveModal] = useState(false);
  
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
            task_id: updatedCards.id,
            user_ids: assignedUsers
          });
        }
        onClose();
      } else {
        const res = await createCard(updatedCards);
        if (assignedUsers && assignedUsers.length > 0) {
          await updateCardAssignment({
            task_id: res.id,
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

  const handleAddRelatedTask = async (relatedId) => {
    try {
      await KanbanService.addRelatedTask(currentEvent.id, relatedId);
      handleFetchTrackingHistory();
    } catch (error) {
      console.error('Erro ao vincular task:', error);
    }
  };

  const handleRemoveRelatedTask = async (relatedId) => {
    try {
      await KanbanService.removeRelatedTask(currentEvent.id, relatedId);
      handleFetchTrackingHistory(); 
    } catch (error) {
      console.error('Erro ao remover vínculo:', error);
    }
  };

  const [trackingTab, setTrackingTab] = useState(0);

  const handleArchive = async () => {
    if (!currentEvent?.id) return;
    try {
      await KanbanService.archiveTask(currentEvent.id);
      setOpenArchiveModal(false);
      onClose();
      // Aqui você pode adicionar um toast/alerta de sucesso se quiser
    } catch (error) {
      setOpenArchiveModal(false);
      // Aqui você pode adicionar um toast/alerta de erro se quiser
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="xl" 
      fullWidth
      PaperProps={{
        sx: {
          minHeight: '85vh',
          maxHeight: '95vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 3,
          boxShadow: 8,
          bgcolor: 'background.default',
        }
      }}
    >
      {/* Cabeçalho estilo Jira */}
      <DialogTitle sx={{ borderBottom: '1px solid #e0e0e0', bgcolor: 'background.paper', px: 4, py: 2.5 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Chip
              label={formValues.status === 'done' ? 'Concluído' : formValues.status === 'in-progress' ? 'Em Progresso' : 'A Fazer'}
              color={formValues.status === 'done' ? 'success' : formValues.status === 'in-progress' ? 'primary' : 'default'}
              size="small"
              sx={{ fontWeight: 'bold', fontSize: 14 }}
            />
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton onClick={() => setOpenArchiveModal(true)} color="warning">
              <ArchiveIcon />
            </IconButton>
            <IconButton onClick={onClose} color="inherit">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ p: 4, flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'row', gap: 4 }}>
        {/* Coluna Esquerda */}
        <Box flex={2} minWidth={0}>
          {/* Título destacado e editável */}
          <Box mt={3}>
            {isEditingTitle ? (
              <TextField
                value={formValues.title || ''}
                onChange={(e) => setFormValues(prev => ({ ...prev, title: e.target.value }))}
                variant="standard"
                autoFocus
                onBlur={() => setIsEditingTitle(false)}
                onKeyDown={e => { if (e.key === 'Enter') setIsEditingTitle(false); }}
                fullWidth
                inputProps={{ style: { fontSize: 32, fontWeight: 700 } }}
                sx={{ fontSize: '2.2rem', fontWeight: 700, bgcolor: 'background.default', borderRadius: 1, px: 1, mb: 2 }}
              />
            ) : (
              <Typography
                variant="h3"
                fontWeight={700}
                sx={{ cursor: 'pointer', color: 'text.primary', '&:hover': { textDecoration: 'underline' }, mb: 2 }}
                onClick={() => setIsEditingTitle(true)}
              >
                {formValues.title || 'Novo Evento'}
              </Typography>
            )}
          </Box>
          <Box mb={3}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1, color: 'text.secondary' }}>Descrição</Typography>
            {isEditingDescription ? (
              <RichTextEditor
                value={formValues.description || ''}
                onChange={value => {
                  setFormValues(prev => ({ ...prev, description: value }));
                }}
                onSave={value => {
                  // setFormValues(prev => ({ ...prev, description: value }));
                  setIsEditingDescription(false);
                }}
                onCancel={() => setIsEditingDescription(false)}
              />
            ) : (
              <Box
                sx={{
                  minHeight: 120,
                  px: 2,
                  py: 1.5,
                  border: '1px solid #e0e0e0',
                  borderRadius: 2,
                  cursor: 'pointer',
                  bgcolor: formValues.description ? 'inherit' : 'background.paper',
                  '&:hover': { borderColor: 'primary.main', boxShadow: 2 }
                }}
                onClick={() => setIsEditingDescription(true)}
              >
                {formValues.description ? (
                  <Box sx={{ color: 'text.primary', fontSize: 16 }} dangerouslySetInnerHTML={{ __html: formValues.description }} />
                  ) : (
                    <Box>
                      <Typography color="text.disabled" sx={{ mb: 1 }}>Clique para adicionar uma descrição...</Typography>
                    </Box>
                  )}
              </Box>
            )}
          </Box>
          <CommentsSection cardId={currentEvent?.id} />
        </Box>
        {/* Coluna Direita */}
        <Box flex={1} minWidth={320}>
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
                <TrackingHistorySection 
                  cardId={currentEvent?.id} 
                  onHistoryUpdate={handleFetchTrackingHistory}
                  mode="tracker"
                />
              )}  

              {trackingTab === 1 && (
                <TrackingHistorySection 
                  cardId={currentEvent?.id} 
                  onHistoryUpdate={handleFetchTrackingHistory}
                  mode="history"
                />
              )}
            </Paper>
          )}
          {/* Adicionar a seção de cards relacionados */}
          {currentEvent?.id && (
            <RelatedTasksSection
              cardId={currentEvent.id}
              relatedTasks={currentEvent.relatedTasks}
              taskRelated={currentEvent.taskRelated}
              onAddRelated={handleAddRelatedTask}
              onRemoveRelated={handleRemoveRelatedTask}
            />
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3, borderTop: '1px solid #e0e0e0', bgcolor: 'background.paper', justifyContent: 'flex-end' }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={onSave} variant="contained" color="primary">
          Salvar
        </Button>
      </DialogActions>
      {/* Modal de confirmação de arquivamento */}
      <Dialog open={openArchiveModal} onClose={() => setOpenArchiveModal(false)}>
        <DialogTitle>Confirmar arquivamento</DialogTitle>
        <DialogContent>
          <Typography>Tem certeza que deseja arquivar este evento/tarefa?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenArchiveModal(false)} color="inherit">Cancelar</Button>
          <Button onClick={handleArchive} color="warning" variant="contained">Arquivar</Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
};

export default ModalEvent;
