import React, { useMemo, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import CustomAppointmentAlternativeKanban from '../Calendar/_components/CustomAppointmentAlternativeKanban';
import { Button, Typography, Box, IconButton, Tooltip, Alert, CircularProgress, Collapse } from '@mui/material';
import { Settings as SettingsIcon, Business as WorkspaceIcon, ExpandMore as ExpandMoreIcon, ExpandLess as ExpandLessIcon } from '@mui/icons-material';
import { useCards } from 'contexts/card/cards';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useWorkspaceStatus, useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import WorkspaceSelector from './WorkspaceSelector';
import StatusConfigManager from './StatusConfigManager';
import { sortTasks } from 'hooks/useSortedTasks';
import SortControl from 'components/common/SortControl';
import WorkspaceEditDialog from './WorkspaceEditDialog';
import { toast } from 'react-toastify';

const toDatetimeLocalString = (date) => {
  const pad = (n) => (n < 10 ? '0' + n : n);
  return (
    date.getFullYear() +
    '-' +
    pad(date.getMonth() + 1) +
    '-' +
    pad(date.getDate()) +
    'T' +
    pad(date.getHours()) +
    ':' +
    pad(date.getMinutes())
  );
};

const groupByStatus = (events, statusConfig, currentWorkspace, unknownCards = []) => {
  const columns = {};
  
  columns['unknown'] = Array.isArray(unknownCards) ? unknownCards : [];
  
  Object.keys(statusConfig).forEach(status => {
    if (status !== 'unknown') {
      columns[status] = [];
    }
  });

  if (!events || !Array.isArray(events)) {
    return columns;
  }
  
  events.forEach((event) => {
    const status = event.status || 'todo';
    if (event.taskWorkspace && event.taskWorkspace.length > 0) {
      const isInCurrentWorkspace = currentWorkspace && 
        event.taskWorkspace.some(tw => tw.workspaceId === currentWorkspace.id);
      
      if (isInCurrentWorkspace) {
        if (columns[status]) {
          columns[status].push(event);
        } else {
          if (!columns[status]) {
            columns[status] = [];
          }
          columns[status].push(event);
        }
      }
    }
  });

  Object.keys(columns).forEach(status => {
    if (!Array.isArray(columns[status])) {
      columns[status] = [];
    }
  });

  return columns;
};

const KanbanStatusView = ({
  events,
  openEditModal,
  openCreateModal,
  handleTrackingUpdate,
}) => {
  const { updateCard, fetchCards, fetchUnknownCards, state } = useCards();
  const { isAdmin, isSuperAdmin, state: authState } = useAuth();
  const { getStatusConfigByWorkspaceId, allWorkspaces, loading: contextLoading } = useWorkspaceStatus();
  const { 
    currentWorkspace, 
    selectWorkspace, 
    loading: workspacesLoading,
    fetchWorkspaces,
    updateWorkspace,
    createWorkspace
  } = useWorkspaces();
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [unknownColumnExpanded, setUnknownColumnExpanded] = useState(false);
  const [unknownCards, setUnknownCards] = useState([]);
  const [loadingUnknownCards, setLoadingUnknownCards] = useState(false);

  const [sortBy, setSortBy] = useState('kanbanStatus');
  const [sortOrder, setSortOrder] = useState('asc');

  const canManageWorkspaces = isAdmin || isSuperAdmin;
  const canViewWorkspaces = authState.isLoggedIn;

  const workspaceStatusConfig = currentWorkspace 
    ? getStatusConfigByWorkspaceId(currentWorkspace.id)
    : null;

  const statusConfig = {
    unknown: {
      label: 'Sem Workspace',
      color: '#607d8b',
      backgroundColor: '#eceff1',
      order: 0
    },
    ...workspaceStatusConfig
  };

  const columns = useMemo(() => {
    const grouped = groupByStatus(events, statusConfig, currentWorkspace, unknownCards);
    return grouped;
  }, [events, statusConfig, currentWorkspace, unknownCards]);
  
  const sortedColumns = useMemo(() => {
    const sorted = {};
    const customSortConfig = { sortBy, order: sortOrder };
    Object.keys(columns).forEach(status => {
      const statusTasks = columns[status] || [];
      if (!statusTasks || statusTasks.length === 0) {
        sorted[status] = [];
      } else {
        sorted[status] = sortTasks(statusTasks, 'kanbanStatus', customSortConfig);
      }
    });
    return sorted;
  }, [columns, sortBy, sortOrder]);
  
  const getOrderedStatuses = () => {
    return Object.entries(statusConfig).sort(
      ([, a], [, b]) => (a.order || 0) - (b.order || 0)
    );
  };

  const columnOrder = getOrderedStatuses().map(([statusId]) => statusId);

  const onStatusUpdate = async (cardId, newStatus) => {
    let card = events.find((c) => String(c.id) === String(cardId));
    if (!card) {
      card = unknownCards.find((c) => String(c.id) === String(cardId));
    }
    
    if (!card) {
      return;
    }

    let updatedCard = {
      ...card,
      status: newStatus,
    };

    const isMovingToUnknown = newStatus === 'unknown';
    const isMovingFromUnknown = card.status === 'unknown' || (!card.taskWorkspace || card.taskWorkspace.length === 0);
    if (isMovingToUnknown) {
      updatedCard.status = '';
      updatedCard.workspaceId = null;
      updatedCard.taskWorkspace = null;
    } else if (isMovingFromUnknown) {
      if (currentWorkspace) {
        updatedCard.workspaceId = currentWorkspace.id;
      } 
    } else {
      updatedCard.workspaceId = currentWorkspace?.id || null;
    }

    try {
      await updateCard(updatedCard);
      if (isMovingToUnknown || isMovingFromUnknown) {
        if (unknownColumnExpanded) {
          fetchCards(null, currentWorkspace.id);
          handleFetchUnknownCards();
        }
      } else {
        handleFetchUnknownCards();
        fetchCards(null, currentWorkspace.id);
      }
    } catch (error) {
      console.error('❌ Erro ao atualizar status do card:', error);
    }
  };

  const handleDragEnd = (result) => {
    if (result.destination && result.destination.droppableId !== result.source.droppableId) {
      const newStatus = result.destination.droppableId;
      onStatusUpdate(result.draggableId, newStatus);
    }
  };

  const handleNewCard = (status) => {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const initialCardValues = {
      isEditing: false,
      startDate: toDatetimeLocalString(now),
      endDate: toDatetimeLocalString(oneHourLater),
      estimatedDelivery: toDatetimeLocalString(oneHourLater),
      title: '',
      customData: '',
      comments: '',
      status: status === 'unknown' ? 'backlog' : status, 
      priority: 2,
      developmentHours: 1,
      companyId: null,
      workspaceId: (status === 'unknown' || status === 'backlog') ? null : (currentWorkspace?.id || null),
      isRecurring: false,
      recurrenceType: '',
      syncRecurrence: false,
      recurrenceId: '',
      trackingStartedAt: null,
      totalTrackedTime: 0,
      toggleCount: 0,
      scheduled: false
    };

    openCreateModal(initialCardValues);
  };

  const handleConfigSave = (newConfig) => {
    if (!canManageWorkspaces) {
      console.warn('Usuário sem permissão tentou salvar configuração');
      return;
    }
  };

  const handleFetchUnknownCards = async () => {
    if (loadingUnknownCards) return;
    setLoadingUnknownCards(true);
    try {
      await fetchUnknownCards(null, null);
    } catch (error) {
      console.error('❌ Erro ao buscar cards sem workspace:', error);
      setLoadingUnknownCards(false);
    }
  };

  const handleToggleUnknownColumn = () => {
    if (!unknownColumnExpanded) {
      handleFetchUnknownCards();
    } else {
      setUnknownCards([]);
    }
    setUnknownColumnExpanded(!unknownColumnExpanded);
  };

  const handleEditWorkspace = async (workspaceData) => {
    if (!canManageWorkspaces) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }

    try {
      if (workspaceData.id) {
        await updateWorkspace(workspaceData.id, workspaceData);
        toast.success('Workspace atualizada com sucesso!');
        setConfigModalOpen(false);
      } else {
        await createWorkspace(workspaceData);
        toast.success('Workspace criada com sucesso!');
        setConfigModalOpen(false);
      }
      
      fetchWorkspaces();
      updateWorkspace(workspaceData.id, workspaceData);
    } catch (error) {
      console.error('❌ Erro ao salvar workspace:', error);
      toast.error('Erro ao salvar workspace');
    }
  };

  useEffect(() => {
    if (allWorkspaces.length === 0 && !contextLoading) {
      fetchWorkspaces();
    }
  }, [allWorkspaces.length, contextLoading, fetchWorkspaces]);

  useEffect(() => {
    if (currentWorkspace) {
      fetchCards(null, currentWorkspace?.id);
    }
    if (unknownColumnExpanded) {
      handleFetchUnknownCards();
    }
  }, [currentWorkspace, unknownColumnExpanded]);

  useEffect(() => {
    if (unknownColumnExpanded && state.unknownCards && state.unknownCards.length > 0) {
      const cardsWithoutWorkspace = state.unknownCards.filter(card => {
        const hasNoWorkspace = !card.taskWorkspace || card.taskWorkspace.length === 0;
        return hasNoWorkspace;
      });
      
      setUnknownCards(cardsWithoutWorkspace);
      setLoadingUnknownCards(false);
    }

    if (state.unknownCards.length === 0) {
      setLoadingUnknownCards(false);
      setUnknownCards([])
    }
  }, [state.unknownCards, unknownColumnExpanded, currentWorkspace]);

  useEffect(() => {
    if (!currentWorkspace && allWorkspaces.length > 0) {
      selectWorkspace(allWorkspaces[0]);
    }
  }, [currentWorkspace, allWorkspaces, selectWorkspace]);

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Fluxo de Trabalho
          </Typography>
          
          {currentWorkspace && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <WorkspaceIcon color="primary" />
              <Typography variant="body2" color="primary" fontWeight="bold">
                {currentWorkspace.name}
              </Typography>
            </Box>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          {canViewWorkspaces && (
            <Box sx={{ minWidth: 250 }}>
              <WorkspaceSelector
                workspaces={allWorkspaces}
                currentWorkspace={currentWorkspace}
                onWorkspaceChange={selectWorkspace}
                loading={workspacesLoading || contextLoading}
                size="small"
                showCurrentInfo={false}
                disabled={!canViewWorkspaces}
              />
            </Box>
          )}

          <SortControl
            viewType="kanbanStatus"
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortChange={setSortBy}
            onOrderChange={setSortOrder}
            size="small"
            showLabel={false}
          />

          {canManageWorkspaces && (
            <Tooltip title="Configurar Fluxo de Trabalho">
              <IconButton 
                onClick={() => setConfigModalOpen(true)}
                sx={{ 
                  backgroundColor: '#f5f5f5',
                  '&:hover': { backgroundColor: '#e0e0e0' }
                }}
              >
                <SettingsIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {!canViewWorkspaces && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Você está usando a configuração padrão de status. 
          Entre em contato com um administrador para acessar workspaces personalizadas.
        </Alert>
      )}

      {canViewWorkspaces && allWorkspaces.length === 0 && !contextLoading && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Nenhuma workspace encontrada. Crie uma workspace para personalizar seu fluxo de trabalho.
        </Alert>
      )}

      {canViewWorkspaces && allWorkspaces.length > 0 && !currentWorkspace && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Nenhuma workspace selecionada. Selecione uma workspace para visualizar o fluxo de trabalho personalizado.
        </Alert>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', height: '100%' }}>
          {columnOrder.map((status) => {
            const statusConfigData = statusConfig[status];
            const statusCards = sortedColumns[status] || [];
            
            if (!statusConfigData) return null; 
            
            if (status === 'unknown') {
              return (
                <div
                  key={status}
                  style={{
                    background: statusConfigData.backgroundColor,
                    padding: 16,
                    borderRadius: 8,
                    minWidth: unknownColumnExpanded ? 280 : 80,
                    maxWidth: unknownColumnExpanded ? 280 : 80,
                    border: `2px solid ${statusConfigData.color}20`,
                    height: 'fit-content',
                    minHeight: '500px',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <Box sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: unknownColumnExpanded ? 'space-between' : 'center',
                        cursor: 'pointer',
                        mb: 1
                      }}
                      onClick={handleToggleUnknownColumn}
                    >
                      {unknownColumnExpanded ? (
                        <>
                          <Typography 
                            variant="h6" 
                            sx={{ 
                              color: statusConfigData.color,
                              fontWeight: 'bold'
                            }}
                          >
                            {statusConfigData.label}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box 
                              sx={{ 
                                backgroundColor: statusConfigData.color,
                                color: 'white',
                                borderRadius: '50%',
                                width: 24,
                                height: 24,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.75rem',
                                fontWeight: 'bold'
                              }}
                            >
                              {loadingUnknownCards ? '...' : statusCards.length}
                            </Box>
                            <ExpandLessIcon sx={{ color: statusConfigData.color }} />
                          </Box>
                        </>
                      ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: statusConfigData.color,
                              fontWeight: 'bold',
                              writingMode: 'vertical-rl',
                              textOrientation: 'mixed'
                            }}
                          >
                            Sem Workspace
                          </Typography>
                          <ExpandMoreIcon sx={{ color: statusConfigData.color }} />
                        </Box>
                      )}
                    </Box>
                    
                    {unknownColumnExpanded && (
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleNewCard(status)}
                        sx={{
                          borderColor: statusConfigData.color,
                          color: statusConfigData.color,
                          backgroundColor: 'white',
                          fontWeight: 'bold',
                          textTransform: 'none',
                          borderRadius: 2,
                          '&:hover': {
                            backgroundColor: statusConfigData.color,
                            color: 'white',
                            borderColor: statusConfigData.color
                          }
                        }}
                      >
                        + Nova Tarefa
                      </Button>
                    )}
                  </Box>

                  <Collapse in={unknownColumnExpanded}>
                    {loadingUnknownCards ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                        <CircularProgress size={24} />
                      </Box>
                    ) : (
                      <Droppable droppableId={status}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            style={{
                              minHeight: '200px',
                              opacity: snapshot.isDraggingOver ? 0.8 : 1,
                              transition: 'all 0.2s ease'
                            }}
                          >
                            {statusCards.map((event, index) => (
                              <Draggable draggableId={String(event.id)} index={index} key={event.id}>
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    style={{
                                      marginBottom: 12,
                                      ...provided.draggableProps.style
                                    }}
                                  >
                                    <CustomAppointmentAlternativeKanban
                                      data={event}
                                      showStatus={false}
                                      showTracking={false}
                                      showPriority={true}
                                      showCompany={false}
                                      style={{
                                        margin: 0,
                                        backgroundColor: snapshot.isDragging ? '#263B4A' : '#456C86',
                                        borderRadius: 8,
                                        boxShadow: snapshot.isDragging 
                                          ? '0 8px 16px rgba(0,0,0,0.3)' 
                                          : '0 2px 4px rgba(0,0,0,0.1)',
                                      }}
                                      onClick={() => openEditModal(event)}
                                      onTrackingUpdate={handleTrackingUpdate}
                                    />
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    )}
                  </Collapse>
                </div>
              );
            }
            
            return (
              <Droppable droppableId={status} key={status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      background: statusConfigData.backgroundColor,
                      padding: 16,
                      borderRadius: 8,
                      minWidth: 280,
                      maxWidth: 280,
                      border: `2px solid ${statusConfigData.color}20`,
                      height: 'fit-content',
                      minHeight: '500px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Box sx={{ mb: 2 }}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          color: statusConfigData.color,
                          fontWeight: 'bold',
                          mb: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        {statusConfigData.label}
                        <Box 
                          sx={{ 
                            backgroundColor: statusConfigData.color,
                            color: 'white',
                            borderRadius: '50%',
                            width: 24,
                            height: 24,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 'bold'
                          }}
                        >
                          {statusCards.length}
                        </Box>
                      </Typography>
                      
                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleNewCard(status)}
                        sx={{
                          borderColor: statusConfigData.color,
                          color: statusConfigData.color,
                          backgroundColor: 'white',
                          fontWeight: 'bold',
                          textTransform: 'none',
                          borderRadius: 2,
                          '&:hover': {
                            backgroundColor: statusConfigData.color,
                            color: 'white',
                            borderColor: statusConfigData.color
                          }
                        }}
                      >
                        + Nova Tarefa
                      </Button>
                    </Box>

                    {statusCards.map((event, index) => (
                      <Draggable draggableId={String(event.id)} index={index} key={event.id}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              marginBottom: 12,
                              ...provided.draggableProps.style
                            }}
                          >
                            <CustomAppointmentAlternativeKanban
                              data={event}
                              showStatus={false}
                              showTracking={true}
                              showPriority={true}
                              showCompany={false}
                              style={{
                                margin: 0,
                                borderRadius: 8,
                              }}
                              onClick={() => openEditModal(event)}
                              onTrackingUpdate={handleTrackingUpdate}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>

      {canManageWorkspaces && (
        <WorkspaceEditDialog
          open={configModalOpen}
          item={currentWorkspace}
          onClose={() => setConfigModalOpen(false)}
          statusConfig={statusConfig}
          onSave={handleEditWorkspace}
        />
      )}
    </>
  );
};

KanbanStatusView.propTypes = {
  events: PropTypes.array.isRequired,
  openEditModal: PropTypes.func.isRequired,
  openCreateModal: PropTypes.func.isRequired,
  handleTrackingUpdate: PropTypes.func.isRequired,
};

export default KanbanStatusView; 