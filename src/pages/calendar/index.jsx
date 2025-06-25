import React, { useEffect, useLayoutEffect, useState } from 'react';

import {
  Paper,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  Alert,
  CircularProgress,
  Chip,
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
import UserService from 'services/UserService';
import KanbanService from 'services/KanbanService';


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

export const initialFormValues = {
  id: '',
  startDate: '',
  endDate: '',
  isEditing: false,
  ...defaultCardInfo,
  ...defaultDateInfo,
  taskId: '',
  scheduled: false,
};

const formatUTCDate = (date) => {
  if (!(date instanceof Date)) return '';
  return date.toISOString().replace(/\.\d{3}/, '');
};


const CalendarDefault = () => {
  const { isAdmin, isSuperAdmin }= useAuth();
  const { fetchCards, state, createCard, updateCard} = useCards();
  const { currentCompany, setCurrentCompany } = useCompany();
  const { isLoading, cards } = state;
  const { state: authState } = useAuth();

  const [data, setData] = useState([]);
  
  const [open, setOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);


  const [selectedProjects, setSelectedProjects] = useState([]);
  const [formValues, setFormValues] = useState(initialFormValues);

  useEffect(() => {
    if (formValues.startDate && formValues.endDate) {
      const start = new Date(formValues.startDate);
      const end = new Date(formValues.endDate);
      const diffHours = (end - start) / (1000 * 60 * 60);
      if (diffHours !== formValues.developmentHours) {
        setFormValues((prev) => ({ ...prev, dateInfo: {
          ...prev.dateInfo,
          developmentHours: diffHours
        } }));
      }
    }
  }, [formValues.startDate, formValues.endDate]);

  const fetchHistory = async (userId = null) => {

  };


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
  
    const partialEvent = {
      ...appointmentData,
      id: Date.now(),
      taskId: appointmentData.taskId || appointmentData.id,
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

  const handleOpenRelatedCard = async (relatedCard) => {
    if (relatedCard) {
      let fullCard = data.find(card => String(card.id) === String(relatedCard.id));
      
      if (!fullCard) {
        try {
          fullCard = await KanbanService.getCardById(relatedCard.id);
        } catch (error) {
          console.error('Erro ao buscar card na API:', error);
        }
      }
      
      if (fullCard) {
        setCurrentEvent(fullCard);
        setFormValues({
          ...fullCard,
          startDate: fullCard.startDate ? toDatetimeLocalString(new Date(fullCard.startDate)) : '',
          endDate: fullCard.endDate ? toDatetimeLocalString(new Date(fullCard.endDate)) : '',
          estimatedDelivery: fullCard.estimatedDelivery ? toDatetimeLocalString(new Date(fullCard.estimatedDelivery)) : '',
          isEditing: true,
        });
      } else {
        setCurrentEvent(relatedCard);
        setFormValues({
          ...relatedCard,
          startDate: relatedCard.startDate ? toDatetimeLocalString(new Date(relatedCard.startDate)) : '',
          endDate: relatedCard.endDate ? toDatetimeLocalString(new Date(relatedCard.endDate)) : '',
          estimatedDelivery: relatedCard.estimatedDelivery ? toDatetimeLocalString(new Date(relatedCard.estimatedDelivery)) : '',
          isEditing: true,
        });
      }
      setOpen(true);
    }
  };

  const handleUpdateCurrentEvent = (updatedCard) => {
    setCurrentEvent(updatedCard);
    
    setData(prevData => 
      prevData.map(card => 
        String(card.id) === String(updatedCard.id) ? updatedCard : card
      )
    );
  };

  const handleGetCards = async () => {
    await fetchCards(currentCompany?.id);
  }

  useEffect(() => {
    const handleGeneralNotification = (card) => {
      toast.info(<CustomToast card={card} />, {
        stacked: true,
        icon: false,
        autoClose: 5000,
      });
      handleGetCards();
    };

    try {
      if (isAdmin || isSuperAdmin) {
        WebSocketService.connect('admin', {
          role: 'task-notification'
        }, handleGetCards);
      } else {
        WebSocketService.connect('geral-user', {
          role: 'task-notification'
        }, handleGeneralNotification);
      }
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
      WebSocketService.disconnect('admin', {role: 'task-notification'});
      WebSocketService.disconnect('geral-user', {role: 'task-notification'});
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

  useEffect(() => {
    fetchHistory();
  }, []);



  return (
    <>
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

      <ModalEvent
        currentEvent={currentEvent}
        open={open}
        onClose={handleClose}
        formValues={formValues}
        setFormValues={setFormValues}
        handleSave={handleSave}
        onOpenRelatedCard={handleOpenRelatedCard}
        onUpdateCurrentEvent={handleUpdateCurrentEvent}
      />
    </>
  );
};

export default CalendarDefault;
