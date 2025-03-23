import React, { useState } from 'react';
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
  Paper,
  Tab,
  Tabs
} from '@mui/material';

import { useCards } from 'contexts/card/cards';
import { Box } from '@mui/system';
import { initialFormValues } from 'pages/dashboard';
import { toDatetimeLocalString } from './utils/calendarUtils';

import KanbanBoard from '../Kanban/KanbanBoard';
import CustomAppointmentAlternative from './_components/CustomAppointmentAlternative';
import { toLocalISOString } from 'utils/dateUtils';

const CalendarScheduler = (props) => {
  const {
    data, 
    setData,
    setOpen,
    setFormValues,
    setCurrentEvent,
    openEditModal,
    handlePartialSchedule,
    openCreateModal
  } = props;

  const { updateCard } = useCards();
  const now = new Date();

  const [currentView, setCurrentView] = useState('week');

  const filterStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()); 
  const filterEnd = new Date(now.getFullYear(), 11, 31);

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

  const getWeekStart = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const adjustedDay = day === 0 ? 7 : day;
    const diff = d.getDate() - adjustedDay + 1;
    const monday = new Date(d.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  };

  const onWeeklyUpdate = async (cardId, newWeekKey) => {
    const card = data.find((c) => String(c.id) === String(cardId));
    if (!card) return;

    const newWeekStart = new Date(newWeekKey);
    const originalDate = new Date(card.estimatedDelivery);
    const originalOffset = originalDate.getDay() === 0 ? 6 : originalDate.getDay() - 1;
    const newEstimatedDelivery = new Date(newWeekStart);

    newEstimatedDelivery.setDate(newWeekStart.getDate() + originalOffset);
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
  
    // Opcional: atualizar a UI chamando handleGetCards()
    // handleGetCards();
  };

  const startTracking = (eventId) => {
    setData((prevData) =>
      prevData.map((ev) => {
        if (ev.id === eventId) {
          return {
            ...ev,
            tracking: {
              ...ev.tracking,
              trackingStartedAt: new Date().toISOString()
            }
          };
        }
        return ev;
      })
    );
  };

  const stopTracking = (eventId) => {
    setData((prevData) =>
      prevData.map((ev) => {
        if (ev.id === eventId && ev.tracking?.trackingStartedAt) {
          const start = ev.tracking.trackingStartedAt;
          const end = new Date().toISOString();
          const deltaMs = new Date(end) - new Date(start);
          const newHistory = ev.tracking.trackingHistory
            ? [...ev.tracking.trackingHistory, { start, end }]
            : [{ start, end }];
          const prevTotal = ev.tracking.trackingSummary?.totalTrackedTime || 0;
          const prevCount = ev.tracking.trackingSummary?.toggleCount || 0;
          return {
            ...ev,
            tracking: {
              ...ev.tracking,
              trackingStartedAt: null,
              trackingHistory: newHistory,
              trackingSummary: {
                totalTrackedTime: prevTotal + deltaMs,
                toggleCount: prevCount + 1
              }
            }
          };
        }
        return ev;
      })
    );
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


      console.log(startDate);
      

      let newCard = { ...card, startDate: toLocalISOString(newStart), endDate: toLocalISOString(newEnd) };
      updateCard(newCard);
    }
  }
  function commitChanges(changed) {
    if (changed) {
      const changedKeys = Object.keys(changed.changed);

      const card = data.find((ev) => ev.id === Number(changedKeys));
      let newCard = { ...card, ...changed.changed[changedKeys] };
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
        <Tab label="Semanal" value="week" />
        <Tab label="3 Dias" value="3days" />
        <Tab label="Mensal" value="month" />
        <Tab label="Kanban" value="kanban" />
      </Tabs>
      {currentView === 'kanban' ? (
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
      ) : (

        <Scheduler data={data} locale="pt-BR" >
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
          <DragDropProvider onDragEnd={(e) => {console.log({e})}} />
          <Toolbar />
          <DateNavigator />
          <TodayButton  />
          {/* <ViewSwitcher /> */}
          <AppointmentTooltip
            showCloseButton
            visible={tooltipData ? tooltipData.visible : false}
            target={tooltipData ? tooltipData.target : null}
            onVisibilityChange={({ visible, target }) => {
              // Se a tooltip for fechada, limpa o estado
              if (!visible) {
                setTooltipData({ ...tooltipData, visible: false, target });

                setTimeout(() => {
                  setTooltipData(null);
                }, 200);
              } else if (tooltipData) {
                // Atualiza o target caso ele mude
                setTooltipData({ ...tooltipData, visible, target });
              }
            }}
            appointmentMeta={tooltipData ? { target: tooltipData.target, data: tooltipData.data } : {}}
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
      )}
    </>
  );
};

export default CalendarScheduler;
