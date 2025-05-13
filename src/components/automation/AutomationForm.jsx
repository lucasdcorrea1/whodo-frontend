import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { DragIndicator, Delete } from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import {
  TRIGGER_TYPES,
  CONDITION_TYPES,
  ACTION_TYPES,
  formatBlockType,
  formatTriggerType,
  formatConditionType,
  formatActionType,
} from '../../utils/automationUtils';

const AutomationForm = ({ initialData, onSubmit, onCancel }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [blocks, setBlocks] = useState(initialData?.blocks || []);
  const [error, setError] = useState('');

  const handleAddBlock = (type) => {
    const newBlock = {
      id: Date.now().toString(),
      type,
      config: {
        [type]: type === 'trigger' ? TRIGGER_TYPES.STATUS_CHANGE :
                type === 'condition' ? CONDITION_TYPES.IF_STATUS :
                ACTION_TYPES.MOVE_CARD
      }
    };
    setBlocks([...blocks, newBlock]);
  };

  const handleRemoveBlock = (blockId) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(blocks);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setBlocks(items);
  };

  const handleConfigChange = (blockId, field, value) => {
    setBlocks(blocks.map(block => {
      if (block.id === blockId) {
        return {
          ...block,
          config: {
            ...block.config,
            [field]: value
          }
        };
      }
      return block;
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('O nome da automação é obrigatório');
      return;
    }

    const hasTrigger = blocks.some(block => block.type === 'trigger');
    const hasAction = blocks.some(block => block.type === 'action');

    if (!hasTrigger || !hasAction) {
      setError('A automação deve ter pelo menos um gatilho e uma ação');
      return;
    }

    onSubmit({
      name,
      description,
      blocks
    });
  };

  const renderBlockConfig = (block) => {
    switch (block.type) {
      case 'trigger':
        return (
          <FormControl fullWidth>
            <InputLabel>Tipo de Gatilho</InputLabel>
            <Select
              value={block.config.trigger}
              onChange={(e) => handleConfigChange(block.id, 'trigger', e.target.value)}
            >
              {Object.entries(TRIGGER_TYPES).map(([key, value]) => (
                <MenuItem key={key} value={value}>
                  {formatTriggerType(value)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case 'condition':
        return (
          <FormControl fullWidth>
            <InputLabel>Tipo de Condição</InputLabel>
            <Select
              value={block.config.condition}
              onChange={(e) => handleConfigChange(block.id, 'condition', e.target.value)}
            >
              {Object.entries(CONDITION_TYPES).map(([key, value]) => (
                <MenuItem key={key} value={value}>
                  {formatConditionType(value)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      case 'action':
        return (
          <FormControl fullWidth>
            <InputLabel>Tipo de Ação</InputLabel>
            <Select
              value={block.config.action}
              onChange={(e) => handleConfigChange(block.id, 'action', e.target.value)}
            >
              {Object.entries(ACTION_TYPES).map(([key, value]) => (
                <MenuItem key={key} value={value}>
                  {formatActionType(value)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nome da Automação"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={!!error}
                helperText={error}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Descrição"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Blocos de Automação
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => handleAddBlock('trigger')}
                  sx={{ mr: 1 }}
                >
                  Adicionar Gatilho
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => handleAddBlock('condition')}
                  sx={{ mr: 1 }}
                >
                  Adicionar Condição
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => handleAddBlock('action')}
                >
                  Adicionar Ação
                </Button>
              </Box>

              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="blocks">
                  {(provided) => (
                    <Box
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                    >
                      {blocks.map((block, index) => (
                        <Draggable
                          key={block.id}
                          draggableId={block.id}
                          index={index}
                        >
                          {(provided) => (
                            <Card
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              sx={{ mb: 2 }}
                            >
                              <CardContent>
                                <Grid container spacing={2} alignItems="center">
                                  <Grid item>
                                    <Box {...provided.dragHandleProps}>
                                      <DragIndicator />
                                    </Box>
                                  </Grid>
                                  <Grid item xs>
                                    <Typography variant="subtitle1">
                                      {formatBlockType(block.type)}
                                    </Typography>
                                    {renderBlockConfig(block)}
                                  </Grid>
                                  <Grid item>
                                    <IconButton
                                      onClick={() => handleRemoveBlock(block.id)}
                                      color="error"
                                    >
                                      <Delete />
                                    </IconButton>
                                  </Grid>
                                </Grid>
                              </CardContent>
                            </Card>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </Box>
                  )}
                </Droppable>
              </DragDropContext>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                <Button
                  variant="outlined"
                  onClick={onCancel}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                >
                  Salvar
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </form>
  );
};

export default AutomationForm; 