import React, { useEffect, useState } from 'react';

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
  const userId = authState.user?.id;

  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);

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
    // setLoadingHistory(true);

    // try {
    //   const res = await KanbanService.fetchAllTrackingHistory(userId);
    
    //   if (!res.ok) {
    //     throw new Error('Erro ao buscar histórico');
    //   }
      
    //   setHistory(res);
    // } catch (error) {
    //   console.error('Erro ao buscar histórico:', error);
    //   toast.error('Erro ao buscar histórico de rastreio', {
    //     icon: false,
    //     stacked: true,
    //     autoClose: 5000
    //   });
    // } finally {
    //   setLoadingHistory(false);
    // }
  };

  const fetchUsers = async () => {
    try {
      console.log('Fetching users...');
      
      const res = await UserService.getUsers();

      setUsers(res);
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
    }
  };

  const handleUserChange = (event) => {
    const userId = event.target.value;
    setSelectedUser(userId);
    fetchHistory(userId);
  };

  const handleFetchAll = () => {
    setSelectedUser(null);
    fetchHistory();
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

  const handleGetCards = () => {
    fetchCards(currentCompany?.id);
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
    fetchUsers();
    fetchHistory();
  }, []);

  return (
    <>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Button
            variant="contained"
            onClick={handleCreate}
          >
            Criar Evento
          </Button>
          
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
              disabled={loadingHistory}
            >
              Buscar Todos
            </Button>
          </Box>
        </Box>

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

        {/* <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Histórico de Rastreio
          </Typography>
          
          {loadingHistory ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
              <CircularProgress />
            </Box>
          ) : history.length === 0 ? (
            <Alert severity="info">Nenhum registro de rastreio encontrado</Alert>
          ) : (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Usuário</TableCell>
                    <TableCell>Início</TableCell>
                    <TableCell>Fim</TableCell>
                    <TableCell>Duração</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.user?.username || 'N/A'}</TableCell>
                      <TableCell>{new Date(item.startTime).toLocaleString()}</TableCell>
                      <TableCell>{item.endTime ? new Date(item.endTime).toLocaleString() : 'Em andamento'}</TableCell>
                      <TableCell>{Math.floor(item.totalTimeMinutes / 60)}h {Math.round(item.totalTimeMinutes % 60)}m</TableCell>
                      <TableCell>
                        <Chip 
                          label={item.status === 'active' ? 'Em andamento' : 'Concluído'} 
                          color={item.status === 'active' ? 'primary' : 'default'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box> */}
      {/* </Paper> */}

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
