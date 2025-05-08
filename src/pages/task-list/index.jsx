import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  InputAdornment,

  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Paper,
  CircularProgress,
  Button
} from '@mui/material';
import {
  Search as SearchIcon,

  Add as AddIcon
} from '@mui/icons-material';
import TaskList from '../../components/TaskList';
import { useAuth } from '../../contexts/auth-reducer/auth';
import KanbanService from '../../services/KanbanService';
import { toast } from 'react-toastify';
import ModalEvent from '../../components/third-party/Calendar/_components/ModalEvent';
import { toDatetimeLocalString } from '../../components/third-party/Calendar/utils/calendarUtils';
import { useCards } from '../../contexts/card/cards';
import CustomToast from 'components/third-party/CustomToast/CustomToast';
import WebSocketService from 'services/WebSocketService';

const TaskListPage = () => {
  const { state, isAdmin, isSuperAdmin } = useAuth();
  const { createCard, updateCard, updateCardAssignment } = useCards();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('estimatedDelivery');
  const [openModal, setOpenModal] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [formValues, setFormValues] = useState({
    id: '',
    title: '',
    customData: '',
    comments: '',
    status: 'todo',
    priority: 1,
    startDate: '',
    endDate: '',
    estimatedDelivery: '',
    developmentHours: '',
    scheduled: false,
    isEditing: false
  });
  const [assignedUser, setAssignedUser] = useState(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await KanbanService.getCards();
      
      const processedTasks = response.map(task => ({
        ...task,
        workSessions: task.workSessions || [],
        trackingStartedAt: task.workSessions?.find(session => session.status === 'active')?.startTime || null,
        totalTrackedTime: task.workSessions?.reduce((total, session) => {
          if (session.endTime) {
            const start = new Date(session.startTime);
            const end = new Date(session.endTime);
            return total + Math.round((end - start) / 1000 / 60);
          }
          return total;
        }, 0) || 0
      }));

      setTasks(processedTasks);
    } catch (error) {
      console.error('Erro ao carregar tarefas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleEditTask = (task) => {
    setCurrentTask(task);
    setFormValues({
      ...task,
      startDate: toDatetimeLocalString(new Date(task.startDate)),
      endDate: toDatetimeLocalString(new Date(task.endDate)),
      estimatedDelivery: toDatetimeLocalString(new Date(task.estimatedDelivery)),
      isEditing: true
    });
    setAssignedUser(task.assignedUser?.id || null);
    setOpenModal(true);
  };

  const handleCreateTask = () => {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    setCurrentTask(null);
    setFormValues({
      id: '',
      title: '',
      customData: '',
      comments: '',
      status: 'todo',
      priority: 1,
      startDate: toDatetimeLocalString(now),
      endDate: toDatetimeLocalString(oneHourLater),
      estimatedDelivery: toDatetimeLocalString(oneHourLater),
      developmentHours: '1',
      scheduled: false,
      isEditing: false
    });
    setAssignedUser(null);
    setOpenModal(true);
  };

  const handleTrackTask = async (task) => {
    try {
      const isTracking = task.trackingStartedAt !== null;
      
      const userIdToUse = isAdmin ? task.assignedUser?.id : state.user.id;
      
      if (!userIdToUse) {
        toast.error('Não é possível iniciar o tracking: usuário responsável não definido');
        return;
      }
      
      if (isTracking) {
        await KanbanService.endTracking(task.id, userIdToUse);
      } else {
        await KanbanService.startTracking(task.id, userIdToUse);
      }
      fetchTasks();
    } catch (error) {
      console.error('Erro ao gerenciar tracking:', error);
      toast.error('Erro ao gerenciar tracking');
    }
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentTask(null);
    setAssignedUser(null);
    fetchTasks();
  };

  const handleSaveTask = async () => {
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
      ...currentTask,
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
            card_id: updatedCards.id,
            user_id: assignedUser
          });
        }
      } else {
        delete updatedCards.id;
        const res = await createCard(updatedCards);
        
        if (assignedUser) {
          await updateCardAssignment({
            card_id: res.card.id,
            user_id: assignedUser
          });
        }
      }
      
      handleCloseModal();
    } catch (error) {
      console.error('Erro ao salvar tarefa:', error);
      toast.error('Erro ao salvar tarefa');
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === parseInt(priorityFilter);
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case 'estimatedDelivery':
        return new Date(a.estimatedDelivery) - new Date(b.estimatedDelivery);
      case 'priority':
        return b.priority - a.priority;
      case 'title':
        return a.title.localeCompare(b.title);
      case 'totalTrackedTime':
        return b.totalTrackedTime - a.totalTrackedTime;
      case 'startDate':
        return new Date(a.startDate) - new Date(b.startDate);
      default:
        return 0;
    }
  });

  useEffect(() => {
    const handleGeneralNotification = (card) => {
      toast.info(<CustomToast card={card} />, {
        stacked: true,
        icon: false,
        autoClose: 5000,
      });
      fetchTasks();
    };

    const handleGeneralAdmin = (card) => {
      // TODO: Verificar se é necessário abrir o modal
      setOpenModal(false);
      fetchTasks();
    };
    try {
      if (isAdmin || isSuperAdmin) {
        WebSocketService.connect('admin', {
          role: 'task-notification'
        }, handleGeneralAdmin);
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
      WebSocketService.disconnect('geral', {role: 'task-notification'});
      WebSocketService.disconnect('geral-user', {role: 'task-notification'});
    };
  }, []);
  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" gutterBottom>
            Lista de Tarefas
          </Typography>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleCreateTask}
          >
            Nova Tarefa
          </Button>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Buscar tarefas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="all">Todos</MenuItem>
                  <MenuItem value="todo">Pendente</MenuItem>
                  <MenuItem value="in_progress">Em Andamento</MenuItem>
                  <MenuItem value="done">Concluído</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Prioridade</InputLabel>
                <Select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  label="Prioridade"
                >
                  <MenuItem value="all">Todas</MenuItem>
                  <MenuItem value="1">Alta</MenuItem>
                  <MenuItem value="2">Média</MenuItem>
                  <MenuItem value="3">Baixa</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <FormControl fullWidth>
                <InputLabel>Ordenar por</InputLabel>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  label="Ordenar por"
                >
                  <MenuItem value="estimatedDelivery">Data de Entrega</MenuItem>
                  <MenuItem value="priority">Prioridade</MenuItem>
                  <MenuItem value="title">Título</MenuItem>
                  <MenuItem value="totalTrackedTime">Tempo Total</MenuItem>
                  <MenuItem value="startDate">Data de Início</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TaskList
            tasks={sortedTasks}
            onEditTask={handleEditTask}
            onFetchTasks={fetchTasks}
            isAdmin={isAdmin}
          />
        )}
      </Box>

      <ModalEvent
        open={openModal}
        onClose={handleCloseModal}
        currentEvent={currentTask}
        formValues={formValues}
        setFormValues={setFormValues}
        handleSave={handleSaveTask}
      />
    </Container>
  );
};

export default TaskListPage; 