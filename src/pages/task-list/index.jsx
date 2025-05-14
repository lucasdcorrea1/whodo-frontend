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
  Button,
  IconButton,
  Avatar,
  Tooltip,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  Search as SearchIcon,

  Add as AddIcon,
  ChevronRight,
  Edit,
  ExpandMore
} from '@mui/icons-material';
import TaskList from '../../components/TaskList';
import { useAuth } from '../../contexts/auth-reducer/auth';
import KanbanService, { buildTaskTree } from '../../services/KanbanService';
import { toast } from 'react-toastify';
import ModalEvent from '../../components/third-party/Calendar/_components/ModalEvent';
import { toDatetimeLocalString } from '../../components/third-party/Calendar/utils/calendarUtils';
import { useCards } from '../../contexts/card/cards';
import CustomToast from 'components/third-party/CustomToast/CustomToast';
import WebSocketService from 'services/WebSocketService';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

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
  const [showArchived, setShowArchived] = useState(false);
  const [trackingStates, setTrackingStates] = useState({});
  const [loadingCards, setLoadingCards] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [activeSessions, setActiveSessions] = useState([]);

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await KanbanService.getCards(searchTerm, showArchived);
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
  }, [searchTerm, showArchived]);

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
            task_id: updatedCards.id,
            user_id: assignedUser
          });
        }
      } else {
        delete updatedCards.id;
        const res = await createCard(updatedCards);
        
        if (assignedUser) {
          await updateCardAssignment({
            task_id: res.card.id,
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

  const handleStartTracking = async (task) => {
    try {
      await handleTrackTask(task);
      fetchTasks();
    } catch (error) {
      console.error('Erro ao iniciar tracking:', error);
      toast.error('Erro ao iniciar tracking');
    }
  };

  const handleEndTracking = async (task) => {
    try {
      await handleTrackTask(task);
      fetchTasks();
    } catch (error) {
      console.error('Erro ao parar tracking:', error);
      toast.error('Erro ao parar tracking');
    }
  };

  const handleMenuOpen = (event, task) => {
    setAnchorEl(event.currentTarget);
    setSelectedTaskId(task.id);
    setActiveSessions(task.workSessions.filter(ws => ws.status === 'active'));
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTaskId(null);
    setActiveSessions([]);
  };

  const handleStopUserTracking = async (taskId, userId) => {
    try {
      await KanbanService.endTracking(taskId, userId);
      fetchTasks();
    } catch (error) {
      console.error('Erro ao parar sessão:', error);
      toast.error('Erro ao parar sessão');
    }
  };

  const formatDateTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleString();
  };

  const getInitials = (name) => {
    if (!name) return '';
    const parts = name.split(' ');
    return parts.map(part => part.charAt(0)).join('');
  };

  const treeTasks = buildTaskTree(sortedTasks);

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
            <Grid item xs={12} md={2}>
              <Button
                variant={showArchived ? 'contained' : 'outlined'}
                color={showArchived ? 'warning' : 'inherit'}
                onClick={() => setShowArchived((prev) => !prev)}
                sx={{ height: '100%', width: '100%' }}
              >
                {showArchived ? 'Ocultar Arquivados' : 'Mostrar Arquivados'}
              </Button>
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
          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.default', border: '1px solid #e0e0e0', mt: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Tarefa</TableCell>
                  <TableCell align="center">Prioridade</TableCell>
                  <TableCell align="center">Entrega</TableCell>
                  <TableCell align="center">Responsáveis</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {treeTasks.map(task => (
                  <TaskTreeRow
                    key={task.id}
                    task={task}
                    onEditTask={handleEditTask}
                    onFetchTasks={fetchTasks}
                    trackingStates={trackingStates}
                    loadingCards={loadingCards}
                    handleStartTracking={handleStartTracking}
                    handleEndTracking={handleEndTracking}
                    isAdmin={isAdmin}
                    anchorEl={anchorEl}
                    selectedTaskId={selectedTaskId}
                    handleMenuOpen={handleMenuOpen}
                    handleMenuClose={handleMenuClose}
                    activeSessions={activeSessions}
                    handleStopUserTracking={handleStopUserTracking}
                    formatDateTime={formatDateTime}
                    getInitials={getInitials}
                    deepPurple={['#e53935', '#d32f2f', '#c62828', '#b71c1c', '#f44336']}
                    showArchived={showArchived}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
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

function TaskTreeRow({ task, onEditTask, onFetchTasks, level = 0, trackingStates, loadingCards, handleStartTracking, handleEndTracking, isAdmin, anchorEl, selectedTaskId, handleMenuOpen, handleMenuClose, activeSessions, handleStopUserTracking, formatDateTime, getInitials, deepPurple, showArchived }) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = task.children && task.children.length > 0;
  return (
    <>
      <TableRow sx={{ bgcolor: level % 2 === 0 ? 'background.paper' : 'background.default' }}>
        <TableCell sx={{ pl: 2 + level * 4, borderBottom: 'none' }}>
          {hasChildren && (
            <IconButton size="small" onClick={() => setExpanded(e => !e)}>
              {expanded ? <ExpandMoreIcon /> : <ChevronRight />}
            </IconButton>
          )}
          <Chip label={task.status === 'done' ? 'Concluído' : task.status === 'in_progress' ? 'Em Progresso' : 'A Fazer'} size="small" color={task.status === 'done' ? 'success' : task.status === 'in_progress' ? 'primary' : 'default'} sx={{ ml: hasChildren ? 1 : 0 }} />
          <Typography variant="subtitle1" fontWeight={600} component="span" sx={{ ml: 1 }}>{task.title}</Typography>
          {showArchived && (task.deletedAt || task.deleted_at) && (
            <Chip label={`Excluído em: ${formatDateTime(task.deletedAt || task.deleted_at)}`} color="warning" size="small" sx={{ ml: 2 }} />
          )}
        </TableCell>
        <TableCell align="center">{task.priority}</TableCell>
        <TableCell align="center">{task.estimatedDelivery ? formatDateTime(task.estimatedDelivery) : '-'}</TableCell>
        <TableCell align="center">
          {Array.isArray(task?.assignedUsers) && task.assignedUsers.length > 0 ? (
            <Box display="flex" alignItems="center" gap={-0.5}>
              {task.assignedUsers.map((au, idx) => (
                <Tooltip key={au.user?.id || idx} title={au.user?.username || 'Usuário'}>
                  <Avatar
                    src={au.user?.profile?.image_profile}
                    sx={{ width: 24, height: 24, fontSize: '0.75rem', bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[0], border: '2px solid #fff', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', ml: idx === 0 ? 0 : -1 }}
                  >
                    {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                  </Avatar>
                </Tooltip>
              ))}
            </Box>
          ) : '-'}
        </TableCell>
        <TableCell align="right">
          <Tooltip title="Editar tarefa">
            <IconButton variant="outlined" size="small" onClick={() => onEditTask(task)}>
              <Edit />
            </IconButton>
          </Tooltip>
        </TableCell>
      </TableRow>
      {hasChildren && expanded && task.children.map(child => (
        <TaskTreeRow
          key={child.id}
          task={child}
          onEditTask={onEditTask}
          onFetchTasks={onFetchTasks}
          level={level + 1}
          trackingStates={trackingStates}
          loadingCards={loadingCards}
          handleStartTracking={handleStartTracking}
          handleEndTracking={handleEndTracking}
          isAdmin={isAdmin}
          anchorEl={anchorEl}
          selectedTaskId={selectedTaskId}
          handleMenuOpen={handleMenuOpen}
          handleMenuClose={handleMenuClose}
          activeSessions={activeSessions}
          handleStopUserTracking={handleStopUserTracking}
          formatDateTime={formatDateTime}
          getInitials={getInitials}
          deepPurple={deepPurple}
          showArchived={showArchived}
        />
      ))}
    </>
  );
}

export default TaskListPage; 