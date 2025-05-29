import React, { useEffect, useState, useMemo } from 'react';
import RichTextEditor from '../../RichTextEditor';

import {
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
import BusinessIcon from '@mui/icons-material/Business';

import {
  priorityOptions,
  toDatetimeLocalString,
} from '../utils/calendarUtils';

import { useCards } from 'contexts/card/cards';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useOptimizedStatusInfo, useWorkspaces, useWorkspaceStatus } from 'contexts/workspace/WorkspaceStatusContext';
import UserService from 'services/UserService';
import CompanyService from 'services/CompanyService';
import KanbanService from 'services/KanbanService';
import CommentService from 'services/CommentService';
import CDNService from 'services/CDNService';
import WorkspaceService from 'services/WorkspaceService';

const taskTypeOptions = [
  { value: 'epic', label: 'Épico', icon: '🎯' },
  { value: 'story', label: 'História', icon: '📖' },
  { value: 'task', label: 'Tarefa', icon: '✅' },
  { value: 'bug', label: 'Bug', icon: '🐛' },
  { value: 'subtask', label: 'Sub-tarefa', icon: '📋' }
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

const TaskEditContent = ({
  currentEvent,
  formValues,
  setFormValues,
  onSave,
  onOpenRelatedCard,
  onUpdateCurrentEvent,
  onArchive,
  isModalView = true
}) => {
  const isEditing = formValues.isEditing || false;
  const { currentWorkspace, fetchWorkspaces, workspaces } = useWorkspaces();
  const workspaceId = isEditing ? (formValues.workspaceId || null) : currentWorkspace?.id;
  const statusInfo = useOptimizedStatusInfo(formValues.status, workspaceId);
  
  const isScheduled = formValues.scheduled || false;
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [imageUrl, setImageUrl] = useState(formValues.image || '');
  const [uploadingImage, setUploadingImage] = useState(false);
  const { state, isAdmin, isSuperAdmin, isUser } = useAuth();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [searchType, setSearchType] = useState('child');
  const [updatingRelationships, setUpdatingRelationships] = useState(false);
  const [users, setUsers] = useState(null);
  const [companies, setCompanies] = useState(null);
  const [workspaceChangeAlert, setWorkspaceChangeAlert] = useState(null);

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
    fetchWorkspaces();
    setImageUrl(currentEvent?.imageUrl || '');
  }, [currentEvent]);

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

  useEffect(() => {
    setAssignedUsers(currentEvent?.assignedUsers?.map(u => u.user_id) || []);

    if (currentEvent?.taskWorkspace && currentEvent.taskWorkspace.length > 0) {
      const currentWorkspaceId = currentEvent.taskWorkspace[0].workspaceId;
      setFormValues(prev => ({ ...prev, workspaceId: currentWorkspaceId }));
    } 

    if (currentEvent?.taskType) {
      setFormValues(prev => ({ ...prev, taskType: currentEvent.taskType }));
    }

    CompanyService.listCompanies().then((response) => {
      setCompanies(response);
    });

    UserService.getUsers().then((response) => {
      setUsers(response);
    });

  }, [currentEvent]);

  const [trackingTab, setTrackingTab] = useState(0);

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

  return (
    <>
      <Box display="flex" alignItems="center" justifyContent="space-between" gap={2} mb={isModalView ? 0 : 3}>
        <Box display="flex" alignItems="center" gap={2}>
          <StatusChip statusInfo={statusInfo} />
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
        {onArchive && (
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton onClick={onArchive} color="warning">
              <ArchiveIcon />
            </IconButton>
          </Box>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: isModalView ? 'row' : 'column', gap: 4 }}>
        <Box flex={isModalView ? 2 : 1} minWidth={0}>
          <Box mt={isModalView ? 3 : 0}>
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
          
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
              Comentários
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Seção de comentários em desenvolvimento...
            </Typography>
          </Paper>
        </Box>
        
        <Box flex={isModalView ? 1 : 1} minWidth={320}>
          <Paper sx={{ p: 2, mb: 2 }}>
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
            
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel id="status-label">Status</InputLabel>
              <Select
                labelId="status-label"
                name="status"
                value={formValues.status}
                onChange={(e) => setFormValues(prev => ({ ...prev, status: e.target.value }))}
                label="Status"
              >
                <MenuItem value="todo">A Fazer</MenuItem>
                <MenuItem value="in-progress">Em Progresso</MenuItem>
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
                
              />
            </FormControl>
            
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
            
            {workspaceChangeAlert && (
              <Alert 
                severity={workspaceChangeAlert.type} 
                sx={{ mb: 2 }}
                onClose={() => setWorkspaceChangeAlert(null)}
              >
                {workspaceChangeAlert.message}
              </Alert>
            )}
            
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

            <Divider sx={{ my: 2 }} />
            
            {/* Card Pai */}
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

            {/* RelatedTasksSection Placeholder */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                Tarefas Relacionadas
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Seção de tarefas relacionadas em desenvolvimento...
              </Typography>
            </Box>

          </Paper>
          
          {currentEvent?.id && (
            <Paper sx={{ p: 2, mb: 2, bgcolor: 'background.default', border: '1px solid #e0e0e0' }}>
              <Tabs value={trackingTab} onChange={(_, v) => setTrackingTab(v)} aria-label="tracking tabs" sx={{ mb: 2 }}>
                <Tab label="Rastreio" />
                <Tab label="Histórico" />
              </Tabs>

              {trackingTab === 0 && (
                <Typography variant="body2" color="text.secondary">
                  Seção de rastreio em desenvolvimento...
                </Typography>
              )}  

              {trackingTab === 1 && (
                <Typography variant="body2" color="text.secondary">
                  Seção de histórico em desenvolvimento...
                </Typography>
              )}
            </Paper>
          )}
        </Box>
      </Box>
    </>
  );
};

export default TaskEditContent; 