import React, { useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import CustomAppointmentAlternativeKanban from '../Calendar/_components/CustomAppointmentAlternativeKanban';
import { Button } from '@mui/material';
import { PlusOutlined } from '@ant-design/icons';

/**
 * parseUTCDateToLocal – Converte uma string de data (em formato UTC)
 * para um objeto Date utilizando apenas os componentes de data (ano, mês, dia)
 * para forçar a interpretação como data local.
 */
const parseUTCDateToLocal = (dateStr) => {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('T')[0].split('-');
  return new Date(Number(year), Number(month) - 1, Number(day));
};

// Retorna a data da segunda-feira da semana da data fornecida (usando data local)
const getWeekStart = (dateInput) => {
  // Se for string, converte para data local usando parseUTCDateToLocal;
  // caso contrário, usa apenas os componentes da data.
  const d =
    typeof dateInput === 'string'
      ? parseUTCDateToLocal(dateInput)
      : new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  const day = d.getDay();
  const adjustedDay = day === 0 ? 7 : day; // Trata domingo como 7
  const diff = d.getDate() - adjustedDay + 1;
  const monday = new Date(d.getFullYear(), d.getMonth(), diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

// Retorna a data do domingo da semana da data fornecida
const getWeekEnd = (dateInput) => {
  const monday = getWeekStart(dateInput);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
};

// Calcula o número da semana (ISO) com base na data de início (segunda-feira)
const getWeekNumber = (dateInput) => {
  const d = new Date(Date.UTC(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return weekNo;
};

// Retorna a chave da semana com base na data de início (segunda-feira)
const getWeekKey = (dateInput) => {
  const monday = getWeekStart(dateInput);
  return monday.toISOString().split('T')[0];
};

// Gera as colunas de semanas entre filterStart e filterEnd ajustando para semanas completas
const generateWeekColumns = (filterStart, filterEnd) => {
  const columns = {};
  // Ajusta o início para a segunda-feira da semana de filterStart
  const start = getWeekStart(filterStart);
  // Ajusta o final para o domingo da semana de filterEnd
  const end = getWeekEnd(filterEnd);
  let current = new Date(start);
  while (current <= end) {
    const weekKey = getWeekKey(current);
    columns[weekKey] = [];
    current.setDate(current.getDate() + 7);
  }
  return columns;
};

// Agrupa os eventos por semana com base no campo estimatedDelivery,
// usando parseUTCDateToLocal para forçar a interpretação local da data.
const groupByWeek = (events, filterStart, filterEnd) => {
  console.log('events', events);
  console.log('filterStart', filterStart);
  console.log('filterEnd', filterEnd);
  
  
  const columns = generateWeekColumns(new Date(filterStart), new Date(filterEnd));
  events.forEach((event) => {
    if (event.estimatedDelivery) {
      // Converte a data de entrega para um objeto Date local, ignorando offset
      const deliveryDate = parseUTCDateToLocal(event.estimatedDelivery);
      if (deliveryDate) {
        // Verifica se deliveryDate cai no intervalo
        if (deliveryDate >= new Date(filterStart) && deliveryDate <= new Date(filterEnd)) {
          // Usa a data convertida para calcular a chave da semana
          const weekKey = getWeekKey(deliveryDate);
          if (columns[weekKey] !== undefined) {
            columns[weekKey].push(event);
          }
        }
      }
    }
  });
  return columns;
};

// Função auxiliar para converter uma data para o formato "YYYY-MM-DDTHH:mm" (usado em inputs datetime-local)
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

const KanbanBoard = ({ events, onDragEnd, filterStart, filterEnd, onWeeklyUpdate, openEditModal, openCreateModal }) => {
  // Agrupa os cards com base em estimatedDelivery interpretada localmente
  const today = new Date();
  const firstDayOfThisWeek = getWeekStart(filterStart);

  const columns = useMemo(() => groupByWeek(events, firstDayOfThisWeek, filterEnd), [events, filterStart, filterEnd]);
  const columnOrder = Object.keys(columns).sort();

  // Função de drag end: se o card for movido para outra coluna, chama onWeeklyUpdate
  const handleDragEnd = (result) => {
    onDragEnd(result);
    if (result.destination && result.destination.droppableId !== result.source.droppableId) {
      const newWeekKey = result.destination.droppableId;
      if (onWeeklyUpdate) {
        onWeeklyUpdate(result.draggableId, newWeekKey);
      }
    }
  };

  // Função para criar um novo card a partir da semana
  const handleNewCard = (weekKey) => {
    // Obtém a data de início da semana a partir da chave
    const weekStartDate = getWeekStart(weekKey);
    // Se a data for exatamente meia-noite, ajusta para 09:00
    if (weekStartDate.getHours() === 0 && weekStartDate.getMinutes() === 0) {
      weekStartDate.setHours(9, 0, 0, 0);
    }
    // Define o término como 1 hora depois do início
    const newEnd = new Date(weekStartDate.getTime() + 60 * 60 * 1000);

    // Cria um objeto com os valores iniciais para o novo card
    const initialCardValues = {
      // Esses valores devem estar no formato "YYYY-MM-DDTHH:mm" para inputs do tipo datetime-local
      isEditing: false,
      startDate: toDatetimeLocalString(weekStartDate),
      endDate: toDatetimeLocalString(newEnd),
      estimatedDelivery: toDatetimeLocalString(newEnd),
      // Outros valores iniciais, como title vazio, podem ser adicionados aqui
      title: '',
      customData: '',
      comments: '',
      status: 'todo',
      priority: 2, // valor padrão, por exemplo
      developmentHours: 1,
      projectId: null,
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

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div style={{ display: 'flex', gap: '16px', overflowX: 'auto' }}>
        {columnOrder.map((weekKey) => {
          // Converte a chave da semana para data local usando getWeekStart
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
                  {/* Botão para criar um novo card para essa semana */}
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

                  {columns[weekKey].map((event, index) => (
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
                            style={{
                              margin: 0,
                              backgroundColor: snapshot.isDragging ? '#263B4A' : '#456C86'
                            }}
                            onClick={() => openEditModal(event)}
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
  );
};

export default KanbanBoard;
