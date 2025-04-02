// CalendarScheduler.jsx
import React, { useEffect, useState } from 'react';

import {
  Paper,
  Button,
} from '@mui/material';

import ModalEvent from 'components/third-party/Calendar/_components/ModalEvent';
import CalendarScheduler from 'components/third-party/Calendar/CalendarScheduler';

import AuthUserService from 'services/AuthUserService';
import { useCards } from 'contexts/card/cards';
import { toast } from 'react-toastify';
import CustomToast from 'components/third-party/CustomToast/CustomToast';
import { toDatetimeLocalString } from 'components/third-party/Calendar/utils/calendarUtils';
import { Box } from '@mui/system';
import KanbanBoard from 'components/third-party/Kanban/KanbanBoard';
import { useCompany } from 'contexts/company/CompanyContext';


// --- Estrutura Inicial do Formulário com tracking ---
const defaultCardInfo = {
  id: null,
  title: '',
  customData: '',
  comments: '',
  status: 'todo',
  priority: 1,
};

const defaultDateInfo = {
  estimatedDelivery: '',
  developmentHours: '',
};

const defaultAssignment = {
  assignedUsers: [],
  project: 0, // exemplo: projects[0].id
};

const defaultRecurrence = {
  isRecurring: false,
  recurrenceType: 'daily',
  syncRecurrence: false,
  recurrenceId: null,
};

// Novos dados para tracking: registra cada toggle e agrega os dados para análise
const defaultTracking = {
  trackingStartedAt: null,
  trackingHistory: [],
  trackingSummary: {
    totalTrackedTime: 0,
    toggleCount: 0,
  }
};


export const initialFormValues = {
  id: '',
  startDate: '',
  endDate: '',
  isEditing: false,
  ...defaultCardInfo,
  ...defaultDateInfo,
  // assignment: defaultAssignment,
  // recurrence: defaultRecurrence, // modulo
  // tracking: defaultTracking,    // modulo
  taskId: '',
  scheduled: false,
};

// Usuários mock para exibição (como no seu CustomAppointment)
export const mockUsers = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Charlie' },
  { id: 4, name: 'Diana' },
  { id: 5, name: 'Edward' }
];

const formatUTCDate = (date) => {
  if (!(date instanceof Date)) return '';
  // O toISOString() retorna algo como "2025-11-01T08:00:00.000Z"
  // Removemos os milissegundos para obter "2025-11-01T08:00:00Z"
  return date.toISOString().replace(/\.\d{3}/, '');
};


const KanbanDefault = () => {
  const { fetchCards, state, createCard, updateCard} = useCards();
  const { currentCompany } = useCompany();

  const { isLoading, cards } = state;

  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);

  const [formValues, setFormValues] = useState(initialFormValues);

  useEffect(() => {
    if (formValues.startDate && formValues.endDate) {
      const start = new Date(formValues.startDate);
      const end = new Date(formValues.endDate);
      const diffHours = (end - start) / (1000 * 60 * 60);
      // Se o valor calculado for diferente, atualiza
      if (diffHours !== formValues.developmentHours) {
        setFormValues((prev) => ({ ...prev, dateInfo: {
          ...prev.dateInfo,
          developmentHours: diffHours
        } }));
      }
    }
  }, [formValues.startDate, formValues.endDate]);

  const handleSave = () => {
    const start = new Date(formValues.startDate);
    let end = new Date(formValues.endDate);
    const diffHours = (end - start) / (1000 * 60 * 60);
    const developmentHoursEstimate = Number(formValues.developmentHours);

    if (formValues.isEditing && diffHours !== developmentHoursEstimate) {
      end = new Date(start.getTime() + developmentHoursEstimate * 60 * 60 * 1000);
    }

    const updatedEvent = {
      ...formValues,
      startDate: formatUTCDate(start),
      endDate: formatUTCDate(end),
      estimatedDelivery: formatUTCDate(new Date(formValues.estimatedDelivery)),
      isEditing: true,
    };

    if (currentEvent) {
      const mergedCard = {
        ...currentEvent,
        ...updatedEvent,
        taskId: currentEvent.taskId || currentEvent.id,
      };
      updateCard(mergedCard);
    } else {
      const newId = Date.now();
      const newEvent = {
        ...updatedEvent,
        id: newId,
        taskId: String(newId),
        isEditing: false,
      };
      createCard(newEvent);
    }

    setCurrentEvent(null);
    setOpen(false);
  };

  const handleCreate = () => {
    setFormValues({ ...initialFormValues });
    setCurrentEvent(null);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    handleGetCards();
  };

  const openCreateModal = (appointmentData) => {
    setCurrentEvent(appointmentData);
    setFormValues({
      ...appointmentData,
      startDate: toDatetimeLocalString(new Date(appointmentData.startDate)),
      endDate: toDatetimeLocalString(new Date(appointmentData.endDate)),
      estimatedDelivery: toDatetimeLocalString(new Date(appointmentData.estimatedDelivery)),
      isEditing: false,
    });
    setOpen(true);
  }

  const openEditModal = (appointmentData) => {
    setCurrentEvent(appointmentData);
    setFormValues({
      ...appointmentData,
      startDate: toDatetimeLocalString(new Date(appointmentData.startDate)),
      endDate: toDatetimeLocalString(new Date(appointmentData.endDate)),
      estimatedDelivery: toDatetimeLocalString(new Date(appointmentData.estimatedDelivery)),
      isEditing: true,
    });
    setOpen(true);
  };

  const handlePartialSchedule = (appointmentData) => {
    const totalDuration = Number(appointmentData.dateInfo.developmentHours);
    if (!totalDuration || totalDuration <= 0) return;
    const halfDuration = totalDuration / 2;
    const eventStart = new Date(appointmentData.startDate);
    const part1End = new Date(eventStart.getTime() + halfDuration * 60 * 60 * 1000);
    const part2End = new Date(part1End.getTime() + halfDuration * 60 * 60 * 1000);

    const updatedMainEvent = {
      ...appointmentData,
      endDate: part1End.toISOString(),
      dateInfo: {
        ...appointmentData.dateInfo,
        developmentHours: halfDuration,
        estimatedDelivery: part1End.toISOString(),
      },
      taskId: appointmentData.taskId || appointmentData.id,
    };
  
    // Cria a parte 2 como um novo evento
    const partialEvent = {
      ...appointmentData,
      id: Date.now(), // novo id
      taskId: appointmentData.taskId || appointmentData.id, // mantém o mesmo taskId
      startDate: part1End.toISOString(),
      endDate: part2End.toISOString(),
      dateInfo: {
        ...appointmentData.dateInfo,
        developmentHours: halfDuration,
        estimatedDelivery: part2End.toISOString(),
      },
    };
  
    setData((prevData) => {
      const updatedData = prevData.map((item) =>
        item.id === appointmentData.id ? updatedMainEvent : item
      );
      updatedData.push(partialEvent);
      return updatedData;
    });
  };

  const handleGetCards = () => {
    fetchCards('costtano');
  }

  useEffect(() => {
    const roles = AuthUserService.getRoleList();

    const ws = new WebSocket(`wss://kanban.api.whodo.com.br/ws?group=${roles}&role=user`);

    ws.onopen = () => {
      console.log('Conexão WebSocket aberta');
    };

    ws.onmessage = (event) => {
      const card = JSON.parse(event.data);

      toast.info(<CustomToast card={card} />, {
        stacked: true,
        icon: false,
        autoClose: 5000,
      });

      handleGetCards();
    };

    ws.onerror = (error) => {
      console.error('Erro no WebSocket:', error);
    };

    ws.onclose = () => {
      // toast.error("Conexão perdida...", {
      //   icon: false,
      //   stacked: true,
      //   autoClose: 30000
      //   // autoClose: false,
      // });
      console.log('Conexão WebSocket fechada');
    };

    return () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    handleGetCards();
  }, []);

  useEffect(() => {
    setData(cards);
  }, [cards]);

  const now = new Date();

  const filterStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()); 
  const filterEnd = new Date(now.getFullYear(), 11, 31);

  const onWeeklyUpdate = async (cardId, newWeekKey) => {
    const card = data.find((c) => String(c.id) === String(cardId));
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
      estimatedDelivery: newEstimatedDelivery.toISOString()
    };

    await updateCard(updatedCard);

    if (currentCompany) {
      fetchCards(currentCompany?.id);
    } else {
      fetchCards();
    }
  };

  return (
    <>
      <Paper sx={{ p: 2}}>
        <Button
          variant="contained"
          onClick={handleCreate}
          sx={{ mb: 2 }}
        >
          Criar Evento
        </Button>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ height: '800px', overflowX: 'auto' }}>
            <KanbanBoard
              events={data}
              onDragEnd={() => {}}
              filterStart={filterStart.toISOString()}
              filterEnd={filterEnd.toISOString()}
              onWeeklyUpdate={onWeeklyUpdate}
              openEditModal={openEditModal}
              openCreateModal={openCreateModal}
            />
          </Box>
        </Paper>

      </Paper>

      <ModalEvent
        currentEvent={currentEvent}
        mockUsers={mockUsers}
        // projects={['costtano', 'house']}
        open={open}
        onClose={handleClose}
        formValues={formValues}
        setFormValues={setFormValues}
        handleSave={handleSave}
      />
    </>
  );
};

export default KanbanDefault;
