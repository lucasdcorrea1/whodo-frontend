import React, { use, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Button,
  Box,
} from '@mui/material';

import ModalEvent from 'components/third-party/Calendar/_components/ModalEvent';
import { useCards } from 'contexts/card/cards';
import { toast } from 'react-toastify';
import { toDatetimeLocalString } from 'components/third-party/Calendar/utils/calendarUtils';
import { useCompany } from 'contexts/company/CompanyContext';
import WebSocketService from 'services/WebSocketService';
import { useAuth } from 'contexts/auth-reducer/auth';
import KanbanService from 'services/KanbanService';
import { useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';

export const initialFormValues = {
  id: '',
  startDate: '',
  endDate: '',
  isEditing: false,
  taskId: '',
  scheduled: false,
};

const KanbanWorkspace = ({ 
  title,
  ViewComponent,
  viewProps = {},
  filterConfig = {},
  showAllCards = false,
  onDataFilter = null
}) => {
  const { fetchCards, state, createCard, updateCard, updateCardAssignment } = useCards();
  const { currentCompany } = useCompany();
  const { isAdmin, isSuperAdmin } = useAuth();
  const { currentWorkspace } = useWorkspaces();
  const { cards } = state;

  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);
  const [assignedUser, setAssignedUser] = useState(false);
  const [formValues, setFormValues] = useState(initialFormValues);

  useEffect(() => {
    if (formValues.startDate && formValues.endDate) {
      const start = new Date(formValues.startDate);
      const end = new Date(formValues.endDate);
      const diffHours = (end - start) / (1000 * 60 * 60);
      if (diffHours !== formValues.developmentHours) {
        setFormValues((prev) => ({ 
          ...prev, 
          dateInfo: {
            ...prev.dateInfo,
            developmentHours: diffHours
          } 
        }));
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

  const onClose = async() => {
    console.log('onClose');
    await handleGetCards();
    setOpen(false);
    setCurrentEvent(null);
    setFormValues(initialFormValues);
  };

  const openEditModal = (event) => {
    setCurrentEvent(event);
    setFormValues({
      ...event,
      startDate: event.startDate ? toDatetimeLocalString(new Date(event.startDate)) : '',
      endDate: event.endDate ? toDatetimeLocalString(new Date(event.endDate)) : '',
      estimatedDelivery: event.estimatedDelivery ? toDatetimeLocalString(new Date(event.estimatedDelivery)) : '',
      isEditing: true,
    });
    setOpen(true);
  };

  const openCreateModal = (initialValues = {}) => {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    
    const defaultValues = {
      isEditing: false,
      startDate: toDatetimeLocalString(now),
      endDate: toDatetimeLocalString(oneHourLater),
      estimatedDelivery: toDatetimeLocalString(oneHourLater),
      title: '',
      customData: '',
      comments: '',
      status: 'todo',
      priority: 2,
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
      ...initialValues
    };

    setCurrentEvent(null);
    setFormValues(defaultValues);
    setOpen(true);
  };

  const handleCreate = () => {
    openCreateModal();
  };


  const handleGetCards = async () => {
    if (showAllCards) {
      await fetchCards(null, null);
    } else {
      await fetchCards(null, currentWorkspace?.id);
    }
  };

  useEffect(() => {
    handleGetCards();
  }, []);

  useEffect(() => {
    let filteredData = cards;
    
    if (onDataFilter && typeof onDataFilter === 'function') {
      filteredData = onDataFilter(cards);
    }
    
    setData(filteredData);
  }, [cards, onDataFilter]);

  useEffect(() => {
    const handleGeneralNotification = (card) => {
      fetchCards(null, currentWorkspace?.id);
    };

    const handleAdminNotification = (card) => {
      fetchCards(null, currentWorkspace?.id);
    };

    try {
      if (isAdmin || isSuperAdmin) {
        WebSocketService.connect('admin', {
          role: 'task-notification'
        }, handleAdminNotification);
      } else {
        WebSocketService.connect('geral-user', {
          role: 'task-notification'
        }, handleGeneralNotification);
      }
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
  }, [currentWorkspace?.id, currentCompany?.id]);

  const handleTrackingUpdate = (cardId, trackingStatus) => {
    handleGetCards();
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

  return (
    <>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Button
            variant="contained"
            onClick={handleCreate}
          >
            Criar Evento
          </Button>
        </Box>

      <Box sx={{ overflowX: 'auto' }}>
        <ViewComponent
          events={data}
          openEditModal={openEditModal}
          openCreateModal={openCreateModal}
          handleTrackingUpdate={handleTrackingUpdate}
          {...viewProps}
        />
      </Box>

      <ModalEvent
        currentEvent={currentEvent}
        open={open}
        onClose={onClose}
        formValues={formValues}
        setFormValues={setFormValues}
        handleSave={handleSave}
        onOpenRelatedCard={handleOpenRelatedCard}
        onUpdateCurrentEvent={handleUpdateCurrentEvent}
      />
    </>
  );
};

KanbanWorkspace.propTypes = {
  title: PropTypes.string.isRequired,
  ViewComponent: PropTypes.elementType.isRequired,
  viewProps: PropTypes.object,
  filterConfig: PropTypes.object,
  onDataFilter: PropTypes.func,
};

export default KanbanWorkspace; 