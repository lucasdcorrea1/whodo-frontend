import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import CustomAppointmentAlternativeKanban from '../Calendar/_components/CustomAppointmentAlternativeKanban';
import { Button, Box, Typography } from '@mui/material';
import { useCards } from 'contexts/card/cards';
import { useCompany } from 'contexts/company/CompanyContext';
import { useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import { sortTasks } from 'hooks/useSortedTasks';
import SortControl from 'components/common/SortControl';
import { useAuth } from 'contexts/auth-reducer/auth';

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

const generateWeekColumns = (filterStart, filterEnd) => {
  const columns = {};
  const start = getWeekStart(filterStart);
  const end = getWeekEnd(filterEnd);
  let current = new Date(start);
  while (current <= end) {
    const weekKey = getWeekKey(current);
    columns[weekKey] = [];
    current.setDate(current.getDate() + 7);
  }
  return columns;
};

const groupByWeek = (events, filterStart, filterEnd) => {	
  const columns = generateWeekColumns(new Date(filterStart), new Date(filterEnd));
  
  if (!events || !Array.isArray(events)) {
    return columns;
  }
  
  events.forEach((event) => {
    if (event.estimatedDelivery) {
      const deliveryDate = parseUTCDateToLocal(event.estimatedDelivery);
      if (deliveryDate) {
        if (deliveryDate >= new Date(filterStart) && deliveryDate <= new Date(filterEnd)) {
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
  filterStart,
  filterEnd,
}) => {
  const { updateCard } = useCards();
  const [sortBy, setSortBy] = useState('kanbanWeekly');
  const [sortOrder, setSortOrder] = useState('asc');
  const { currentWorkspace } = useWorkspaces();
  const { state } = useAuth();

  const now = new Date();
  const defaultFilterStart = filterStart || new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const defaultFilterEnd = filterEnd || new Date(now.getFullYear(), 11, 31);

  const firstDayOfThisWeek = getWeekStart(defaultFilterStart);

  const columns = useMemo(() => 
    groupByWeek(events, firstDayOfThisWeek, defaultFilterEnd), 
    [events, firstDayOfThisWeek, defaultFilterEnd]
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
          user_id: state.user.id,
          user: state.user,
        }
      ],
      workspaceId: currentWorkspace?.id || null,
    };

    openCreateModal(initialCardValues);
  };

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          Visualização Semanal
        </Typography>
        
        <SortControl
          viewType="kanbanWeekly"
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSortChange={setSortBy}
          onOrderChange={setSortOrder}
          size="small"
          showLabel={false}
        />
      </Box>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div style={{ display: 'flex', gap: '16px', overflowX: 'auto' }}>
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
                      background: '#f6f6f6',
                      padding: 8,
                      borderRadius: 4,
                      minWidth: 250,
                      color: '#000'
                    }}
                  >
                    <h3 style={{ margin: '0 0 8px' }}>
                      Semana {weekNumber} <br />
                      <span style={{ fontWeight: 100, fontSize: 12 }}>
                        {weekStartDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        {' - '}
                        {weekEndDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                      </span>
                    </h3>
                    <Button
                      variant="contained"
                      size="small"
                      fullWidth
                      onClick={() => handleNewCard(weekKey)}
                      sx={{
                        marginBottom: 1,
                        background:'#ebebeb',
                        display: 'flex',
                        gap: 1,
                        alignItems: 'center',
                        color: 'black',
                        border: '1px dashed black',
                        fontWeight: 'bold',
                        textTransform: 'none',
                        borderRadius: 1,
                        '&:hover': {
                          background: '#ff00003d',
                          border: '1px dashed black'
                        }
                      }}
                    >
                      Nova Tarefa
                    </Button>

                    {sortedColumns[weekKey].map((event, index) => (
                      <Draggable draggableId={String(event.id)} index={index} key={event.id}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              marginBottom: 8,
                              maxWidth: '250px',
                              width: '100%',
                              ...provided.draggableProps.style
                            }}
                          >
                            <CustomAppointmentAlternativeKanban
                              data={event}
                              // showStatus={true}
                              showPriority={true}
                              style={{
                                margin: 0,
                                backgroundColor: snapshot.isDragging ? '#263B4A' : '#456C86'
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
    </>
  );
};

KanbanWeeklyView.propTypes = {
  events: PropTypes.array.isRequired,
  openEditModal: PropTypes.func.isRequired,
  openCreateModal: PropTypes.func.isRequired,
  handleTrackingUpdate: PropTypes.func.isRequired,
  filterStart: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  filterEnd: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
};

export default KanbanWeeklyView; 