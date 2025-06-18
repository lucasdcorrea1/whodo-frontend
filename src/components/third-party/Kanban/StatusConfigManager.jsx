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
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  DragIndicator as DragIcon,
  Palette as PaletteIcon,
  ViewModule as TemplateIcon,
  Refresh as ResetIcon
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import WorkflowTemplates from './WorkflowTemplates';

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

const StatusConfigManager = ({ 
  open, 
  onClose, 
  statusConfig, 
  onSave,
  isEmbedded = false 
}) => {
  const [localConfig, setLocalConfig] = useState(statusConfig);
  const [editingStatus, setEditingStatus] = useState(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [newStatusForm, setNewStatusForm] = useState({
    id: '',
    label: '',
    color: '#2196f3',
    backgroundColor: '#e3f2fd'
  });

  useEffect(() => {
    setLocalConfig(statusConfig);
  }, [statusConfig]);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(Object.entries(localConfig));
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const newConfig = {};
    items.forEach(([key, value], index) => {
      newConfig[key] = { ...value, order: index };
    });

    setLocalConfig(newConfig);
  };

  const handleAddStatus = () => {
    if (!newStatusForm.id || !newStatusForm.label) return;

    const newConfig = {
      ...localConfig,
      [newStatusForm.id]: {
        ...newStatusForm,
        order: Object.keys(localConfig).length
      }
    };

    setLocalConfig(newConfig);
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
      ...localConfig[statusId]
    });
  };

  const handleUpdateStatus = () => {
    if (!editingStatus) return;

    const newConfig = {
      ...localConfig,
      [editingStatus.id]: {
        label: editingStatus.label,
        color: editingStatus.color,
        backgroundColor: editingStatus.backgroundColor,
        order: localConfig[editingStatus.id].order
      }
    };

    setLocalConfig(newConfig);
    setEditingStatus(null);
  };

  const handleDeleteStatus = (statusId) => {
    const newConfig = { ...localConfig };
    delete newConfig[statusId];
    setLocalConfig(newConfig);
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

  const handleTemplateSelect = (templateConfig) => {
    setLocalConfig(templateConfig);
  };

  const handleReset = () => {
    const defaultConfig = {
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
    setLocalConfig(defaultConfig);
  };

  const handleSave = () => {
    onSave(localConfig);
    onClose();
  };

  const sortedStatuses = Object.entries(localConfig).sort(
    ([, a], [, b]) => (a.order || 0) - (b.order || 0)
  );

  return (
    <>
      <Dialog 
        open={open} 
        onClose={onClose} 
        maxWidth="md" 
        fullWidth
        sx={isEmbedded ? { zIndex: 1400 } : {}}
      >
        <DialogTitle>
          {/* <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={1}>
              <PaletteIcon />
              {isEmbedded ? 'Configurar Status da Workspace' : 'Configurar Fluxo de Trabalho'}
            </Box>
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
                onClick={handleReset}
                color="warning"
              >
                Reset
              </Button>
            </Box>
          </Box> */}
        </DialogTitle>
        
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            {isEmbedded ? (
              <Alert severity="info" sx={{ mb: 2 }}>
                Configure os status desta workspace. As alterações serão aplicadas quando você salvar a workspace.
              </Alert>
            ) : (
              <Alert severity="info" sx={{ mb: 2 }}>
                Arraste os status para reordená-los. O fluxo será aplicado da esquerda para a direita no Kanban.
              </Alert>
            )}

            <Typography variant="h6" gutterBottom>
              Status Atuais ({Object.keys(localConfig).length})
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

            <Typography variant="h6" gutterBottom>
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
          </Box>

          {editingStatus && (
            <Dialog 
              open={!!editingStatus} 
              onClose={() => setEditingStatus(null)}
              sx={isEmbedded ? { zIndex: 1500 } : {}}
            >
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
        </DialogContent>
        
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained">
            {isEmbedded ? 'Aplicar Configurações' : 'Salvar Configurações'}
          </Button>
        </DialogActions>
      </Dialog>

      <WorkflowTemplates
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onSelectTemplate={handleTemplateSelect}
        sx={isEmbedded ? { zIndex: 1400 } : {}}
      />
    </>
  );
};

StatusConfigManager.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  statusConfig: PropTypes.object.isRequired,
  onSave: PropTypes.func.isRequired,
  isEmbedded: PropTypes.bool,
};

export default StatusConfigManager; 