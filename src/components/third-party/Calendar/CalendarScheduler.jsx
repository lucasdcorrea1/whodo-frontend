import React, { useState, useEffect } from 'react';
import {
  ViewState,
  EditingState,
  IntegratedEditing
} from '@devexpress/dx-react-scheduler';

import TooltipContent from 'components/third-party/Calendar/_components/TooltipContent';
import SchedulerViews from 'components/third-party/Calendar/_components/ScheduleViews';

import {
  Scheduler,
  Appointments,
  DragDropProvider,
  AppointmentTooltip,
  Toolbar,
  DateNavigator,
  TodayButton,
  CurrentTimeIndicator
} from '@devexpress/dx-react-scheduler-material-ui';

import {
  IconButton,
  Tab,
  Tabs,
  Typography,
  Card,
  CardContent
} from '@mui/material';

import { useCards } from 'contexts/card/cards';
import { useAuth } from 'contexts/auth-reducer/auth';
import { initialFormValues } from 'pages/calendar';
import { toDatetimeLocalString } from './utils/calendarUtils';

import CustomAppointmentAlternative from './_components/CustomAppointmentAlternative';
import { toLocalISOString } from 'utils/dateUtils';
import { Box } from '@mui/system';
import { CloseCircleOutlined } from '@ant-design/icons';
import KanbanService from 'services/KanbanService';

const CalendarScheduler = (props) => {
  const {
    data, 
    setData,
    setOpen,
    setFormValues,
    setCurrentEvent,
    openEditModal,
    handlePartialSchedule,
  } = props;

  const { updateCard } = useCards();
  const { state, isAdmin } = useAuth();
  const userId = state.user?.id;

  const [currentView, setCurrentView] = useState('week');

  const handleViewChange = (event, newValue) => {
    setCurrentView(newValue);
  };

  const [tooltipData, setTooltipData] = useState(null);
  const handleAppointmentClick = (appointmentData, target) => {
    setTooltipData({
      visible: true,
      target,
      data: appointmentData,
    });
  };

  const [trackingStates, setTrackingStates] = useState({});

  useEffect(() => {
    const initialTrackingStates = {};

    data.forEach(card => {
      if (card.workSessions && Array.isArray(card.workSessions)) {

        const activeSession = card.workSessions.find(session => 
          session?.status === 'active' && session?.userId === userId
        );
        
        if (activeSession && activeSession.startTime) {
          initialTrackingStates[card.id] = {
            trackingStartedAt: activeSession.startTime,
            userId: activeSession.userId
          };
        }
      }
    });
    setTrackingStates(initialTrackingStates);
  }, [data, userId]);


  const preparedData = data.map(card => {
    const trackingInfo = trackingStates[card.id] || {};
    return {
      ...card,
      tracking: trackingInfo
    };
  });

  const startTracking = async (eventId) => {
    try {
      const card = data.find(c => c.id === eventId);

      const userIdToUse = isAdmin ? card?.assignedUser?.id : userId;

      if (!userIdToUse) {
        return;
      }

      await KanbanService.startTracking(eventId, userIdToUse);

      if (data?.workSession?.startTime) {
        setTrackingStates(prev => ({
          ...prev,
          [eventId]: {
            trackingStartedAt: data.workSession.startTime,
            userId: userIdToUse
          }
        }));
        if (data.card) {
          updateCard(data.card);
        }
      }
    } catch (error) {
      console.error('Erro ao iniciar tracking:', error);
    }
  };

  const stopTracking = async (eventId) => {
    try {
      const card = data.find(c => c.id === eventId);

      const userIdToUse = isAdmin ? card?.assignedUser?.id : userId;

      if (!userIdToUse) {
        return;
      }

      await KanbanService.endTracking(eventId, userIdToUse);
      setTrackingStates(prev => ({
        ...prev,
        [eventId]: {
          ...prev[eventId],
          trackingStartedAt: null
        }
      }));
      
      if (data?.card) {
        updateCard(data.card);
      }
    } catch (error) {
      console.error('Erro ao parar tracking:', error);
    }
  };

  const handleToggleTracking = (eventId) => {
    const currentState = trackingStates[eventId];
    if (currentState?.trackingStartedAt) {
      stopTracking(eventId);
    } else {
      startTracking(eventId);
    }
  };

  function commitChangesCalendar(changed) {
    if (changed) {
      const changedKeys = Object.keys(changed.changed);
      const card = data.find((ev) => ev.id === Number(changedKeys));

      const { startDate } = changed.changed[changedKeys];

      const start = new Date(card.startDate);
      const startHours = start.getHours();

      const end = new Date(card.endDate);
      const endHours = end.getHours();

      const newStart = new Date(startDate);
      newStart.setHours(startHours, 0, 0, 0);

      const newEnd = new Date(startDate);
      newEnd.setHours(endHours, 0, 0, 0);

      let newCard = { 
        ...card,
        startDate: toLocalISOString(newStart),
        endDate: toLocalISOString(newEnd),
        workspaceId: card.taskWorkspace[0]?.workspaceId
      };

      updateCard(newCard);
    }
  }

  function commitChanges(changed) {
    if (changed) {
      const changedKeys = Object.keys(changed.changed);

      const card = data.find((ev) => ev.id === Number(changedKeys));
      let newCard = { ...card, ...changed.changed[changedKeys], workspaceId: card.taskWorkspace[0]?.workspaceId };

      updateCard(newCard);
    }
  }

  const handleCellClick = (startDate) => {
    const start = new Date(startDate);

    if (start.getHours() === 0 && start.getMinutes() === 0) {
      start.setHours(9, 0, 0, 0);
    }

    const end = new Date(start.getTime() + 60 * 60 * 1000);

    setFormValues({
      ...initialFormValues,
      startDate: toDatetimeLocalString(start),
      endDate: toDatetimeLocalString(end),
      estimatedDelivery: toDatetimeLocalString(end)
    })

    setCurrentEvent(null);
    setOpen(true);
  };

  const duplicateEvent = (appointmentData) => {
    const newId = Date.now();
    const duplicated = { ...appointmentData, id: newId };
    setData((prev) => [...prev, duplicated]);
  };

  return (
    <>
      <Tabs
        value={currentView}
        onChange={handleViewChange}
        indicatorColor="primary"
        textColor="primary"
        sx={{ mb: 2 }}
      >
        <Tab label="Diário" value="day" />
        <Tab label="3 Dias" value="3days" />
        <Tab label="Semanal" value="week" />
        <Tab label="Mensal" value="month" />
      </Tabs>
      <Card>
        <CardContent>
          <Scheduler
            data={preparedData}
            locale="pt-BR"
            // height={660}
          >
            <ViewState defaultCurrentDate={new Date()} />
            <EditingState onCommitChanges={currentView === 'week' || currentView === '3days' ? commitChanges : commitChangesCalendar} />
            <IntegratedEditing />
            <SchedulerViews currentView={currentView} handleCellClick={handleCellClick} />

            <Appointments
              appointmentComponent={(props) => (
                <CustomAppointmentAlternative
                  {...props}
                  onAppointmentClick={handleAppointmentClick}
                  onStartTracking={startTracking}
                  onStopTracking={stopTracking}
                />
              )}
            />
            <DragDropProvider onDragEnd={(e) => {}} />
            <Toolbar />
            <DateNavigator />
            <TodayButton  />

            <AppointmentTooltip
              showCloseButton
              visible={tooltipData ? tooltipData.visible : false}
              target={tooltipData ? tooltipData.target : null}
              onVisibilityChange={({ visible, target }) => {
                if (!visible) {
                  setTooltipData({ ...tooltipData, visible: false, target });

                  setTimeout(() => {
                    setTooltipData(null);
                  }, 200);
                } else if (tooltipData) {
                  setTooltipData({ ...tooltipData, visible, target });
                }
              }}
              appointmentMeta={tooltipData ? { target: tooltipData.target, data: tooltipData.data } : {}}
              headerComponent={(headerProps) => (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 1,
                    bgcolor: 'primary.main',
                    color: '#fff',
                  }}
                  {...headerProps}
                >
                  <Typography variant="h6" noWrap>
                    {tooltipData?.data?.title || 'Sem Título'}
                  </Typography>
                  <IconButton onClick={() => {
                      setTooltipData({ ...tooltipData, visible: false })
                    }} sx={{ color: '#fff' }}
                  >
                    <CloseCircleOutlined />
                  </IconButton>
                </Box>
              )}
              contentComponent={(tooltipProps) => (
                <TooltipContent
                  {...tooltipProps}
                  closeTooltip={() => {
                    setTooltipData({ ...tooltipData, visible: false })
                  }}
                  openEditModal={openEditModal}
                  duplicateEvent={duplicateEvent}
                  schedulePartialEvent={handlePartialSchedule}
                />
              )}

              commandButtonComponent={({ id, ...restProps }) => (
                <AppointmentTooltip.CommandButton id={id} {...restProps} />
              )}
            />
            <CurrentTimeIndicator
              updateInterval={60000}
              shadePreviousCells={true}
            />
          </Scheduler>
        </CardContent>
      </Card>
    </>
  );
};

export default CalendarScheduler;
