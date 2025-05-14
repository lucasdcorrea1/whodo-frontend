// CalendarScheduler.jsx
import React, { useEffect, useState } from 'react';

import {
  Paper,
  Button,
} from '@mui/material';

import ModalEvent from 'components/third-party/Calendar/_components/ModalEvent';

import AuthUserService from 'services/AuthUserService';
import { useCards } from 'contexts/card/cards';
import { toast } from 'react-toastify';
import CustomToast from 'components/third-party/CustomToast/CustomToast';
import { toDatetimeLocalString } from 'components/third-party/Calendar/utils/calendarUtils';
import { Box } from '@mui/system';
import KanbanBoard from 'components/third-party/Kanban/KanbanBoard';
import { useCompany } from 'contexts/company/CompanyContext';
import WebSocketService from 'services/WebSocketService';
import { useAuth } from 'contexts/auth-reducer/auth';


export const initialFormValues = {
  id: '',
  startDate: '',
  endDate: '',
  isEditing: false,
  taskId: '',
  scheduled: false,
};

export const mockUsers = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Charlie' },
  { id: 4, name: 'Diana' },
  { id: 5, name: 'Edward' }
];

const KanbanDefault = () => {
  const { fetchCards, state, createCard, updateCard, updateCardAssignment } = useCards();
  const { currentCompany } = useCompany();
  const { isAdmin, isSuperAdmin } = useAuth();
  const {  cards } = state;

  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);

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

  const handleSave = async () => {
    const { isEditing } = formValues;

    const originalDate = new Date(formValues.estimatedDelivery);
    const newEstimatedDelivery = new Date(formValues.estimatedDelivery);

    newEstimatedDelivery.setHours(
      originalDate.getHours(),
      originalDate.getMinutes(),
      originalDate.getSeconds(),
      originalDate.getMilliseconds()
    );

    const updatedCards = {
      ...currentEvent,
      ...formValues,
      startDate: new Date(formValues.startDate),
      endDate: new Date(formValues.endDate),
      estimatedDelivery: newEstimatedDelivery.toISOString(),
      developmentHours: Number(formValues.developmentHours),
      companyId: formValues.companyId,
      isEditing: !!formValues.isEditing,
      userId: assignedUser || null
    };

    try {
      if (isEditing) {
        delete updatedCards.company;
        await updateCard(updatedCards);
        
        if (assignedUser) {
          await updateCardAssignment({
            task_id: updatedCards.id,
            user_id: assignedUser
          });
        }
        onClose();
      } else {
        delete updatedCards.id;
        const res = await createCard(updatedCards);
        
        if (assignedUser) {
          await updateCardAssignment({
            task_id: res.card.id,
            user_id: assignedUser
          });
        }
        onClose();
      }
    } catch (error) {
      console.error('Erro ao salvar card:', error);
    }

    setAssignedUser(false);
  };

  const handleCreate = () => {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    
    setFormValues({ 
      ...initialFormValues,
      startDate: toDatetimeLocalString(now),
      endDate: toDatetimeLocalString(oneHourLater),
      estimatedDelivery: toDatetimeLocalString(oneHourLater),
      developmentHours: '1'
    });
    setCurrentEvent(null);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    handleGetCards();
  };

  const openCreateModal = (appointmentData) => {
    const hasDates = appointmentData.startDate && appointmentData.endDate && appointmentData.estimatedDelivery;
    
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    
    setCurrentEvent(appointmentData);
    setFormValues({
      ...appointmentData,
      startDate: hasDates ? appointmentData.startDate : toDatetimeLocalString(now),
      endDate: hasDates ? appointmentData.endDate : toDatetimeLocalString(oneHourLater),
      estimatedDelivery: hasDates ? appointmentData.estimatedDelivery : toDatetimeLocalString(oneHourLater),
      developmentHours: appointmentData.developmentHours || '1',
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

  const handleGetCards = () => {
    fetchCards();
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
      estimatedDelivery: newEstimatedDelivery.toISOString(),
      userIds: null,
    };

    await updateCard(updatedCard);

    if (currentCompany) {
      fetchCards(currentCompany?.id);
    } else {
      fetchCards();
    }
  };

  useEffect(() => {
    const handleGeneralNotification = (card) => {
      toast.info(<CustomToast card={card} />, {
        stacked: true,
        icon: false,
        autoClose: 5000,
      });
      fetchCards();
    };

    try {
      if (isAdmin || isSuperAdmin) {
        WebSocketService.connect('admin', {
          role: 'task-notification'
        }, fetchCards);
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

  const handleTrackingUpdate = (cardId, trackingStatus) => {
    handleGetCards()
  };

  return (
    <>
      <Paper sx={{ p: 2}}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Button
            variant="contained"
            onClick={handleCreate}
          >
            Criar Evento
          </Button>
          {/* <Tabs
            value={viewMode}
            onChange={handleViewModeChange}
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Tab label="Kanban" value="kanban" />
            <Tab label="Lista" value="list" />
          </Tabs> */}
        </Box>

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
                handleTrackingUpdate={handleTrackingUpdate}
              />
            </Box>
          </Paper>
        {/* {viewMode === 'kanban' ? (
        ) : (
          <TaskList
            tasks={data}
            onEditTask={openEditModal}
            onTrackTask={() => {}}
          />
        )} */}
      </Paper>

      <ModalEvent
        currentEvent={currentEvent}
        mockUsers={mockUsers}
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
