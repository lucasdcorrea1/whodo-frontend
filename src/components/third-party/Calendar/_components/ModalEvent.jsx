import React, { useEffect, useState, useMemo } from 'react';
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
  IconButton,
  Grid,
  InputAdornment,
  Fade,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Tooltip,
} from '@mui/material';

import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import PersonIcon from '@mui/icons-material/Person';
import Autocomplete from '@mui/material/Autocomplete';
import useTracking from 'hooks/useTracking';
import SearchIcon from '@mui/icons-material/Search';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import CloseIcon from '@mui/icons-material/Close';
import ArchiveIcon from '@mui/icons-material/Archive';
import BusinessIcon from '@mui/icons-material/Business';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SaveIcon from '@mui/icons-material/Save';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import {
  priorityOptions,
  toDatetimeLocalString,
} from '../utils/calendarUtils';

import { useCards } from 'contexts/card/cards';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useWorkspaceStatus, useOptimizedStatusInfo, useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import UserService from 'services/UserService';
import CompanyService from 'services/CompanyService';
import KanbanService from 'services/KanbanService';
import CommentService from 'services/CommentService';
import CDNService from 'services/CDNService';
import TagService from 'services/TagService';
import TrackingService from 'services/TrackingService';

const taskTypeOptions = [
  { value: 'epic', label: 'Épico', icon: '🎯' },
  { value: 'story', label: 'História', icon: '📖' },
  { value: 'task', label: 'Tarefa', icon: '✅' },
  { value: 'bug', label: 'Bug', icon: '🐛' },
  { value: 'subtask', label: 'Sub-tarefa', icon: '📋' }
];

const defaultTagColors = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F8C471', '#82E0AA', '#F1948A', '#85C1E9'
];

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
      ? Math.floor((Date.now() - new Date(userTrackingStatus[trackingUserId].startTime).getTime()) / 1000) : 0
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
  const { currentWorkspace } = useWorkspaces();
  const userId = state.user?.id;

  const configTracking  = currentWorkspace?.workspaceConfig?.kanbanConfig.timeTracking.mode === 'session' ? 'session' : 'manual';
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

const RelatedTasksSection = ({ cardId, relationships, onAddRelated, onRemoveRelated, onOpenRelatedCard, updatingRelationships }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [searchType, setSearchType] = useState('child'); // 'parent' ou 'child'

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

  const handleAddTask = (relatedId) => {
    onAddRelated(relatedId, 'child');
    setSearchTerm('');
    setSearchResults([]);
  };

  const handleRemoveTask = (relatedId) => {
    onRemoveRelated(relatedId, 'child');
  };

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        Cards Filhos
        {updatingRelationships && <CircularProgress size={16} />}
      </Typography>

      {/* Campo de pesquisa para adicionar filhos */}
      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Pesquisar cards para vincular como filhos..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
          }}
        />
      </Box>

      {/* Resultados da pesquisa para filhos */}
      {searchTerm && (
        <Box sx={{ mb: 3, bgcolor: 'background.default', p: 1, borderRadius: 1, border: '1px solid #e0e0e0' }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            Resultados da pesquisa
          </Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 1 }}>
              <CircularProgress size={20} />
            </Box>
          ) : searchResults.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 1 }}>
              Nenhum resultado encontrado
            </Typography>
          ) : (
            <List dense>
              {searchResults.map((task) => (
                <ListItem
                  key={task.id}
                  secondaryAction={
                    <Button
                      size="small"
                      startIcon={<LinkIcon />}
                      onClick={() => handleAddTask(task.id)}
                    >
                      Vincular como Filho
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

      {/* Lista de cards filhos */}
      {relationships?.childTasks?.length > 0 ? (
        <List dense>
          {relationships.childTasks.map((child) => (
            <ListItem
              key={child.id}
              sx={{ bgcolor: 'background.default', borderRadius: 1, mb: 1, border: '1px solid #e0e0e0' }}
              secondaryAction={
                <Button
                  size="small"
                  color="error"
                  startIcon={<LinkOffIcon />}
                  onClick={() => handleRemoveTask(child.id)}
                >
                  Remover
                </Button>
              }
            >
              <ListItemText
                primary={
                  <Typography 
                    variant="subtitle2" 
                    sx={{ 
                      cursor: 'pointer',
                      '&:hover': { 
                        color: 'primary.main', 
                        textDecoration: 'underline' 
                      } 
                    }}
                    onClick={() => onOpenRelatedCard?.(child)}
                  >
                    {child.title}
                  </Typography>
                }
                secondary={`ID: ${child.id} • Status: ${child.status}`}
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ pl: 1 }}>
          Nenhum card filho vinculado
        </Typography>
      )}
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

const StatusChip = React.memo(({ statusInfo }) => (
  <Chip
    label={statusInfo.label}
    size="small"
    sx={{ 
      fontWeight: 'bold', 
      fontSize: 14,
      backgroundColor: statusInfo.color,
      color: '#fff',
      '& .MuiChip-label': {
        color: '#fff !important'
      }
    }}
  />
));

const ManualTimeTracker = ({ cardId, onTimeUpdate }) => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('add'); // 'add' ou 'remove'
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [description, setDescription] = useState('');
  const [workDate, setWorkDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [manualEntries, setManualEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const { isAdmin } = useAuth();
  // Carregar entradas manuais quando o componente for montado ou cardId mudar
  useEffect(() => {
    if (cardId) {
      loadManualEntries();
    }
  }, [cardId]);

  const loadManualEntries = async () => {
    if (!cardId) return;
    
    try {
      setLoadingEntries(true);
      const response = await TrackingService.getCardHistory(cardId);
      setManualEntries(response.timeEntries || []);
    } catch (err) {
      console.error('Erro ao carregar entradas manuais:', err);
    } finally {
      setLoadingEntries(false);
    }
  };

  const handleOpen = (timeMode) => {
    setMode(timeMode);
    setOpen(true);
    setError(null);
    setHours('');
    setMinutes('');
    setDescription('');
  };

  const handleClose = () => {
    setOpen(false);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!hours && !minutes) {
      setError('Informe pelo menos horas ou minutos');
      return;
    }

    if (!description.trim()) {
      setError('Descrição é obrigatória');
      return;
    }

    const totalMinutes = (parseInt(hours || '0') * 60) + parseInt(minutes || '0');

    if (totalMinutes <= 0) {
      setError('Tempo deve ser maior que zero');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = {
        workDate,
        duration: totalMinutes, // Agora enviando minutos diretamente
        description: description.trim()
      };

      if (mode === 'add') {
        await TrackingService.addManualTime('card', cardId, data);
      } else {
        await TrackingService.removeManualTime('card', cardId, data);
      }

      // Recarregar entradas manuais após sucesso
      await loadManualEntries();

      if (onTimeUpdate) {
        onTimeUpdate();
      }

      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Erro ao processar solicitação');
    } finally {
      setLoading(false);
    }
  };

  const formatTimeInput = (value, max = 59) => {
    const num = parseInt(value) || 0;
    return Math.min(Math.max(0, num), max).toString().padStart(2, '0');
  };

  const formatDurationFromMinutes = (minutes) => {
    const hours = Math.floor(Math.abs(minutes) / 60);
    const remainingMinutes = Math.abs(minutes) % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('pt-BR');
  };

  const formatDateOnly = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const getTotalManualTime = () => {
    return manualEntries.reduce((total, entry) => total + entry.duration_minutes, 0);
  };

  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: 2.5, 
        mb: 2, 
        border: '1px solid #e0e0e0', 
        borderRadius: 3,
        bgcolor: 'background.paper',
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: '#e0e0e0',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
        }
      }}
    >
      {/* Linha do título e resultado */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <AccessTimeIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
          <Typography variant="subtitle2" fontWeight="600" color="text.primary" sx={{ fontSize: '0.95rem' }}>
            Tempo Trabalhado
          </Typography>
        </Box>
        
        {manualEntries.length > 0 && (
          <Typography 
            variant="body2" 
            fontWeight="600"
            sx={{
              color: 'text.primary',
              bgcolor: 'grey.50',
              border: '1px solid #e8e8e8',
              px: 2,
              py: 0.75,
              borderRadius: 2,
              fontSize: '0.85rem'
            }}
          >
            {formatDurationFromMinutes(getTotalManualTime())}
          </Typography>
        )}
      </Box>

      {/* Linha dos botões */}
      <Box sx={{ display: 'flex', gap: 1.5, mb: manualEntries.length > 0 ? 2 : 0 }}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddIcon sx={{ fontSize: 16 }} />}
          onClick={() => handleOpen('add')}
          sx={{ 
            flex: 1,
            py: 1,
            fontSize: '0.8rem',
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: '500',
            color: 'text.primary',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '&:hover': {
              borderColor: 'text.secondary',
              bgcolor: 'grey.50',
              boxShadow: 'none'
            }
          }}
        >
          Adicionar
        </Button>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RemoveIcon sx={{ fontSize: 16 }} />}
          onClick={() => handleOpen('remove')}
          sx={{ 
            flex: 1,
            py: 1,
            fontSize: '0.8rem',
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: '500',
            color: 'text.primary',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '&:hover': {
              borderColor: 'text.secondary',
              bgcolor: 'grey.50',
              boxShadow: 'none'
            }
          }}
        >
          Remover
        </Button>
      </Box>

      {/* Accordion minimalista para histórico */}
      {manualEntries.length > 0 && (
        <Accordion 
          elevation={0}
          sx={{ 
            bgcolor: 'transparent',
            '&:before': { display: 'none' },
            '& .MuiAccordionSummary-root': {
              minHeight: 36,
              px: 0,
              '&.Mui-expanded': { minHeight: 36 }
            },
            '& .MuiAccordionSummary-content': {
              margin: '8px 0',
              '&.Mui-expanded': { margin: '8px 0' }
            }
          }}
        >
          <AccordionSummary 
            expandIcon={<ExpandMoreIcon sx={{ fontSize: 18, color: 'text.disabled' }} />}
            sx={{ px: 0, py: 0 }}
          >
            <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.75rem', fontWeight: '500' }}>
              Ver {manualEntries.length} entrada{manualEntries.length !== 1 ? 's' : ''}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0, pt: 0, pb: 1 }}>
            {loadingEntries ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                <CircularProgress size={20} sx={{ color: 'text.disabled' }} />
              </Box>
            ) : (
              <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                {manualEntries
                  .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                  .map((entry, index) => (
                  <Box 
                    key={entry.id}
                    sx={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      py: 1.5,
                      px: 2,
                      mb: 1,
                      borderRadius: 2,
                      bgcolor: index % 2 === 0 ? 'grey.25' : 'transparent',
                      border: '1px solid #f0f0f0'
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontSize: '0.85rem',
                          color: entry.duration_minutes < 0 ? 'text.primary' : 'text.primary',
                          fontWeight: '600',
                          mb: 0.5
                        }}
                      >
                        {entry.duration_minutes < 0 ? '−' : '+'}{formatDurationFromMinutes(Math.abs(entry.duration_minutes))}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ 
                          fontSize: '0.8rem',
                          lineHeight: 1.4,
                          wordBreak: 'break-word'
                        }}
                      >
                        {entry.description}
                        {isAdmin && entry.user && (
                          <>
                            <br/>
                            Usuário: {entry.user.username}
                          </>
                        )}
                      </Typography>
                    </Box>
                    <Typography 
                      variant="caption" 
                      color="text.disabled" 
                      sx={{ 
                        fontSize: '0.7rem',
                        ml: 2,
                        flexShrink: 0,
                        textAlign: 'right',
                        fontWeight: '500'
                      }}
                    >
                      {formatDateOnly(entry.created_at)}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </AccordionDetails>
        </Accordion>
      )}

      <Dialog 
        open={open} 
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
            border: '1px solid #f0f0f0',
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{ 
          bgcolor: 'background.paper', 
          color: 'text.primary',
          borderBottom: '1px solid #f5f5f5',
          py: 3,
          px: 4,
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          {mode === 'add' ? (
            <AddIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
          ) : (
            <RemoveIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
          )}
          <Typography variant="h6" fontWeight="600" sx={{ fontSize: '1.1rem' }}>
            {mode === 'add' ? 'Adicionar Tempo Manual' : 'Remover Tempo Manual'}
          </Typography>
        </DialogTitle>
        
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            {/* Data do trabalho */}
            <TextField
              label="Data do Trabalho"
              type="date"
              value={workDate}
              onChange={(e) => setWorkDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarTodayIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: 'background.default',
                  '& fieldset': {
                    borderColor: '#d0d0d0'
                  }
                }
              }}
            />

            {/* Tempo */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 2, color: 'text.secondary' }}>
                Tempo Trabalhado
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={5}>
                  <TextField
                    label="Horas"
                    type="number"
                    value={hours}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || parseInt(value) >= 0) {
                        setHours(value);
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value) {
                        setHours(formatTimeInput(e.target.value, 999));
                      }
                    }}
                    inputProps={{ 
                      min: 0,
                      style: { textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }
                    }}
                    fullWidth
                    size="large"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        bgcolor: 'background.default',
                        '& fieldset': {
                          borderColor: '#d0d0d0'
                        }
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={2} sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" color="text.disabled" fontWeight="300">
                    :
                  </Typography>
                </Grid>
                <Grid item xs={5}>
                  <TextField
                    label="Minutos"
                    type="number"
                    value={minutes}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '' || (parseInt(value) >= 0 && parseInt(value) <= 59)) {
                        setMinutes(value);
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value) {
                        setMinutes(formatTimeInput(e.target.value, 59));
                      }
                    }}
                    inputProps={{ 
                      min: 0, 
                      max: 59,
                      style: { textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }
                    }}
                    fullWidth
                    size="large"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        bgcolor: 'background.default',
                        '& fieldset': {
                          borderColor: '#d0d0d0'
                        }
                      }
                    }}
                  />
                </Grid>
              </Grid>
              
              {/* Visualização do tempo total */}
              {(hours || minutes) && (
                <Fade in={true}>
                  <Box sx={{ 
                    mt: 3, 
                    p: 2.5, 
                    bgcolor: 'grey.50',
                    border: '1px solid #e8e8e8',
                    borderRadius: 2,
                    textAlign: 'center'
                  }}>
                    <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: '600' }}>
                      {mode === 'add' ? '+ ' : '− '}
                      {formatTimeInput(hours || '0', 999)}h {formatTimeInput(minutes || '0', 59)}m
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: '500' }}>
                      {mode === 'add' ? 'Tempo a ser adicionado' : 'Tempo a ser removido'}
                    </Typography>
                  </Box>
                </Fade>
              )}
            </Box>

            {/* Descrição */}
            <TextField
              label="Descrição"
              multiline
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={`Descreva o trabalho realizado${mode === 'remove' ? ' ou motivo da remoção' : ''}...`}
              fullWidth
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '& fieldset': {
                    borderColor: '#d0d0d0'
                  }
                }
              }}
            />

            {/* Erro */}
            {error && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {error}
              </Alert>
            )}
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button 
            onClick={handleClose}
            variant="outlined"
            sx={{ borderRadius: 2, textTransform: 'none' }}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSubmit} 
            variant="contained"
            color={mode === 'add' ? 'success' : 'error'}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : <SaveIcon />}
            sx={{ borderRadius: 2, textTransform: 'none', minWidth: 120 }}
          >
            {loading ? 'Processando...' : (mode === 'add' ? 'Adicionar' : 'Remover')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

const StatusSelect = React.memo(({ value, onChange, statusConfig }) => {
  const orderedStatuses = useMemo(() => {
    return Object.entries(statusConfig).sort(
      ([, a], [, b]) => (a.order || 0) - (b.order || 0)
    );
  }, [statusConfig]);

  return (
    <FormControl fullWidth size="small" sx={{ mb: 2 }}>
      <InputLabel id="status-label">Status</InputLabel>
      <Select
        labelId="status-label"
        name="status"
        value={value}
        onChange={onChange}
        label="Status"
      >
        {orderedStatuses.map(([statusId, statusData]) => (
          <MenuItem key={statusId} value={statusId}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: statusData.color,
                }}
              />
              {statusData.label}
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
});

const SessionTimeTracker = ({ cardId, onTimeUpdate }) => {
  const {
    isTracking,
    elapsedTime,
    error,
    loading,
    startTracking,
    stopTracking,
  } = useTracking(cardId);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [users, setUsers] = useState([]);
  const { state, isAdmin } = useAuth();
  const { currentWorkspace } = useWorkspaces();
  const userId = state.user?.id;

  const [sessions, setSessions] = useState([]);
  const [timeEntries, setTimeEntries] = useState([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      UserService.getUsers().then((response) => {
        setUsers(response);
      });
    }
  }, [isAdmin]);

  useEffect(() => {
    if (cardId) {
      loadTimeEntries();
    }
  }, [cardId]);

  const loadTimeEntries = async () => {
    if (!cardId) return;
    
    try {
      setLoadingEntries(true);
      const response = await TrackingService.getCardHistory(cardId);
      setSessions(response.sessions || []);
      setTimeEntries(response.timeEntries || []);
    } catch (err) {
      console.error('Erro ao carregar timeEntries:', err);
    } finally {
      setLoadingEntries(false);
    }
  };

  const handleStartSession = async () => {
    try {
      await startTracking();
      if (onTimeUpdate) {
        onTimeUpdate();
      }
    } catch (err) {
      console.error('Erro ao iniciar sessão:', err);
    }
  };

  const handleStopSession = async () => {
    try {
      await stopTracking();
      await loadTimeEntries();
      if (onTimeUpdate) {
        onTimeUpdate();
      }
    } catch (err) {
      console.error('Erro ao parar sessão:', err);
    }
  };

  function formatElapsedTime(minutes) {
    if (!minutes && minutes !== 0) return '00:00';
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.floor(minutes % 60);
    return `${hours.toString().padStart(2, '0')}:${remainingMinutes.toString().padStart(2, '0')}`;
  }

  const formatDurationFromMinutes = (minutes) => {
    const hours = Math.floor(Math.abs(minutes) / 60);
    const remainingMinutes = Math.abs(minutes) % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('pt-BR');
  };

  const formatDateOnly = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('pt-BR');
  };

  const getActiveSessions = () => {
    return sessions.filter(session => session.status === 'active');
  };

  const getCompletedSessions = () => {
    return sessions.filter(session => session.status === 'completed');
  };

  const getManualTimeEntries = () => {
    return timeEntries.filter(entry => entry.session_id === null);
  };

  const getSessionTimeEntries = () => {
    return timeEntries.filter(entry => entry.session_id !== null);
  };

  const getTotalSessionTime = () => {
    return timeEntries.reduce((total, entry) => {
      return total + (entry.duration_minutes || 0);
    }, 0);
  };

  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: 2.5, 
        mb: 2, 
        border: '1px solid #e0e0e0', 
        borderRadius: 3,
        bgcolor: 'background.paper',
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: '#e0e0e0',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
        }
      }}
    >
      {/* Linha do título e resultado */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <AccessTimeIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
          <Typography variant="subtitle2" fontWeight="600" color="text.primary" sx={{ fontSize: '0.95rem' }}>
            Sessão de Trabalho
          </Typography>
        </Box>
        
        {timeEntries.length > 0 && (
          <Typography 
            variant="body2" 
            fontWeight="600"
            sx={{
              color: 'text.primary',
              bgcolor: 'grey.50',
              border: '1px solid #e8e8e8',
              px: 2,
              py: 0.75,
              borderRadius: 2,
              fontSize: '0.85rem'
            }}
          >
            {formatDurationFromMinutes(getTotalSessionTime())}
          </Typography>
        )}
      </Box>

      {/* Timer ativo */}
      {isTracking && (
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          gap: 1, 
          mb: 2,
          p: 2,
          bgcolor: 'success.50',
          border: '1px solid',
          borderColor: 'success.200',
          borderRadius: 2
        }}>
          <Typography variant="caption" color="success.main" sx={{ fontWeight: '600', fontSize: '0.75rem' }}>
            SESSÃO ATIVA
          </Typography>
          <Box sx={{
            fontSize: 24,
            fontWeight: 'bold',
            letterSpacing: 1,
            color: 'success.main',
            fontFamily: 'monospace'
          }}>
            {formatElapsedTime(elapsedTime)}
          </Box>
        </Box>
      )}

      {/* Sessões ativas de outros usuários (para admin) */}
      {isAdmin && getActiveSessions().length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            Sessões Ativas
          </Typography>
          {getActiveSessions().map((session) => (
            <Box key={session.id} sx={{ 
              p: 1.5, 
              bgcolor: 'warning.50', 
              border: '1px solid',
              borderColor: 'warning.200',
              borderRadius: 1,
              mb: 1
            }}>
              <Typography variant="body2" sx={{ fontWeight: '600', fontSize: '0.85rem' }}>
                <Box component="span" sx={{ color: 'warning.main' }}>●</Box>
                {' '}Sessão em andamento
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Iniciado em: {formatDate(session.startTime)}
                {session.user && ` • Usuário: ${session.user.username}`}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      {/* Seletor de usuário para admin */}
      {isAdmin && users.length > 0 && (
        <FormControl size="small" sx={{ minWidth: 200, mb: 2 }}>
          <InputLabel id="user-select-label">Usuário</InputLabel>
          <Select
            labelId="user-select-label"
            value={selectedUserId || ''}
            onChange={(e) => setSelectedUserId(e.target.value)}
            label="Usuário"
            sx={{ fontSize: '0.8rem' }}
          >
            {users.map((user) => (
              <MenuItem key={user.id} value={user.id} sx={{ fontSize: '0.8rem' }}>
                {user.username}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}

      {/* Linha dos botões */}
      <Box sx={{ display: 'flex', gap: 1.5, mb: (timeEntries.length > 0 || getCompletedSessions().length > 0) ? 2 : 0 }}>
        <Button
          variant={isTracking ? "contained" : "outlined"}
          color={isTracking ? "error" : "success"}
          size="small"
          startIcon={isTracking ? <PauseIcon sx={{ fontSize: 16 }} /> : <PlayArrowIcon sx={{ fontSize: 16 }} />}
          onClick={isTracking ? handleStopSession : handleStartSession}
          disabled={loading || (isAdmin && !selectedUserId && users.length > 0)}
          sx={{ 
            flex: 1,
            py: 1,
            fontSize: '0.8rem',
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: '500',
            ...(isTracking ? {
              bgcolor: 'error.main',
              '&:hover': {
                bgcolor: 'error.dark',
              }
            } : {
              color: 'success.main',
              borderColor: 'success.main',
              bgcolor: 'background.paper',
              '&:hover': {
                borderColor: 'success.dark',
                bgcolor: 'success.50',
                boxShadow: 'none'
              }
            })
          }}
        >
          {isTracking ? 'Parar' : 'Iniciar'}
        </Button>
      </Box>

      {/* Erro */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Accordion minimalista para histórico */}
      {(getManualTimeEntries().length > 0 || getSessionTimeEntries().length > 0) && (
        <Accordion 
          elevation={0}
          sx={{ 
            bgcolor: 'transparent',
            '&:before': { display: 'none' },
            '& .MuiAccordionSummary-root': {
              minHeight: 36,
              px: 0,
              '&.Mui-expanded': { minHeight: 36 }
            },
            '& .MuiAccordionSummary-content': {
              margin: '8px 0',
              '&.Mui-expanded': { margin: '8px 0' }
            }
          }}
        >
          <AccordionSummary 
            expandIcon={<ExpandMoreIcon sx={{ fontSize: 18, color: 'text.disabled' }} />}
            sx={{ px: 0, py: 0 }}
          >
            <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.75rem', fontWeight: '500' }}>
              Ver {getManualTimeEntries().length + getSessionTimeEntries().length} entrada{(getManualTimeEntries().length + getSessionTimeEntries().length) !== 1 ? 's' : ''}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0, pt: 0, pb: 1 }}>
            {loadingEntries ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                <CircularProgress size={20} sx={{ color: 'text.disabled' }} />
              </Box>
            ) : (
              <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                {/* Mostrar apenas timeEntries - sejam manuais ou de sessão */}
                {[
                  ...getManualTimeEntries().map(entry => ({ ...entry, type: 'manual' })),
                  ...getSessionTimeEntries().map(entry => ({ ...entry, type: 'session' }))
                ]
                  .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                  .map((entry, index) => (
                  <Box 
                    key={`timeEntry-${entry.id}`}
                    sx={{ 
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      py: 1.5,
                      px: 2,
                      mb: 1,
                      borderRadius: 2,
                      bgcolor: index % 2 === 0 ? 'grey.25' : 'transparent',
                      border: '1px solid #f0f0f0'
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontSize: '0.85rem',
                          color: 'text.primary',
                          fontWeight: '600',
                          mb: 0.5
                        }}
                      >
                        {entry.duration_minutes < 0 ? '−' : '+'}
                        {formatDurationFromMinutes(Math.abs(entry.duration_minutes || 0))}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ 
                          fontSize: '0.8rem',
                          lineHeight: 1.4,
                          wordBreak: 'break-word'
                        }}
                      >
                        {entry.type === 'session' ? (
                          (() => {
                            const relatedSession = sessions.find(s => s.id === entry.session_id);
                            if (relatedSession) {
                              if (relatedSession.status === 'active') {
                                return `Em andamento - Iniciado em: ${formatDate(relatedSession.startTime)}`;
                              } else {
                                return `${formatDate(relatedSession.startTime)} - ${formatDate(relatedSession.endTime)}`;
                              }
                            }
                            return formatDate(entry.work_date || entry.created_at);
                          })()
                        ) : (
                          formatDateOnly(entry.work_date || entry.created_at)
                        )}
                        {isAdmin && entry.user && (
                          <>
                            <br/>
                            Usuário: {entry.user.username}
                          </>
                        )}
                        {entry.description && (
                          <>
                            <br/>
                            {entry.description}
                          </>
                        )}
                      </Typography>
                    </Box>
                    <Typography 
                      variant="caption" 
                      color="text.disabled" 
                      sx={{ 
                        fontSize: '0.7rem',
                        ml: 2,
                        flexShrink: 0,
                        textAlign: 'right',
                        fontWeight: '500'
                      }}
                    >
                      {entry.type === 'manual' ? 'Manual' : 'Sessão'}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </AccordionDetails>
        </Accordion>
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
  onOpenRelatedCard,
  onUpdateCurrentEvent,
}) => {
  const isEditing = formValues.isEditing || false;
  const { updateCard, createCard, updateCardAssignment } = useCards();
  const { getStatusConfigByWorkspaceId } = useWorkspaceStatus();
  const { currentWorkspace, fetchWorkspaces, workspaces } = useWorkspaces();
  const workspaceId = isEditing ? (formValues.workspaceId || null) : currentWorkspace?.id;
  const statusInfo = useOptimizedStatusInfo(formValues.status, workspaceId);

  // Obtém as configurações de visibilidade dos campos
  const visibleFields = useMemo(() => {
    const workspace = workspaces.find(w => w.id === workspaceId);
    if (!workspace?.workspaceConfig?.kanbanConfig?.visibleFields) {
      // Se não houver configuração, mostra todos os campos por padrão
      return {
        taskType: { visible: true, order: 0 },
        timeWorked: { visible: true, order: 1 },
        status: { visible: true, order: 2 },
        priority: { visible: true, order: 3 },
        assignees: { visible: true, order: 4 },
        workspace: { visible: true, order: 5 },
        tags: { visible: true, order: 6 },
        attachments: { visible: true, order: 7 },
        dueDate: { visible: true, order: 8 },
        estimatedHours: { visible: true, order: 9 },
        scheduledEvent: { visible: true, order: 10 },
        parentChildTask: { visible: true, order: 11 }
      };
    }
    return workspace.workspaceConfig.kanbanConfig.visibleFields;
  }, [workspaceId, workspaces]);

  // Função para ordenar os campos visíveis
  const getOrderedVisibleFields = () => {
    if (!visibleFields) return [];
    
    return Object.entries(visibleFields)
      .filter(([_, config]) => config.visible)
      .sort((a, b) => (a[1].order || 0) - (b[1].order || 0));
  };

  const configTracking = currentWorkspace?.workspaceConfig?.kanbanConfig?.timeTracking;

  const isScheduled = formValues.scheduled || false;
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [imageUrl, setImageUrl] = useState(formValues.image || '');
  const [uploadingImage, setUploadingImage] = useState(false);
  const { state, isAdmin, isSuperAdmin } = useAuth();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [openArchiveModal, setOpenArchiveModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [searchType, setSearchType] = useState('child');
  const [updatingRelationships, setUpdatingRelationships] = useState(false);
  const [users, setUsers] = useState(null);
  const [companies, setCompanies] = useState(null);
  const [workspaceChangeAlert, setWorkspaceChangeAlert] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [tagsInputValue, setTagsInputValue] = useState('');
  const [loadingTags, setLoadingTags] = useState(false);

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
        setSearchResults(results.filter(task => task.id !== currentEvent?.id));
      } catch (error) {
        console.error('Erro ao buscar tasks:', error);
      } finally {
        setLoading(false);
      }
    }, 500));
  };

  const handleAddTask = (relatedId, type) => {
    handleAddRelatedTask(relatedId, type);
    setSearchTerm('');
    setSearchResults([]);
  };

  useEffect(() => {
    if (open) {
      fetchWorkspaces();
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
    const { isEditing, scheduled } = formValues;

    const originalDate = new Date(scheduled ? formValues.startDate : formValues.estimatedDelivery);
    const newEstimatedDelivery = new Date(scheduled ? formValues.endDate : formValues.estimatedDelivery);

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
      developmentHours: Number(formValues.developmentHours),
      companyId: getCompanyId(),
      isEditing: !!formValues.isEditing,
      userIds: assignedUsers || null,
      imageUrl: imageUrl || '',
      taskType: formValues.taskType || 'task',
      tags: selectedTags || [],
      tagIds: selectedTags?.map(tag => tag.id).filter(id => id) || [],
    };

    if (scheduled) {
      updatedCards.estimatedDelivery = newEstimatedDelivery.toISOString();
    }

    if (!isEditing) {
      updatedCards.workspaceId = currentWorkspace?.id;
    }

    try {
      let cardId;
      
      if (isEditing) {
        await updateCard(updatedCards);
        cardId = updatedCards.id;
        
      
        if (assignedUsers && assignedUsers.length > 0) {
          console.log('assignedUsers');
          await updateCardAssignment({
            task_id: updatedCards.id,
            user_ids: assignedUsers
          });
          
        } else {
          console.log('assignedUsers');
          await updateCardAssignment({
            task_id: updatedCards.id,
            user_ids: []
          });
        }
      } else {
        const res = await createCard(updatedCards);
        cardId = res.id;
        
        if (assignedUsers && assignedUsers.length > 0) {
          await updateCardAssignment({
            task_id: res.id,
            user_ids: assignedUsers
          });
        }
      }

      if (cardId && selectedTags) {
        try {
          const tagIds = selectedTags.map(tag => tag.id).filter(id => id);
          await TagService.updateTaskTags(cardId, tagIds);
        } catch (error) {
          console.error('Erro ao salvar tags:', error);
        }
      }

      onClose();
    } catch (error) {
      console.error('Erro ao salvar card:', error);
    }

    setAssignedUsers([]);
    setSelectedTags([]);
  };

  useEffect(() => {
    if (!open) {
      setAssignedUsers([]);
      setWorkspaceChangeAlert(null);
      setSelectedTags([]);
      setAllTags([]);
      setTagsInputValue('');
      setLoadingTags(false);
      return;
    };

    if (!currentEvent) {
      if (currentWorkspace) {
        const firstStatus = currentWorkspace?.statusConfig
        const status = Object.keys(firstStatus)[0] || 'todo';
        if (formValues.status) {
          setFormValues(prev => ({ ...prev, status: formValues.status }));
        } else {
          setFormValues(prev => ({ ...prev, status: status }));
        }
      };
      setAssignedUsers([state.user.id]);
    } else {
      setAssignedUsers(currentEvent?.assignedUsers?.map(u => u.user_id) || []);
      setFormValues(prev => ({ ...prev, status: currentEvent.status }));
    }

    if (currentEvent?.taskWorkspace && currentEvent.taskWorkspace.length > 0) {
      const currentWorkspaceId = currentEvent.taskWorkspace[0].workspaceId;
      setFormValues(prev => ({ ...prev, workspaceId: currentWorkspaceId }));
    } 

    if (currentEvent?.taskType) {
      setFormValues(prev => ({ ...prev, taskType: currentEvent.taskType }));
    }

    if (currentEvent?.id) {
      loadTaskTags(currentEvent.id);
    } else {
      setSelectedTags([]);
    }

    if (formValues.workspaceId === null && !isEditing) {
      setFormValues(prev => ({ ...prev, workspaceId: currentWorkspace?.id }));
    }

    TagService.searchTags('').then((response) => {
      setAllTags(response || []);
    }).catch(error => {
      console.error('Erro ao carregar tags:', error);
      setAllTags([]);
    });

    CompanyService.listCompanies().then((response) => {
      setCompanies(response);
    });

    UserService.getUsers().then((response) => {
      setUsers(response);
    });

  }, [open, currentEvent]);

  const loadTaskTags = async (taskId) => {
    try {
      if (currentEvent?.taskTags && currentEvent.taskTags.length > 0) {
        const tags = currentEvent.taskTags.map(taskTag => taskTag.tag_id).filter(tag => tag && tag.id);
        setSelectedTags(tags);
      } else {
        setSelectedTags([]);
      }
    } catch (error) {
      console.error('Erro ao carregar tags da task:', error);
      setSelectedTags([]);
    }
  };

  const handleCreateTag = async (tagName) => {
    if (!tagName.trim()) return null;
    
    try {
      setLoadingTags(true);
      const randomColor = defaultTagColors[Math.floor(Math.random() * defaultTagColors.length)];
      
      const newTag = await TagService.createTag({
        name: tagName.trim(),
        description: `Tag criada automaticamente: ${tagName.trim()}`,
        color: randomColor
      });
      
      setAllTags(prev => [...prev, newTag]);
      
      return newTag;
    } catch (error) {
      console.error('Erro ao criar tag:', error);
      return null;
    } finally {
      setLoadingTags(false);
    }
  };

  const handleTagsChange = async (event, newValue, reason, details) => {
    if (reason === 'createOption' && details?.option) {
      const newTag = await handleCreateTag(details.option);
      if (newTag) {
        setSelectedTags([...selectedTags, newTag]);
      }
    } else if (reason === 'selectOption') {
      const lastSelected = newValue[newValue.length - 1];
      if (lastSelected && lastSelected.isNewTag) {
        const newTag = await handleCreateTag(lastSelected.name);
        if (newTag) {
          const filteredValues = newValue.filter(tag => !tag.isNewTag);
          setSelectedTags([...filteredValues, newTag]);
        }
      } else {
        setSelectedTags(newValue || []);
      }
    } else {
      setSelectedTags(newValue || []);
    }
    
    setTagsInputValue('');
  };

  const filterTagOptions = (options, { inputValue }) => {
    const filtered = options.filter(option =>
      option.name.toLowerCase().includes(inputValue.toLowerCase())
    );

    if (filtered.length === 0 && inputValue.trim() !== '') {
      return [{
        id: `create-${inputValue}`,
        name: inputValue.trim(),
        color: defaultTagColors[Math.floor(Math.random() * defaultTagColors.length)],
        isNewTag: true
      }];
    }

    return filtered;
  };

  const handleKeyDown = async (event) => {
    if (event.key === 'Enter' && tagsInputValue.trim() !== '') {
      event.preventDefault();
      
      const existingTag = allTags.find(tag => 
        tag.name.toLowerCase() === tagsInputValue.trim().toLowerCase()
      );
      
      if (existingTag) {
        if (!selectedTags.find(tag => tag.id === existingTag.id)) {
          setSelectedTags([...selectedTags, existingTag]);
        }
      } else {
        const newTag = await handleCreateTag(tagsInputValue.trim());
        if (newTag) {
          setSelectedTags([...selectedTags, newTag]);
        }
      }
      
      setTagsInputValue('');
    }
  };

  const handleArchive = async () => {
    if (!currentEvent?.id) return;
    try {
      await KanbanService.archiveTask(currentEvent.id);
      setOpenArchiveModal(false);
      onClose();
    } catch (error) {
      setOpenArchiveModal(false);
    }
  };

  const handleAddRelatedTask = async (relatedId, type = 'child') => {
    if (!currentEvent?.id) return;
    
    try {
      if (type === 'parent') {
        await KanbanService.addRelatedTask(relatedId, currentEvent.id);
      } else {
        await KanbanService.addRelatedTask(currentEvent.id, relatedId);
      }
      await updateCurrentEventRelationships();
    } catch (error) {
      console.error('Erro ao vincular task:', error);
    }
  };

  const handleRemoveRelatedTask = async (relatedId, type = 'child') => {
    if (!currentEvent?.id) return;
    
    try {
      if (type === 'parent') {
        await KanbanService.removeRelatedTask(relatedId, currentEvent.id);
      } else {
        await KanbanService.removeRelatedTask(currentEvent.id, relatedId);
      }
      await updateCurrentEventRelationships();
    } catch (error) {
      console.error('Erro ao remover vínculo:', error);
    }
  };

  const updateCurrentEventRelationships = async () => {
    if (!currentEvent?.id) return;
    
    try {
      setUpdatingRelationships(true);
      const updatedCard = await KanbanService.getCardById(currentEvent.id);
      if (updatedCard) {
        setFormValues(prev => ({ 
          ...prev, 
          ...updatedCard,
          taskType: updatedCard.taskType || prev.taskType || 'task'
        }));
        if (onUpdateCurrentEvent) {
          onUpdateCurrentEvent(updatedCard);
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar relacionamentos:', error);
    } finally {
      setUpdatingRelationships(false);
    }
  };

  const handleWorkspaceChange = (newWorkspaceId) => {
    const previousWorkspaceId = formValues.workspaceId;
    
    if (previousWorkspaceId !== newWorkspaceId) {
      let newStatus = '';
      if (newWorkspaceId) {
        const workspace = workspaces.find(w => w.id === newWorkspaceId);
        if (workspace && workspace.statusJson) {
          try {
            const statusConfig = JSON.parse(workspace.statusJson);
            const firstStatus = Object.keys(statusConfig)[0] || 'todo';
            newStatus = firstStatus;
          } catch (error) {
            newStatus = 'todo';
          }
        } else {
          newStatus = 'todo'; 
        }
      }
      
      setFormValues(prev => ({ 
        ...prev, 
        workspaceId: newWorkspaceId || null,
        status: newStatus
      }));
      
        if (previousWorkspaceId && newWorkspaceId) {
          const newWorkspace = workspaces.find(w => w.id === newWorkspaceId);
          setWorkspaceChangeAlert({
            type: 'info',
            message: `Status resetado devido à mudança para a workspace "${newWorkspace?.name}". Você precisará definir um novo status conforme os status disponíveis nesta workspace.`
          });
        } else if (previousWorkspaceId && !newWorkspaceId) {
          setWorkspaceChangeAlert({
            type: 'warning',
            message: 'Status removido devido à remoção da workspace. O card ficará sem status definido.'
          });
        } else if (!previousWorkspaceId && newWorkspaceId) {
          const newWorkspace = workspaces.find(w => w.id === newWorkspaceId);
          setWorkspaceChangeAlert({
            type: 'success',
            message: `Workspace "${newWorkspace?.name}" atribuída. Status inicial definido conforme configuração da workspace.`
          });
        }
      
      setTimeout(() => {
        setWorkspaceChangeAlert(null);
      }, 5000);
    } else {
      setFormValues(prev => ({ ...prev, workspaceId: newWorkspaceId || null }));
    }
  };
  
  // Função para renderizar cada campo
  const renderField = (fieldName) => {
    switch (fieldName) {
      case 'taskType':
        return (
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel id="task-type-label">Tipo da Task</InputLabel>
            <Select
              labelId="task-type-label"
              name="taskType"
              value={formValues.taskType || 'task'}
              onChange={e => setFormValues(prev => ({ ...prev, taskType: e.target.value }))}
              label="Tipo da Task"
            >
              {taskTypeOptions.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography component="span" sx={{ fontSize: '1.2rem' }}>
                      {type.icon}
                    </Typography>
                    {type.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case 'timeWorked':
        return isEditing && (
          <>
            {configTracking?.mode === 'manual' && (
              <ManualTimeTracker cardId={currentEvent?.id} onTimeUpdate={loadTaskTags} />
            )}
            {configTracking?.mode === 'session' && (
              <SessionTimeTracker cardId={currentEvent?.id} onTimeUpdate={loadTaskTags} />
            )}
          </>
        );

      case 'status':
        return (
          <StatusSelect
            value={formValues.status}
            onChange={(e) => setFormValues(prev => ({ ...prev, status: e.target.value }))}
            statusConfig={getStatusConfigByWorkspaceId(workspaceId)}
          />
        );

      case 'priority':
        return (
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
        );

      case 'assignees':
        return (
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
            />
          </FormControl>
        );

      case 'workspace':
        return (
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel id="workspace-label">Workspace</InputLabel>
            <Select
              labelId="workspace-label"
              name="workspace"
              value={formValues.workspaceId || ''}
              onChange={e => handleWorkspaceChange(e.target.value || null)}
              label="Workspace"
            >
              <MenuItem value="">
                <Typography color="text.secondary">Nenhuma workspace</Typography>
              </MenuItem>
              {workspaces.map((workspace) => (
                <MenuItem key={workspace.id} value={workspace.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BusinessIcon fontSize="small" />
                    {workspace.name}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case 'tags':
        return (
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <Autocomplete
              multiple
              id="tags-autocomplete"
              options={allTags || []}
              value={selectedTags || []}
              onChange={handleTagsChange}
              inputValue={tagsInputValue}
              onInputChange={(event, newInputValue, reason) => {
                if (reason !== 'reset') {
                  setTagsInputValue(newInputValue);
                }
              }}
              getOptionLabel={(option) => option.name || ''}
              filterOptions={filterTagOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              loading={loadingTags}
              renderOption={(props, option) => (
                <li {...props} key={option.id || option.name}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                    <Box
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        backgroundColor: option.color,
                        flexShrink: 0,
                        border: '1px solid rgba(0,0,0,0.1)'
                      }}
                    />
                    <Typography variant="body2" sx={{ flex: 1 }}>
                      {option.isNewTag ? `Criar "${option.name}"` : option.name}
                    </Typography>
                    {option.isNewTag && (
                      <Typography variant="caption" color="text.secondary">
                        Nova
                      </Typography>
                    )}
                  </Box>
                </li>
              )}
              renderTags={(selected, getTagProps) =>
                selected.map((option, index) => (
                  <Chip
                    key={option.id || index}
                    label={option.name}
                    size="small"
                    sx={{
                      backgroundColor: option.color,
                      color: '#fff',
                      fontWeight: 'bold',
                      '& .MuiChip-label': {
                        color: '#fff !important'
                      },
                      '& .MuiChip-deleteIcon': {
                        color: '#fff !important',
                        '&:hover': {
                          color: 'rgba(255,255,255,0.8) !important'
                        }
                      }
                    }}
                    {...getTagProps({ index })}
                  />
                ))
              }
              fullWidth
              size="small"
              renderInput={(params) => (
                <TextField 
                  {...params} 
                  label="Tags" 
                  placeholder="Selecione ou crie tags..."
                  onKeyDown={handleKeyDown}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <LocalOfferIcon sx={{ color: 'text.secondary', mr: 1 }} />
                        {params.InputProps.startAdornment}
                      </>
                    ),
                    endAdornment: (
                      <>
                        {loadingTags ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              noOptionsText={tagsInputValue.trim() ? `Pressione Enter para criar "${tagsInputValue.trim()}"` : "Nenhuma tag encontrada"}
            />
          </FormControl>
        );

      case 'attachments':
        return (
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
        );

      case 'dueDate':
        return (
          <>
            <Divider sx={{ my: 2 }} />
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
          </>
        );

      case 'estimatedHours':
        return (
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
        );

      case 'scheduledEvent':
        return (
          <>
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
              sx={{ mt: 1, mb: 2 }}
            />

            {formValues.scheduled && (
              <>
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
              </>
            )}
          </>
        );

      case 'parentChildTask':
        return (
          <>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="primary" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <LinkIcon fontSize="small" sx={{ transform: 'rotate(180deg)' }} />
                Card Pai
                {updatingRelationships && <CircularProgress size={16} />}
              </Typography>
              
              {currentEvent?.relationships?.parentTask ? (
                <Paper sx={{ p: 2, bgcolor: 'background.default', border: '1px solid #e0e0e0' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ flex: 1, cursor: 'pointer' }} onClick={() => onOpenRelatedCard?.(currentEvent.relationships.parentTask)}>
                      <Typography 
                        variant="subtitle2" 
                        fontWeight="bold"
                        sx={{ 
                          '&:hover': { 
                            color: 'primary.main', 
                            textDecoration: 'underline' 
                          } 
                        }}
                      >
                        {currentEvent.relationships.parentTask.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {currentEvent.relationships.parentTask.id} • Status: {currentEvent.relationships.parentTask.status}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      color="error"
                      startIcon={<LinkOffIcon />}
                      onClick={() => handleRemoveRelatedTask(currentEvent.relationships.parentTask.id, 'parent')}
                    >
                      Desvincular
                    </Button>
                  </Box>
                </Paper>
              ) : (
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Nenhum card pai vinculado
                  </Typography>
                  
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Pesquisar card para vincular como pai..."
                    value={searchType === 'parent' ? searchTerm : ''}
                    onChange={(e) => {
                      setSearchType('parent');
                      handleSearch(e.target.value);
                    }}
                    onFocus={() => setSearchType('parent')}
                    InputProps={{
                      startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
                    }}
                    sx={{ mb: 1 }}
                  />
                  
                  {searchType === 'parent' && searchTerm && (
                    <Box sx={{ bgcolor: 'background.default', p: 1, borderRadius: 1, border: '1px solid #e0e0e0' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                        Resultados da pesquisa
                      </Typography>
                      {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 1 }}>
                          <CircularProgress size={20} />
                        </Box>
                      ) : searchResults.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 1 }}>
                          Nenhum resultado encontrado
                        </Typography>
                      ) : (
                        <List dense>
                          {searchResults.map((task) => (
                            <ListItem
                              key={task.id}
                              secondaryAction={
                                <Button
                                  size="small"
                                  startIcon={<LinkIcon />}
                                  onClick={() => handleAddTask(task.id, 'parent')}
                                >
                                  Vincular como Pai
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
                </Box>
              )}
            </Box>

            <RelatedTasksSection
              cardId={currentEvent?.id}
              relationships={currentEvent?.relationships}
              onAddRelated={handleAddRelatedTask}
              onRemoveRelated={handleRemoveRelatedTask}
              onOpenRelatedCard={onOpenRelatedCard}
              updatingRelationships={updatingRelationships}
            />
          </>
        );

      default:
        return null;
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
      <DialogTitle sx={{ borderBottom: '1px solid #e0e0e0', bgcolor: 'background.paper', px: 4, py: 2.5 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
          <Box display="flex" alignItems="center" gap={2}>
            {formValues.taskId && (
              <Chip
                label={formValues.taskId}
                size="small"
                sx={{ fontWeight: 'bold', fontSize: 14, backgroundColor: '#272727', color: '#f2f2f2' }}
              />
            )}
            {formValues.status && (
              <StatusChip statusInfo={statusInfo} />
            )}
            {formValues.taskType && (
              <Chip
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography component="span" sx={{ fontSize: '0.9rem' }}>
                      {taskTypeOptions.find(t => t.value === formValues.taskType)?.icon || '✅'}
                    </Typography>
                    {taskTypeOptions.find(t => t.value === formValues.taskType)?.label || 'Tarefa'}
                  </Box>
                }
                size="small"
                sx={{
                  fontWeight: 'bold',
                  fontSize: 14,
                  backgroundColor: '#e3f2fd',
                  color: '#1976d2',
                  '& .MuiChip-label': {
                    color: '#1976d2 !important'
                  }
                }}
              />
            )}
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
        <Box flex={2} minWidth={0}>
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
                {formValues.title || 'Sem Título (Clique para adicionar)'} 
              </Typography>
            )}
            
            {/* Seção visual das tags */}
            {selectedTags.length > 0 &&  (
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocalOfferIcon fontSize="small" />
                  Tags
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedTags.map((tag, index) => (
                    <Chip
                      key={tag.id || index}
                      label={tag.name}
                      size="medium"
                      sx={{
                        backgroundColor: tag.color,
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '0.875rem',
                        '& .MuiChip-label': {
                          color: '#fff !important'
                        }
                      }}
                    />
                  ))}
                </Box>
              </Box>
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

          {isEditing && (
            <CommentsSection cardId={currentEvent?.id} />
          )}
        </Box>
        <Box flex={1} minWidth={320}>
          <Box sx={{ 
            mt: 3,
            p: 2,
            minHeight: '120px',
            paddingLeft: '16px',
            paddingRight: '16px',
            paddingTop: '12px',
            paddingBottom: '12px',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            cursor: 'pointer',
            backgroundColor: '#ffffff',
            }}>
              <Typography variant="subtitle1" fontWeight={600} sx={{
                mb: 3,
                mt: 2,	
                color: 'text.primary',
                fontSize: '1.2rem'
              }}>
                Dados da tarefa
              </Typography>
            {getOrderedVisibleFields().map(([fieldName, config]) => (
              <React.Fragment key={fieldName}>
                {renderField(fieldName)}
              </React.Fragment>
            ))}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 3, borderTop: '1px solid #e0e0e0', bgcolor: 'background.paper', justifyContent: 'flex-end' }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Tooltip title={!formValues.title ? 'Preencha o título da tarefa' : ''}>
          <div>
            <Button
                onClick={onSave}
                variant="contained"
                color="primary"
                disabled={!formValues.title}
              >
                Salvar
              </Button>
          </div>
      </Tooltip>
      </DialogActions>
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
