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
import { useCompany } from 'contexts/company/CompanyContext';
import WebSocketService from '../../services/WebSocketService';
import { useAuth } from 'contexts/auth-reducer/auth';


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


const CalendarDefault = () => {
  const { fetchCards, state, createCard, updateCard} = useCards();
  const { currentCompany, setCurrentCompany } = useCompany();
  const { isLoading, cards } = state;

  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);

  const [selectedProjects, setSelectedProjects] = useState([]);
  const [formValues, setFormValues] = useState(initialFormValues);

  const tempo = 12;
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
    // Converte as datas fornecidas para objetos Date
    const start = new Date(formValues.startDate);
    let end = new Date(formValues.endDate);
    const diffHours = (end - start) / (1000 * 60 * 60);
    const developmentHoursEstimate = Number(formValues.developmentHours);
  
    // Se estiver em modo de edição e a duração calculada for diferente da estimada, ajusta endDate
    if (formValues.isEditing && diffHours !== developmentHoursEstimate) {
      end = new Date(start.getTime() + developmentHoursEstimate * 60 * 60 * 1000);
    }
  
    // Monta o objeto atualizado com as datas convertidas para string UTC com o formato correto
    const updatedEvent = {
      ...formValues,
      startDate: formatUTCDate(start),
      endDate: formatUTCDate(end),
      estimatedDelivery: formatUTCDate(new Date(formValues.estimatedDelivery)),
      isEditing: true,
    };
  
    const taskId = currentEvent?.taskId || (currentEvent ? currentEvent.id : updatedEvent.id);
  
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
    fetchCards(currentCompany?.id);
  }

  useEffect(() => {
    // Função para lidar com notificações gerais
    const handleGeneralNotification = (card) => {
      toast.info(<CustomToast card={card} />, {
        stacked: true,
        icon: false,
        autoClose: 5000,
      });
      handleGetCards();
    };

    // Função para lidar com notificações específicas do usuário
    const handleUserNotification = (data) => {
      toast.info(<CustomToast card={data} />, {
        stacked: true,
        icon: false,
        autoClose: 5000,
      });
      handleGetCards();
    };

    try {
      // Conecta apenas ao WebSocket geral para o calendário
      // Isso evita múltiplas conexões desnecessárias
      WebSocketService.connect('general', {}, handleGeneralNotification);
      
      console.log('WebSocket para notificações do calendário conectado');
    } catch (error) {
      console.error('Erro ao conectar WebSockets:', error);
      toast.error('Erro ao conectar aos serviços de notificação', {
        icon: false,
        stacked: true,
        autoClose: 5000
      });
    }

    return () => {
      // Desconecta apenas o WebSocket do calendário
      WebSocketService.disconnect('general', {});
    };
  }, []);

  useEffect(() => {
    handleGetCards();
  }, []);

  useEffect(() => {
    setData(cards);
  }, [cards]);

  useEffect(() => {
    if (currentCompany) {
      fetchCards(currentCompany?.id);

    } else {
      fetchCards();
    };
  }, [currentCompany])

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

        <CalendarScheduler
          data={data}
          setData={setData}
          openEditModal={openEditModal}
          openCreateModal={openCreateModal}
          setFormValues={setFormValues}
          currentEvent={currentEvent}
          setCurrentEvent={setCurrentEvent}
          setOpen={setOpen}
          initialFormValues={initialFormValues}
          selectedProjects={selectedProjects}
          handlePartialSchedule={handlePartialSchedule}
        />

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

export default CalendarDefault;
