import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
  Divider,
  Chip,
  Tabs,
  Tab,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Grid,
  Autocomplete,
  Avatar,
  FormControlLabel,
  Switch
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  Palette as PaletteIcon,
  ViewModule as TemplateIcon,
  Settings as SettingsIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  DragIndicator as DragIcon,
  Refresh as ResetIcon,
  People as PeopleIcon,
  Dashboard as KanbanIcon,
  Timer as TimerIcon,
  ViewModule as ViewModuleIcon
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import WorkflowTemplates from './WorkflowTemplates';
import UserService from 'services/UserService';
import { usePermissions } from 'contexts/permissions/PermissionsContext';

const PREDEFINED_COLORS = [
  { name: 'Vermelho', color: '#f44336', bg: '#ffebee' },
  { name: 'Laranja', color: '#ff9800', bg: '#fff3e0' },
  { name: 'Azul', color: '#2196f3', bg: '#e3f2fd' },
  { name: 'Verde', color: '#4caf50', bg: '#e8f5e8' },
  { name: 'Roxo', color: '#9c27b0', bg: '#f3e5f5' },
  { name: 'Cinza', color: '#607d8b', bg: '#eceff1' },
  { name: 'Índigo', color: '#3f51b5', bg: '#e8eaf6' },
  { name: 'Teal', color: '#009688', bg: '#e0f2f1' },
  { name: 'Rosa', color: '#e91e63', bg: '#fce4ec' },
  { name: 'Amarelo', color: '#ffc107', bg: '#fffde7' }
];

const DEFAULT_STATUS_CONFIG = {
  todo: {
    label: 'A Fazer',
    color: '#f44336',
    backgroundColor: '#ffebee',
    order: 0
  },
  in_progress: {
    label: 'Em Progresso',
    color: '#ff9800',
    backgroundColor: '#fff3e0',
    order: 1
  },
  review: {
    label: 'Em Revisão',
    color: '#2196f3',
    backgroundColor: '#e3f2fd',
    order: 2
  },
  done: {
    label: 'Concluído',
    color: '#4caf50',
    backgroundColor: '#e8f5e8',
    order: 3
  }
};

const DEFAULT_WORKSPACE_CONFIG = {
  allowedUsers: [],
  isPublic: true,
  kanbanConfig: {
    timeTracking: {
      enabled: false,
      mode: 'manual'
    },
    visibleFields: {
      taskType: { visible: true, order: 0, label: 'Tipo de Task' },
      timeWorked: { visible: true, order: 1, label: 'Tempo Trabalhado' },
      status: { visible: true, order: 2, label: 'Status' },
      priority: { visible: true, order: 3, label: 'Prioridade' },
      assignees: { visible: true, order: 4, label: 'Responsáveis' },
      workspace: { visible: true, order: 5, label: 'Workspace' },
      tags: { visible: true, order: 6, label: 'Tags' },
      attachments: { visible: true, order: 7, label: 'Anexos' },
      dueDate: { visible: true, order: 8, label: 'Entrega' },
      estimatedHours: { visible: true, order: 9, label: 'Horas Previstas' },
      scheduledEvent: { visible: true, order: 10, label: 'Evento Agendado' },
      parentChildTask: { visible: true, order: 11, label: 'Tarefa Pai/Filho' }
    }
  }
};

const WorkspaceEditDialog = ({ open, onClose, item, onSave }) => {
  const { hasPermission, PERMISSIONS } = usePermissions();
  const [formData, setFormData] = useState({
    name: '',
    statusConfig: DEFAULT_STATUS_CONFIG,
    workspaceConfig: DEFAULT_WORKSPACE_CONFIG
  });
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [activeTab, setActiveTab] = useState(0);
  const [editingStatus, setEditingStatus] = useState(null);
  const [newStatusForm, setNewStatusForm] = useState({
    id: '',
    label: '',
    color: '#2196f3',
    backgroundColor: '#e3f2fd'
  });
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    if (open) {
      loadUsers();
    }
  }, [open]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await UserService.getUsers();
      const users = response.users || response;
      setAvailableUsers(users.filter(user => user.active));
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      setAvailableUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };
  useEffect(() => {
    if (item) {
      const initialData = {
        name: item.name || '',
        statusConfig: item.statusConfig || DEFAULT_STATUS_CONFIG,
        workspaceConfig: {
          ...DEFAULT_WORKSPACE_CONFIG,
          ...item.workspaceConfig,
          kanbanConfig: {
            ...DEFAULT_WORKSPACE_CONFIG.kanbanConfig,
            ...(item.workspaceConfig?.kanbanConfig || {})
          }
        }
      };
      
      setFormData(initialData);
    } else {
      const initialData = {
        name: '',
        statusConfig: DEFAULT_STATUS_CONFIG,
        workspaceConfig: DEFAULT_WORKSPACE_CONFIG
      };
      
      setFormData(initialData);
    }
    setErrors({});
    setActiveTab(0);
    setEditingStatus(null);
    setNewStatusForm({
      id: '',
      label: '',
      color: '#2196f3',
      backgroundColor: '#e3f2fd'
    });
  }, [item, open]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const handleWorkspaceConfigChange = (field, value) => {
    
    setFormData(prev => {
      const newFormData = {
        ...prev,
        workspaceConfig: {
          ...prev.workspaceConfig,
          [field]: value
        }
      };
      
      return newFormData;
    });
  };

  const handleTemplateSelect = (templateConfig) => {
    setFormData(prev => ({
      ...prev,
      statusConfig: templateConfig
    }));
    setTemplatesOpen(false);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(Object.entries(formData.statusConfig));
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const newConfig = {};
    items.forEach(([key, value], index) => {
      newConfig[key] = { ...value, order: index };
    });

    setFormData(prev => ({
      ...prev,
      statusConfig: newConfig
    }));
  };

  const handleAddStatus = () => {
    if (!newStatusForm.id || !newStatusForm.label) return;

    const newConfig = {
      ...formData.statusConfig,
      [newStatusForm.id]: {
        ...newStatusForm,
        order: Object.keys(formData.statusConfig).length
      }
    };

    setFormData(prev => ({
      ...prev,
      statusConfig: newConfig
    }));
    
    setNewStatusForm({
      id: '',
      label: '',
      color: '#2196f3',
      backgroundColor: '#e3f2fd'
    });
  };

  const handleEditStatus = (statusId) => {
    setEditingStatus({
      id: statusId,
      ...formData.statusConfig[statusId]
    });
  };

  const handleUpdateStatus = () => {
    if (!editingStatus) return;

    const newConfig = {
      ...formData.statusConfig,
      [editingStatus.id]: {
        label: editingStatus.label,
        color: editingStatus.color,
        backgroundColor: editingStatus.backgroundColor,
        order: formData.statusConfig[editingStatus.id].order
      }
    };

    setFormData(prev => ({
      ...prev,
      statusConfig: newConfig
    }));
    
    setEditingStatus(null);
  };

  const handleDeleteStatus = (statusId) => {
    const newConfig = { ...formData.statusConfig };
    delete newConfig[statusId];
    
    setFormData(prev => ({
      ...prev,
      statusConfig: newConfig
    }));
  };

  const handleColorSelect = (colorData, isEditing = false) => {
    if (isEditing) {
      setEditingStatus({
        ...editingStatus,
        color: colorData.color,
        backgroundColor: colorData.bg
      });
    } else {
      setNewStatusForm({
        ...newStatusForm,
        color: colorData.color,
        backgroundColor: colorData.bg
      });
    }
  };

  const handleResetStatus = () => {
    setFormData(prev => ({
      ...prev,
      statusConfig: DEFAULT_STATUS_CONFIG
    }));
  };

  const handleKanbanConfigChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      workspaceConfig: {
        ...prev.workspaceConfig,
        kanbanConfig: {
          ...prev.workspaceConfig.kanbanConfig,
          [field]: value
        }
      }
    }));
  };

  const handleTimeTrackingChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      workspaceConfig: {
        ...prev.workspaceConfig,
        kanbanConfig: {
          ...prev.workspaceConfig.kanbanConfig,
          timeTracking: {
            ...prev.workspaceConfig.kanbanConfig.timeTracking,
            [field]: value
          }
        }
      }
    }));
  };

  const validateForm = () => {
    
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Nome da workspace é obrigatório';
    }
    
    if (!formData.statusConfig || Object.keys(formData.statusConfig).length === 0) {
      newErrors.statusConfig = 'Pelo menos um status deve ser configurado';
    }
    
    if (!formData.workspaceConfig.isPublic && 
        (!formData.workspaceConfig.allowedUsers || formData.workspaceConfig.allowedUsers.length === 0)) {
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) {
      return;
    }
    
    const workspaceData = {
      id: item?.id,
      name: formData.name.trim(),
      statusConfig: formData.statusConfig,
      workspaceConfig: formData.workspaceConfig
    };
    
    onSave(workspaceData);
  };

  const handleCancel = () => {
    setFormData({
      name: '',
      statusConfig: DEFAULT_STATUS_CONFIG,
      workspaceConfig: DEFAULT_WORKSPACE_CONFIG
    });
    setErrors({});
    setActiveTab(0);
    setEditingStatus(null);
    setNewStatusForm({
      id: '',
      label: '',
      color: '#2196f3',
      backgroundColor: '#e3f2fd'
    });
    onClose();
  };

  const getOrderedStatuses = () => {
    return Object.entries(formData.statusConfig).sort(
      ([, a], [, b]) => (a.order || 0) - (b.order || 0)
    );
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const sortedStatuses = getOrderedStatuses();

  return (
    <>
      <Dialog open={open} onClose={handleCancel} maxWidth="lg" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <PaletteIcon />
            {item ? 'Editar Workspace' : 'Nova Workspace'}
          </Box>
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              label="Nome da Workspace"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              error={!!errors.name}
              helperText={errors.name}
              sx={{ mb: 3 }}
              placeholder="Ex: Desenvolvimento Frontend, Marketing Digital, etc."
            />

            <Divider sx={{ my: 3 }} />

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
              <Tabs value={activeTab} onChange={handleTabChange}>
                {/* <Tab 
                  label="Templates Rápidos" 
                  icon={<TemplateIcon />}
                  iconPosition="start"
                /> */}
                <Tab 
                  label="Configuração de Status" 
                  icon={<SettingsIcon />}
                  iconPosition="start"
                />
                <Tab 
                  label="Configurações do Kanban" 
                  icon={<KanbanIcon />}
                  iconPosition="start"
                />
                <Tab 
                  label="Permissões de Acesso" 
                  icon={<PeopleIcon />}
                  iconPosition="start"
                />
              </Tabs>
            </Box>

            {/* {activeTab === 0 && (
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Escolher Template
                  </Typography>
                  <Button
                    startIcon={<TemplateIcon />}
                    onClick={() => setTemplatesOpen(true)}
                    variant="outlined"
                  >
                    Ver Todos os Templates
                  </Button>
                </Box>

                <Alert severity="info" sx={{ mb: 2 }}>
                  Use templates predefinidos para começar rapidamente. Você pode personalizar depois nas outras abas.
                </Alert>

                <Typography variant="subtitle2" gutterBottom>
                  Status Configurados ({Object.keys(formData.statusConfig).length}):
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {sortedStatuses.map(([statusId, status]) => (
                    <Chip
                      key={statusId}
                      label={status.label}
                      sx={{
                        backgroundColor: status.backgroundColor,
                        color: status.color,
                        fontWeight: 'bold'
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )} */}

            {activeTab === 0 && (
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Configuração Avançada de Status
                  </Typography>
                  <Box>
                    <Button
                      startIcon={<TemplateIcon />}
                      onClick={() => setTemplatesOpen(true)}
                      sx={{ mr: 1 }}
                    >
                      Templates
                    </Button>
                    <Button
                      startIcon={<ResetIcon />}
                      onClick={handleResetStatus}
                      color="warning"
                    >
                      Reset
                    </Button>
                  </Box>
                </Box>

                <Alert severity="info" sx={{ mb: 2 }}>
                  Arraste os status para reordená-los. Configure cores, adicione novos status ou remova os desnecessários.
                </Alert>

                {errors.statusConfig && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {errors.statusConfig}
                  </Alert>
                )}

                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Status Atuais ({Object.keys(formData.statusConfig).length})
                </Typography>
                
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="status-list">
                    {(provided) => (
                      <List
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        sx={{ border: '1px solid #e0e0e0', borderRadius: 1, mb: 3 }}
                      >
                        {sortedStatuses.map(([statusId, status], index) => (
                          <Draggable key={statusId} draggableId={statusId} index={index}>
                            {(provided, snapshot) => (
                              <ListItem
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                sx={{
                                  backgroundColor: snapshot.isDragging ? '#f5f5f5' : 'white',
                                  border: snapshot.isDragging ? '2px solid #2196f3' : 'none',
                                  borderRadius: snapshot.isDragging ? 1 : 0,
                                  mb: snapshot.isDragging ? 1 : 0
                                }}
                              >
                                <Box {...provided.dragHandleProps} sx={{ mr: 1 }}>
                                  <DragIcon color="action" />
                                </Box>
                                
                                <Chip
                                  label={status.label}
                                  sx={{
                                    backgroundColor: status.backgroundColor,
                                    color: status.color,
                                    fontWeight: 'bold',
                                    mr: 2
                                  }}
                                />
                                
                                <ListItemText
                                  primary={`ID: ${statusId}`}
                                  secondary={`Ordem: ${status.order + 1}`}
                                />
                                
                                <ListItemSecondaryAction>
                                  <IconButton
                                    edge="end"
                                    onClick={() => handleEditStatus(statusId)}
                                    sx={{ mr: 1 }}
                                  >
                                    <EditIcon />
                                  </IconButton>
                                  <IconButton
                                    edge="end"
                                    onClick={() => handleDeleteStatus(statusId)}
                                    color="error"
                                  >
                                    <DeleteIcon />
                                  </IconButton>
                                </ListItemSecondaryAction>
                              </ListItem>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </List>
                    )}
                  </Droppable>
                </DragDropContext>

                <Divider sx={{ my: 3 }} />

                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Adicionar Novo Status
                </Typography>
                
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="ID do Status"
                      value={newStatusForm.id}
                      onChange={(e) => setNewStatusForm({ ...newStatusForm, id: e.target.value })}
                      placeholder="ex: em_analise"
                      helperText="Use apenas letras minúsculas, números e underscore"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Nome do Status"
                      value={newStatusForm.label}
                      onChange={(e) => setNewStatusForm({ ...newStatusForm, label: e.target.value })}
                      placeholder="ex: Em Análise"
                    />
                  </Grid>
                </Grid>

                <Typography variant="subtitle2" gutterBottom>
                  Escolha uma cor:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {PREDEFINED_COLORS.map((colorData, index) => (
                    <Chip
                      key={index}
                      label={colorData.name}
                      onClick={() => handleColorSelect(colorData)}
                      sx={{
                        backgroundColor: colorData.bg,
                        color: colorData.color,
                        border: newStatusForm.color === colorData.color ? '2px solid #000' : 'none',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                </Box>

                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleAddStatus}
                  disabled={!newStatusForm.id || !newStatusForm.label}
                >
                  Adicionar Status
                </Button>

                {editingStatus && (
                  <Dialog open={!!editingStatus} onClose={() => setEditingStatus(null)}>
                    <DialogTitle>Editar Status</DialogTitle>
                    <DialogContent>
                      <TextField
                        fullWidth
                        label="Nome do Status"
                        value={editingStatus.label}
                        onChange={(e) => setEditingStatus({ ...editingStatus, label: e.target.value })}
                        sx={{ mb: 2, mt: 1 }}
                      />
                      
                      <Typography variant="subtitle2" gutterBottom>
                        Escolha uma cor:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {PREDEFINED_COLORS.map((colorData, index) => (
                          <Chip
                            key={index}
                            label={colorData.name}
                            onClick={() => handleColorSelect(colorData, true)}
                            sx={{
                              backgroundColor: colorData.bg,
                              color: colorData.color,
                              border: editingStatus.color === colorData.color ? '2px solid #000' : 'none',
                              cursor: 'pointer'
                            }}
                          />
                        ))}
                      </Box>
                    </DialogContent>
                    <DialogActions>
                      <Button onClick={() => setEditingStatus(null)}>Cancelar</Button>
                      <Button onClick={handleUpdateStatus} variant="contained">Salvar</Button>
                    </DialogActions>
                  </Dialog>
                )}
              </Box>
            )}

            {activeTab === 1 && (
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Configurações Avançadas do Kanban
                  </Typography>
                </Box>

                <Alert severity="info" sx={{ mb: 3 }}>
                  Configure o comportamento e funcionalidades específicas do seu quadro Kanban.
                </Alert>

                {/* Seção de Tracking de Horários */}
                <Box sx={{ mb: 4 }}>
                  <Box display="flex" alignItems="center" mb={2}>
                    <TimerIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight="bold">
                      Tracking de Horários
                    </Typography>
                  </Box>

                  {!hasPermission(PERMISSIONS.EDIT_TRACKING) && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      Você não tem permissão para configurar o tracking de horários. Entre em contato com o administrador.
                    </Alert>
                  )}

                  <Box sx={{ mb: 3 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.workspaceConfig.kanbanConfig.timeTracking.enabled}
                          onChange={(e) => handleTimeTrackingChange('enabled', e.target.checked)}
                          color="primary"
                          disabled={!hasPermission(PERMISSIONS.EDIT_TRACKING)}
                        />
                      }
                      label={
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">
                            Habilitar Tracking de Horários
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formData.workspaceConfig.kanbanConfig.timeTracking.enabled 
                              ? 'Os usuários poderão registrar tempo gasto nas tarefas'
                              : 'Tracking de horários está desabilitado para esta workspace'
                            }
                          </Typography>
                        </Box>
                      }
                    />
                  </Box>

                  {formData.workspaceConfig.kanbanConfig.timeTracking.enabled && hasPermission(PERMISSIONS.EDIT_TRACKING) && (
                    <Box sx={{ pl: 4, pt: 2, pb: 2, bgcolor: 'grey.50', borderRadius: 1, border: '1px solid', borderColor: 'grey.200' }}>
                      <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                        Modo de Funcionamento
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Escolha como os usuários irão registrar o tempo gasto nas tarefas.
                      </Typography>

                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={formData.workspaceConfig.kanbanConfig.timeTracking.mode === 'manual'}
                              onChange={(e) => handleTimeTrackingChange('mode', e.target.checked ? 'manual' : 'session')}
                              color="primary"
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="subtitle2" fontWeight="bold">
                                Entradas Manuais
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                O usuário digita manualmente o tempo gasto (ex: 2h 30min)
                              </Typography>
                            </Box>
                          }
                        />

                        <FormControlLabel
                          control={
                            <Switch
                              checked={formData.workspaceConfig.kanbanConfig.timeTracking.mode === 'session'}
                              onChange={(e) => handleTimeTrackingChange('mode', e.target.checked ? 'session' : 'manual')}
                              color="primary"
                            />
                          }
                          label={
                            <Box>
                              <Typography variant="subtitle2" fontWeight="bold">
                                Por Sessão de Ponto
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Sistema de cronômetro - iniciar/pausar/parar sessões de trabalho
                              </Typography>
                            </Box>
                          }
                        />
                      </Box>

                      <Alert 
                        severity={formData.workspaceConfig.kanbanConfig.timeTracking.mode === 'manual' ? 'info' : 'success'} 
                        sx={{ mt: 2 }}
                      >
                        <Typography variant="body2">
                          <strong>Modo selecionado:</strong> {' '}
                          {formData.workspaceConfig.kanbanConfig.timeTracking.mode === 'manual' 
                            ? 'Entradas Manuais - Os usuários poderão inserir o tempo gasto diretamente' 
                            : 'Por Sessão de Ponto - Os usuários usarão um cronômetro para registrar o tempo'
                          }
                        </Typography>
                      </Alert>
                    </Box>
                  )}

                  {formData.workspaceConfig.kanbanConfig.timeTracking.enabled && !hasPermission(PERMISSIONS.EDIT_TRACKING) && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      Tracking de horários está habilitado, mas você não pode alterar as configurações. Configuração atual: {' '}
                      <strong>{formData.workspaceConfig.kanbanConfig.timeTracking.mode === 'manual' ? 'Entradas Manuais' : 'Por Sessão de Ponto'}</strong>
                    </Alert>
                  )}
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Seção de Campos Visíveis */}
                <Box sx={{ mb: 4 }}>
                  <Box display="flex" alignItems="center" mb={2}>
                    <ViewModuleIcon sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight="bold">
                      Campos Visíveis do Kanban
                    </Typography>
                  </Box>

                  <Alert severity="info" sx={{ mb: 3 }}>
                    Arraste para reordenar os campos e use os switches para mostrar/esconder campos no Kanban.
                  </Alert>

                  <DragDropContext onDragEnd={(result) => {
                    if (!result.destination) return;
                    
                    const fields = { ...formData.workspaceConfig.kanbanConfig.visibleFields };
                    const items = Object.entries(fields);
                    
                    // Reordena os itens
                    items.sort((a, b) => a[1].order - b[1].order);
                    const [movedItem] = items.splice(result.source.index, 1);
                    items.splice(result.destination.index, 0, movedItem);
                    
                    // Atualiza as ordens
                    const updatedFields = {};
                    items.forEach(([key, value], index) => {
                      updatedFields[key] = { ...value, order: index };
                    });

                    handleKanbanConfigChange('visibleFields', updatedFields);
                  }}>
                    <Droppable droppableId="kanban-fields">
                      {(provided) => (
                        <List
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          sx={{ 
                            border: '1px solid #e0e0e0', 
                            borderRadius: 1,
                            bgcolor: 'background.paper'
                          }}
                        >
                          {Object.entries(formData.workspaceConfig.kanbanConfig.visibleFields)
                            .sort(([,a], [,b]) => a.order - b.order)
                            .map(([fieldId, field], index) => (
                              <Draggable key={fieldId} draggableId={fieldId} index={index}>
                                {(provided, snapshot) => (
                                  <ListItem
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    sx={{
                                      backgroundColor: snapshot.isDragging ? '#f5f5f5' : 'white',
                                      borderBottom: '1px solid #e0e0e0',
                                      '&:last-child': {
                                        borderBottom: 'none'
                                      }
                                    }}
                                  >
                                    <Box {...provided.dragHandleProps} sx={{ mr: 2, cursor: 'grab' }}>
                                      <DragIcon color="action" />
                                    </Box>
                                    
                                    <ListItemText 
                                      primary={field.label}
                                      secondary={`Ordem: ${field.order + 1}`}
                                    />
                                    
                                    <Switch
                                      edge="end"
                                      checked={field.visible}
                                      onChange={(e) => {
                                        const updatedFields = {
                                          ...formData.workspaceConfig.kanbanConfig.visibleFields,
                                          [fieldId]: {
                                            ...field,
                                            visible: e.target.checked
                                          }
                                        };
                                        handleKanbanConfigChange('visibleFields', updatedFields);
                                      }}
                                    />
                                  </ListItem>
                                )}
                              </Draggable>
                            ))}
                          {provided.placeholder}
                        </List>
                      )}
                    </Droppable>
                  </DragDropContext>
                </Box>

                <Divider sx={{ my: 3 }} />

                {/* Resumo das Configurações do Kanban */}
                <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    📊 Resumo das Configurações do Kanban:
                  </Typography>
                  <Typography variant="body2">
                    • <strong>Tracking de Horários:</strong> {formData.workspaceConfig.kanbanConfig.timeTracking.enabled ? 'Habilitado' : 'Desabilitado'}
                  </Typography>
                  {formData.workspaceConfig.kanbanConfig.timeTracking.enabled && (
                    <Typography variant="body2">
                      • <strong>Modo de Tracking:</strong> {formData.workspaceConfig.kanbanConfig.timeTracking.mode === 'manual' ? 'Entradas Manuais' : 'Por Sessão de Ponto'}
                    </Typography>
                  )}
                  <Typography variant="body2">
                    • <strong>Campos Visíveis:</strong> {Object.values(formData.workspaceConfig.kanbanConfig.visibleFields).filter(f => f.visible).length} de {Object.keys(formData.workspaceConfig.kanbanConfig.visibleFields).length} campos
                  </Typography>
                  <Box sx={{ pl: 2, mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Campos ativos: {Object.entries(formData.workspaceConfig.kanbanConfig.visibleFields)
                        .filter(([, field]) => field.visible)
                        .sort((a, b) => a[1].order - b[1].order)
                        .map(([, field]) => field.label)
                        .join(', ')}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic', color: 'text.secondary' }}>
                    • <strong>Suas permissões:</strong> {hasPermission(PERMISSIONS.EDIT_TRACKING) ? 'Pode configurar tracking' : 'Apenas visualização'}
                  </Typography>
                </Box>
              </Box>
            )}

            {activeTab === 2 && (
              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6">
                    Controle de Acesso à Workspace
                  </Typography>
                </Box>

                <Alert severity="info" sx={{ mb: 3 }}>
                  Configure quem pode visualizar e trabalhar nesta workspace. Por padrão, todas as workspaces são públicas.
                </Alert>

                <Box sx={{ mb: 3 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.workspaceConfig.isPublic}
                        onChange={(e) => handleWorkspaceConfigChange('isPublic', e.target.checked)}
                        color="primary"
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="subtitle1" fontWeight="bold">
                          Workspace Pública
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formData.workspaceConfig.isPublic 
                            ? 'Todos os usuários podem visualizar esta workspace'
                            : 'Apenas usuários específicos podem visualizar esta workspace'
                          }
                        </Typography>
                      </Box>
                    }
                  />
                </Box>

                {!formData.workspaceConfig.isPublic && (
                  <Box>
                    <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                      Usuários Permitidos
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Selecione os usuários que podem visualizar e trabalhar nesta workspace.
                    </Typography>

                    <Autocomplete
                      multiple
                      id="allowed-users"
                      options={availableUsers}
                      value={availableUsers.filter(user => 
                        formData.workspaceConfig.allowedUsers.includes(user.id)
                      )}
                      onChange={(event, newValue) => {
                        handleWorkspaceConfigChange('allowedUsers', newValue.map(user => user.id));
                      }}
                      getOptionLabel={(option) => option.username || option.profile?.full_name || 'Usuário sem nome'}
                      renderOption={(props, option) => (
                        <li {...props} key={option.id}>
                          <Avatar 
                            src={option.profile?.image_profile} 
                            sx={{ width: 32, height: 32, mr: 2 }}
                          >
                            {!option.profile?.image_profile && (option.username?.[0] || 'U')}
                          </Avatar>
                          <Box>
                            <Typography variant="body1">
                              {option.username}
                            </Typography>
                            {option.profile?.full_name && (
                              <Typography variant="body2" color="text.secondary">
                                {option.profile.full_name}
                              </Typography>
                            )}
                          </Box>
                        </li>
                      )}
                      renderTags={(selected, getTagProps) =>
                        selected.map((option, index) => (
                          <Chip
                            key={option.id}
                            avatar={
                              <Avatar src={option.profile?.image_profile}>
                                {!option.profile?.image_profile && (option.username?.[0] || 'U')}
                              </Avatar>
                            }
                            label={option.username}
                            {...getTagProps({ index })}
                            sx={{ fontSize: 13 }}
                          />
                        ))
                      }
                      loading={loadingUsers}
                      disabled={loadingUsers}
                      fullWidth
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Selecionar usuários"
                          placeholder="Digite para buscar usuários..."
                          helperText={`${formData.workspaceConfig.allowedUsers.length} usuário(s) selecionado(s)`}
                        />
                      )}
                    />

                    {formData.workspaceConfig.allowedUsers.length === 0 && (
                      <Alert severity="warning" sx={{ mt: 2 }}>
                        Nenhum usuário selecionado. A workspace ficará inacessível para todos os usuários.
                      </Alert>
                    )}
                  </Box>
                )}

                <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    📋 Resumo das Configurações:
                  </Typography>
                  <Typography variant="body2">
                    • <strong>Visibilidade:</strong> {formData.workspaceConfig.isPublic ? 'Pública (todos podem ver)' : 'Privada (apenas usuários selecionados)'}
                  </Typography>
                  {!formData.workspaceConfig.isPublic && (
                    <Typography variant="body2">
                      • <strong>Usuários com acesso:</strong> {formData.workspaceConfig.allowedUsers.length} usuário(s)
                    </Typography>
                  )}
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button 
            onClick={handleCancel}
            startIcon={<CancelIcon />}
          >
            Cancelar
          </Button>
          <Button 
            onClick={handleSave}
            variant="contained"
            startIcon={<SaveIcon />}
          >
            {item ? 'Salvar Alterações' : 'Criar Workspace'}
          </Button>
        </DialogActions>
      </Dialog>

      <WorkflowTemplates
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onSelectTemplate={handleTemplateSelect}
      />
    </>
  );
};

WorkspaceEditDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  item: PropTypes.object,
  onSave: PropTypes.func.isRequired,
};

export default WorkspaceEditDialog; 