import React, { useMemo, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import CustomAppointmentAlternativeKanban from '../Calendar/_components/CustomAppointmentAlternativeKanban';
import { Button, Box, Typography, TextField, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useCards } from 'contexts/card/cards';
import { useCompany } from 'contexts/company/CompanyContext';
import { useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import { sortTasks } from 'hooks/useSortedTasks';
import KanbanFilters from './KanbanFilters';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useWorkspaceStatus } from 'contexts/workspace/WorkspaceStatusContext';
const parseUTCDateToLocal = (dateStr) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('T')[0].split('-');
  return new Date(Number(year), Number(month) - 1, Number(day));
};

const getWeekStart = (dateInput) => {
  const d =
    typeof dateInput === 'string'
      ? parseUTCDateToLocal(dateInput)
      : new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  const day = d.getDay();
  const adjustedDay = day === 0 ? 7 : day;
  const diff = d.getDate() - adjustedDay + 1;
  const monday = new Date(d.getFullYear(), d.getMonth(), diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const getWeekEnd = (dateInput) => {
  const monday = getWeekStart(dateInput);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
};

const getWeekNumber = (dateInput) => {
  const d = new Date(Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return weekNo;
};

const getWeekKey = (dateInput) => {
  const monday = getWeekStart(dateInput);
  return monday.toISOString().split('T')[0];
};

const generateWeekColumns = (startDate, endDate) => {
  const columns = {};
  const start = getWeekStart(startDate);
  const end = getWeekEnd(endDate);
  let current = new Date(start);
  while (current <= end) {
    const weekKey = getWeekKey(current);
    columns[weekKey] = [];
    current.setDate(current.getDate() + 7);
  }
  return columns;
};

const groupByWeek = (events, startDate, endDate) => {	
  const columns = generateWeekColumns(new Date(startDate), new Date(endDate));
  
  if (!events || !Array.isArray(events)) {
    return columns;
  }
  
  events.forEach((event) => {
    if (event.estimatedDelivery) {
      const deliveryDate = parseUTCDateToLocal(event.estimatedDelivery);
      if (deliveryDate) {
        if (deliveryDate >= startDate && deliveryDate <= endDate) {
          const weekKey = getWeekKey(deliveryDate);
          if (columns[weekKey] !== undefined) {
            columns[weekKey].push(event);
          }
        }
      }
    }
  });
  
  Object.keys(columns).forEach(weekKey => {
    if (!Array.isArray(columns[weekKey])) {
      columns[weekKey] = [];
    }
  });
  
  return columns;
};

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

const KanbanWeeklyView = ({
  events,
  openEditModal,
  openCreateModal,
  handleTrackingUpdate,
}) => {
  const { updateCard, fetchCards, state: { filters } } = useCards();
  const [sortBy, setSortBy] = useState('kanbanWeekly');
  const [sortOrder, setSortOrder] = useState('asc');
  const { allWorkspaces } = useWorkspaceStatus();
  const { 
    currentWorkspace,
    selectWorkspace,
    loading: workspacesLoading,
    fetchWorkspaces,
  } = useWorkspaces();
  const { state: authState, contextLoading } = useAuth();
  const canViewWorkspaces = authState.isLoggedIn;
  const lastDayOfYear = new Date(new Date().getFullYear(), 11, 31);
  const columns = useMemo(() => 
    groupByWeek(events, filters.startDate || new Date(), filters.endDate || lastDayOfYear), 
    [events, filters.startDate, filters.endDate]
  );
  const columnOrder = Object.keys(columns).sort();

  const sortedColumns = useMemo(() => {
    const sorted = {};
    const customSortConfig = { sortBy, order: sortOrder };
    Object.keys(columns).forEach(weekKey => {
      const weekTasks = columns[weekKey] || [];
      sorted[weekKey] = sortTasks(weekTasks, 'kanbanWeekly', customSortConfig);
    });
    return sorted;
  }, [columns, sortBy, sortOrder]);

  const onWeeklyUpdate = async (cardId, newWeekKey) => {
    const card = events.find((c) => String(c.id) === String(cardId));
    if (!card) return;

    const [year, month, day] = newWeekKey.split('-').map(Number);
    const newWeekStart = new Date(year, month - 1, day);
    const originalDate = new Date(card.estimatedDelivery);
    const newEstimatedDelivery = new Date(newWeekStart);

    newEstimatedDelivery.setHours(
      originalDate.getHours(),
      originalDate.getMinutes(),
      originalDate.getSeconds(),
      originalDate.getMilliseconds()
    );

    const updatedCard = {
      ...card,
      estimatedDelivery: newEstimatedDelivery.toISOString(),
      userIds: null,
      workspaceId: currentWorkspace?.id || null,
    };

    await updateCard(updatedCard);

  };

  const handleDragEnd = (result) => {
    if (result.destination && result.destination.droppableId !== result.source.droppableId) {
      const newWeekKey = result.destination.droppableId;
      onWeeklyUpdate(result.draggableId, newWeekKey);
    }
  };

  const handleNewCard = (weekKey) => {
    const selectedWeekStartDate = getWeekStart(weekKey);
    
    if (selectedWeekStartDate.getHours() === 0 && selectedWeekStartDate.getMinutes() === 0) {
      selectedWeekStartDate.setHours(9, 0, 0, 0);
    }
    const newEnd = new Date(selectedWeekStartDate.getTime() + 60 * 60 * 1000);

    const initialCardValues = {
      isEditing: false,
      startDate: toDatetimeLocalString(selectedWeekStartDate),
      endDate: toDatetimeLocalString(newEnd),
      estimatedDelivery: toDatetimeLocalString(newEnd),
      title: '',
      customData: '',
      comments: '',
      status: '',
      priority: 3,
      developmentHours: 1,
      companyId: null,
      isRecurring: false,
      recurrenceType: '',
      syncRecurrence: false,
      recurrenceId: '',
      trackingStartedAt: null,
      totalTrackedTime: 0,
      toggleCount: 0,
      scheduled: false,
      assignedUsers: [
        {
          user_id: authState.user.id,
          user: authState.user,
        }
      ],
      workspaceId: currentWorkspace?.id || null,
    };

    openCreateModal(initialCardValues);
  };

  useEffect(() => {
    if (allWorkspaces.length === 0 && !contextLoading) {
      fetchWorkspaces();
    }
  }, [allWorkspaces.length, contextLoading, fetchWorkspaces]);

  useEffect(() => {
    // const formatDateToBR = (date) => {
    //   const day = String(date.getDate()).padStart(2, '0');
    //   const month = String(date.getMonth() + 1).padStart(2, '0');
    //   const year = date.getFullYear();
    //   return `${year}-${month}-${day}`;
    // };

    
    fetchCards();
  }, [filters]);

  useEffect(() => {
    if (!currentWorkspace && allWorkspaces.length > 0) {
      selectWorkspace(allWorkspaces[0]);
    }
  }, [currentWorkspace, allWorkspaces, selectWorkspace]);

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      // gap: 2,
      // pt: 3,
      height: 'calc(100vh - 200px)',
      // backgroundColor: '#f5f7fa',
      borderRadius: 2,
      // p: 3
    }}>

      <KanbanFilters
        viewType="kanbanWeekly"
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={setSortBy}
        onOrderChange={setSortOrder}
        workspaces={allWorkspaces}
        currentWorkspace={currentWorkspace}
        onWorkspaceChange={selectWorkspace}
        workspacesLoading={workspacesLoading}
        contextLoading={contextLoading}
        canViewWorkspaces={canViewWorkspaces}
      />

      <DragDropContext onDragEnd={handleDragEnd}>
        <div 
          style={{ 
            display: 'flex', 
            gap: '16px', 
            overflowX: 'auto',
            padding: '4px',
            height: '100%'
          }}
        >
          {columnOrder.map((weekKey) => {
            const weekStartDate = getWeekStart(weekKey);
            const weekNumber = getWeekNumber(weekStartDate);
            const weekEndDate = getWeekEnd(weekStartDate);
            return (
              <Droppable droppableId={weekKey} key={weekKey}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      background: '#ffffff',
                      padding: 16,
                      borderRadius: 12,
                      minWidth: 280,
                      maxWidth: 280,
                      border: '1px solid #e0e4e8',
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                      backgroundColor: snapshot.isDraggingOver ? '#f8fafc' : '#fff',
                      boxShadow: snapshot.isDraggingOver 
                        ? '0 8px 16px rgba(0,0,0,0.1)' 
                        : '0 2px 8px rgba(0,0,0,0.05)'
                    }}
                  >
                    <Box sx={{ mb: 2 }}>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          color: '#37474f',
                          fontWeight: 'bold',
                          mb: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        Semana {weekNumber}
                        <Box 
                          sx={{ 
                            backgroundColor: '#eef2f6',
                            color: '#546e7a',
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
                          {sortedColumns[weekKey].length}
                        </Box>
                      </Typography>
                      
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          color: '#78909c',
                          display: 'block',
                          mb: 2,
                          fontSize: '0.75rem'
                        }}
                      >
                        {`${String(weekStartDate.getDate()).padStart(2, '0')}-${String(weekStartDate.getMonth() + 1).padStart(2, '0')}-${weekStartDate.getFullYear()}`}
                        {' - '}
                        {`${String(weekEndDate.getDate()).padStart(2, '0')}-${String(weekEndDate.getMonth() + 1).padStart(2, '0')}-${weekEndDate.getFullYear()}`}
                      </Typography>

                      <Button
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleNewCard(weekKey)}
                        sx={{
                          borderColor: '#cfd8dc',
                          color: '#546e7a',
                          backgroundColor: '#fff',
                          fontWeight: 'bold',
                          textTransform: 'none',
                          borderRadius: 2,
                          '&:hover': {
                            backgroundColor: '#eef2f6',
                            borderColor: '#90a4ae',
                            color: '#37474f'
                          }
                        }}
                      >
                        + Nova Tarefa
                      </Button>
                    </Box>

                    <Box 
                      sx={{ 
                        overflowY: 'auto',
                        flex: 1,
                        pr: 1,
                        '&::-webkit-scrollbar': {
                          width: '4px'
                        },
                        '&::-webkit-scrollbar-track': {
                          backgroundColor: '#f5f7fa',
                          borderRadius: '4px'
                        },
                        '&::-webkit-scrollbar-thumb': {
                          backgroundColor: '#cfd8dc',
                          borderRadius: '4px',
                          '&:hover': {
                            backgroundColor: '#90a4ae'
                          }
                        }
                      }}
                    >
                      {sortedColumns[weekKey].map((event, index) => (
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
                                  backgroundColor: snapshot.isDragging ? '#eef2f6' : '#fff',
                                  boxShadow: snapshot.isDragging 
                                    ? '0 8px 16px rgba(0,0,0,0.2)' 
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
                    </Box>
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      </DragDropContext>
    </Box>
  );
};

KanbanWeeklyView.propTypes = {
  events: PropTypes.array.isRequired,
  openEditModal: PropTypes.func.isRequired,
  openCreateModal: PropTypes.func.isRequired,
  handleTrackingUpdate: PropTypes.func.isRequired,
};

export default KanbanWeeklyView; 