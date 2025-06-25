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
  CurrentTimeIndicator
} from '@devexpress/dx-react-scheduler-material-ui';

import {
  Toolbar,
} from '@devexpress/dx-react-scheduler-material-ui';

import {
  IconButton,
  Typography,
  FormControl,
  Select,
  MenuItem,
  Button,
  Box,
  Popover
} from '@mui/material';

import { useCards } from 'contexts/card/cards';
import { useAuth } from 'contexts/auth-reducer/auth';
import { initialFormValues } from 'pages/calendar';
import { toDatetimeLocalString } from './utils/calendarUtils';

import CustomAppointmentAlternative from './_components/CustomAppointmentAlternative';
import { toLocalISOString } from 'utils/dateUtils';
import { CloseCircleOutlined } from '@ant-design/icons';
import KanbanService from 'services/KanbanService';
import UserService from 'services/UserService';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

const formatDate = (date) => {
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const dia = String(date.getDate()).padStart(2, '0');
  const mes = meses[date.getMonth()];
  const ano = date.getFullYear();
  const diaSemana = diasSemana[date.getDay()];
  return {
    completo: `${dia} ${mes} ${ano}`,
    diaSemana
  };
};

const ViewToggle = ({
  currentView,
  setCurrentView,
  currentDate,
  setCurrentDate
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [calendarDate, setCalendarDate] = useState(new Date(currentDate));
  const date = new Date(currentDate);

  // Lógica para label
  let label = '';
  if (currentView === 'month') {
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    label = `${meses[date.getMonth()]} ${date.getFullYear()}`;
  } else if (currentView === 'week') {
    // Encontra segunda-feira
    const first = new Date(date);
    const dayOfWeek = first.getDay();
    const diff = first.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    first.setDate(diff);

    // Encontra domingo
    const last = new Date(first);
    last.setDate(first.getDate() + 6);

    // Formata as datas
    const firstDay = String(first.getDate()).padStart(2, '0');
    const firstMonth = String(first.getMonth() + 1).padStart(2, '0');
    const lastDay = String(last.getDate()).padStart(2, '0');
    const lastMonth = String(last.getMonth() + 1).padStart(2, '0');

    label = `${firstDay}/${firstMonth}/${first.getFullYear()} - ${lastDay}/${lastMonth}/${last.getFullYear()}`;
  } else {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const diaSemana = diasSemana[date.getDay()];
    
    label = `${day}/${month}/${date.getFullYear()} - ${diaSemana}`;
  }

  const handlePrev = () => {
    const prev = new Date(date);
    if (currentView === 'month') {
      prev.setMonth(prev.getMonth() - 1);
    } else if (currentView === 'week') {
      prev.setDate(prev.getDate() - 7);
    } else {
      prev.setDate(prev.getDate() - 1);
    }
    setCurrentDate(prev);
  };

  const handleNext = () => {
    const next = new Date(date);
    if (currentView === 'month') {
      next.setMonth(next.getMonth() + 1);
    } else if (currentView === 'week') {
      next.setDate(next.getDate() + 7);
    } else {
      next.setDate(next.getDate() + 1);
    }
    setCurrentDate(next);
  };

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    setCalendarDate(new Date(currentDate));
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const handleDateSelect = (day) => {
    const selectedDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), day);
    setCurrentDate(selectedDate);
    handleClose();
  };

  const handleMonthChange = (increment) => {
    const newDate = new Date(calendarDate);
    newDate.setMonth(newDate.getMonth() + increment);
    setCalendarDate(newDate);
  };

  const renderCalendar = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<Box key={`empty-${i}`} sx={{ width: 36, height: 36 }} />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected = 
        day === calendarDate.getDate() && 
        month === calendarDate.getMonth() && 
        year === calendarDate.getFullYear();

      days.push(
        <Button
          key={day}
          onClick={() => handleDateSelect(day)}
          sx={{
            minWidth: 36,
            width: 36,
            height: 36,
            p: 0,
            borderRadius: '50%',
            ...(isSelected && {
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': {
                bgcolor: 'primary.dark',
              },
            }),
          }}
        >
          {day}
        </Button>
      );
    }

    return (
      <Box sx={{ p: 2, width: 300 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <IconButton onClick={() => handleMonthChange(-1)} size="small">
            <ChevronLeftIcon />
          </IconButton>
          <Typography>
            {`${meses[month]} ${year}`}
          </Typography>
          <IconButton onClick={() => handleMonthChange(1)} size="small">
            <ChevronRightIcon />
          </IconButton>
        </Box>
        <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={0.5} mb={1}>
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day) => (
            <Typography
              key={day}
              align="center"
              sx={{ fontSize: '0.75rem', fontWeight: 'bold' }}
            >
              {day}
            </Typography>
          ))}
        </Box>
        <Box display="grid" gridTemplateColumns="repeat(7, 1fr)" gap={0.5}>
          {days}
        </Box>
      </Box>
    );
  };

  return (
    <Box display="flex" alignItems="center">
      <IconButton onClick={handlePrev}>
        <ChevronLeftIcon />
      </IconButton>

      <Button
        variant="outlined"
        sx={{ mx: 2, minWidth: 200, fontWeight: 'bold' }}
        onClick={handleOpen}
        startIcon={<CalendarMonthIcon />}
      >
        {label}
      </Button>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        {renderCalendar()}
      </Popover>

      <IconButton onClick={handleNext}>
        <ChevronRightIcon />
      </IconButton>

      <FormControl sx={{ minWidth: 120, ml: 2 }}>
        <Select
          value={currentView}
          onChange={e => setCurrentView(e.target.value)}
          size="small"
        >
          <MenuItem value="day">Diário</MenuItem>
          <MenuItem value="week">Semanal</MenuItem>
          <MenuItem value="month">Mensal</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
};

const CustomToolbar = ({ aumentarDetalhe, diminuirDetalhe, cellDuration, currentView, setCurrentView, currentDate, setCurrentDate, ...restProps }) => (
  <Toolbar.Root {...restProps}>
    <Box display={'flex'} alignItems={'center'}>
      <Button 
        onClick={diminuirDetalhe} 
        size="small" 
        variant="outlined" 
        sx={{ minWidth: 32, mx: 1 }}
      >
        -
      </Button>
      <Button 
        onClick={aumentarDetalhe} 
        size="small" 
        variant="outlined" 
        sx={{ minWidth: 32, mx: 1 }}
      >
        +
      </Button>
      <span style={{ marginRight: 16, color: 'inherit' }}>{cellDuration} min</span>
      <ViewToggle
        currentView={currentView}
        setCurrentView={setCurrentView}
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
      />
    </Box>
  </Toolbar.Root>
);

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
  const [currentDate, setCurrentDate] = useState(new Date());

  const [tooltipData, setTooltipData] = useState(null);

  const [trackingStates, setTrackingStates] = useState({});

  const [cellDuration, setCellDuration] = useState(15);

  const focusCellShaded = () => {
    const cellShadedElements = document.getElementsByClassName('Cell-shadedPart');
    if (cellShadedElements.length > 0) {
      const element = cellShadedElements[0];
      element.focus();
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center',
        inline: 'center'
      });
    }
  };
  
  const aumentarDetalhe = () => {
    switch (cellDuration) {
      case 15:
        setCellDuration(30);
        break;
      case 30:
        setCellDuration(45);
        break;
      case 45:
        setCellDuration(60);
        break;
      case 60:
        setCellDuration(120);
        break;
      default:
        setCellDuration(cellDuration);
    }
    setTimeout(() => {
      focusCellShaded();
    }, 100);
  };
  const diminuirDetalhe = () => {
    switch (cellDuration) {
      case 15:
        setCellDuration(15);
        break;
      case 30:
        setCellDuration(15);
        break;
      case 45:
        setCellDuration(30);
        break;
      case 60:
        setCellDuration(45);
        break;
      case 120:
        setCellDuration(60);
        break;
      default:
    }
    setTimeout(() => {
      focusCellShaded();
    }, 100);
  };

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
      scheduled: true,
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

  // const handleUserChange = (event) => {
  //   const userId = event.target.value;
  //   setSelectedUser(userId);
  // };

  // const handleFetchAll = () => {
  //   setSelectedUser(null);
  // };

  // const fetchUsers = async () => {
  //   try {
  //     const res = await UserService.getUsers();
  //     setUsers(res);
  //   } catch (error) {
  //     console.error('Erro ao buscar usuários:', error);
  //   }
  // };

  // useEffect(() => {
  //   fetchUsers();
  // }, []);


  useEffect(() => {
    focusCellShaded();
  }, []);

  const handleAppointmentClick = (appointmentData, target) => {
    setTooltipData({
      visible: true,
      target,
      data: appointmentData,
    });
  };

  return (
    <>
      <Box display={'flex'} justifyContent={'space-between'}>


        {/* <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel id="user-select-label">Filtrar por Usuário</InputLabel>
              <Select
                labelId="user-select-label"
                value={selectedUser || ''}
                onChange={handleUserChange}
                label="Filtrar por Usuário"
              >
                <MenuItem value="">
                  <em>Todos os usuários</em>
                </MenuItem>
                {users.map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.username}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <Button
              variant="outlined" 
              onClick={handleFetchAll}
            >
              Buscar Todos
            </Button>
          </Box>
        </Box> */}
      </Box>


      <Box 
        overflow={'auto'} 
        sx={{ 
          height: 'calc(100vh - 270px)',
          position: 'relative',
          '& .MainContainer': {
            height: '100%',
            position: 'relative',
            minHeight: '100%'
          },
          '& .Content': {
            height: '100%',
            position: 'relative'
          }
        }}
      >
        <Box className="MainContainer">
          <Box className="Content">
            <Scheduler
              data={preparedData}
              locale="pt-BR"
              firstDayOfWeek={0}
              height="auto"
              scrollingStrategy={{
                topBoundary: 100,
                bottomBoundary: 150,
                scrollSpeed: 40
              }}
            >
              <ViewState
                currentDate={currentDate}
                onCurrentDateChange={setCurrentDate}
                currentView={currentView}
                onCurrentViewChange={setCurrentView}
              />
              <EditingState onCommitChanges={commitChanges} />
              <IntegratedEditing />
              <SchedulerViews currentView={currentView} handleCellClick={handleCellClick} cellDuration={cellDuration} />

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
              <Toolbar
                rootComponent={(props) => (
                  <CustomToolbar
                    {...props}
                    cellDuration={cellDuration}
                    aumentarDetalhe={aumentarDetalhe}
                    diminuirDetalhe={diminuirDetalhe}
                    currentView={currentView}
                    setCurrentView={setCurrentView}
                    currentDate={currentDate}
                    setCurrentDate={setCurrentDate}
                  />
                )}
              />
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
                shadePreviousCells={false}
              />
            </Scheduler>
          </Box>
        </Box>
      </Box>

    </>
  );
};

export default CalendarScheduler;
