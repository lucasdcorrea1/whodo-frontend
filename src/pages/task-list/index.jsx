import React, { useState, useEffect, useMemo } from 'react';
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
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  ChevronRight,
  Edit,
  ExpandMore,
  AccountTree as AccountTreeIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import TaskList from '../../components/TaskList';
import { useAuth } from '../../contexts/auth-reducer/auth';
import KanbanService, { buildTaskTree } from '../../services/KanbanService';
import { toast } from 'react-toastify';
import ModalEvent from '../../components/third-party/Calendar/_components/ModalEvent.jsx';
import { toDatetimeLocalString } from '../../components/third-party/Calendar/utils/calendarUtils';
import { useCards } from '../../contexts/card/cards';
import CustomToast from 'components/third-party/CustomToast/CustomToast';
import WebSocketService from 'services/WebSocketService';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useSortedTasks } from 'hooks/useSortedTasks';
import SortControl from 'components/common/SortControl';

// Opções de tipo de task
const taskTypeOptions = [
  { value: 'epic', label: 'Épico', icon: '🎯', color: '#9c27b0' },
  { value: 'story', label: 'História', icon: '📖', color: '#2196f3' },
  { value: 'task', label: 'Tarefa', icon: '✅', color: '#4caf50' },
  { value: 'bug', label: 'Bug', icon: '🐛', color: '#f44336' },
  { value: 'subtask', label: 'Sub-tarefa', icon: '📋', color: '#ff9800' }
];

const TaskListPage = () => {
  const { state, isAdmin, isSuperAdmin } = useAuth();
  const { createCard, updateCard, updateCardAssignment } = useCards();

  // Função para obter informações do tipo de task
  const getTaskTypeInfo = (taskType) => {
    const type = taskTypeOptions.find(t => t.value === taskType);
    return type || { value: 'task', label: 'Tarefa', icon: '✅', color: '#4caf50' };
  };

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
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
  const [openSimpleModal, setOpenSimpleModal] = useState(false);
  const [parentTaskForChild, setParentTaskForChild] = useState(null);
  const [simpleFormValues, setSimpleFormValues] = useState({
    title: '',
    priority: 2,
    status: 'todo'
  });

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await KanbanService.getCards(searchTerm, showArchived, null);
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

  const handleOpenRelatedCard = async (relatedCard) => {
    if (relatedCard) {
      let fullCard = tasks.find(task => String(task.id) === String(relatedCard.id));
      
      if (!fullCard) {
        try {
          fullCard = await KanbanService.getCardById(relatedCard.id);
        } catch (error) {
          console.error('Erro ao buscar card na API:', error);
        }
      }
      
      if (fullCard) {
        setCurrentTask(fullCard);
        setFormValues({
          ...fullCard,
          startDate: fullCard.startDate ? toDatetimeLocalString(new Date(fullCard.startDate)) : '',
          endDate: fullCard.endDate ? toDatetimeLocalString(new Date(fullCard.endDate)) : '',
          estimatedDelivery: fullCard.estimatedDelivery ? toDatetimeLocalString(new Date(fullCard.estimatedDelivery)) : '',
          isEditing: true,
        });
        setAssignedUser(fullCard.assignedUser?.id || null);
      } else {
        setCurrentTask(relatedCard);
        setFormValues({
          ...relatedCard,
          startDate: relatedCard.startDate ? toDatetimeLocalString(new Date(relatedCard.startDate)) : '',
          endDate: relatedCard.endDate ? toDatetimeLocalString(new Date(relatedCard.endDate)) : '',
          estimatedDelivery: relatedCard.estimatedDelivery ? toDatetimeLocalString(new Date(relatedCard.estimatedDelivery)) : '',
          isEditing: true,
        });
        setAssignedUser(relatedCard.assignedUser?.id || null);
      }
      setOpenModal(true);
    }
  };

  const handleUpdateCurrentTask = (updatedCard) => {
    setCurrentTask(updatedCard);
    
    setTasks(prevTasks => 
      prevTasks.map(task => 
        String(task.id) === String(updatedCard.id) ? updatedCard : task
      )
    );
  };

  const getInitials = (name) => {
    if (!name) return '';
    const parts = name.split(' ');
    return parts.map(part => part.charAt(0)).join('');
  };

  // Função para verificar se o usuário tem acesso à tarefa
  const userHasAccessToTask = (task, userId) => {
    // Admin sempre tem acesso
    if (isAdmin || isSuperAdmin) return true;
    
    // Verifica se o usuário está atribuído diretamente à tarefa
    const isDirectlyAssigned = task.assignedUsers?.some(au => {
      // Converter ambos para string para garantir comparação correta
      const assignedUserId = String(au.user?.id);
      const currentUserId = String(userId);
      return assignedUserId === currentUserId;
    });
    
    return isDirectlyAssigned;
  };

  // Função para incluir tarefas pai necessárias
  const getTasksWithRequiredParents = (tasks, userId) => {
    const taskMap = new Map();
    const requiredTaskIds = new Set();
    const parentTaskIds = new Set(); // Separar pais que são apenas contexto
    
    // Mapear todas as tarefas por ID
    tasks.forEach(task => {
      taskMap.set(task.id, task);
    });
    
    // Primeiro, identificar tarefas que o usuário tem acesso direto
    tasks.forEach(task => {
      if (userHasAccessToTask(task, userId)) {
        requiredTaskIds.add(task.id);
        
        // Se a tarefa tem pai, incluir o pai como contexto
        if (task.relationships?.parentTask) {
          const parentId = task.relationships.parentTask.id;
          parentTaskIds.add(parentId);
          
          // Buscar o pai completo na lista de tarefas ou criar um objeto básico
          let parentTask = tasks.find(t => t.id === parentId);
          if (!parentTask) {
            // Se o pai não está na lista, criar um objeto básico com os dados do relacionamento
            parentTask = {
              ...task.relationships.parentTask,
              assignedUsers: task.relationships.parentTask.assignedUsers || [],
              relationships: { 
                childTasks: [{ id: task.id, title: task.title }], // Incluir referência para a tarefa filha
                parentTask: null
              },
              // Marcar como tarefa de contexto (não diretamente atribuída)
              _isContextTask: true
            };
          } else {
            // Marcar tarefa pai existente como contexto se não está diretamente atribuída
            if (!userHasAccessToTask(parentTask, userId)) {
              parentTask._isContextTask = true;
            }
            // Garantir que a tarefa filha está na lista de childTasks do pai
            if (!parentTask.relationships) {
              parentTask.relationships = { childTasks: [], parentTask: null };
            }
            if (!parentTask.relationships.childTasks) {
              parentTask.relationships.childTasks = [];
            }
            // Adicionar a tarefa filha se não estiver na lista
            if (!parentTask.relationships.childTasks.some(child => child.id === task.id)) {
              parentTask.relationships.childTasks.push({ id: task.id, title: task.title });
            }
          }
          taskMap.set(parentId, parentTask);
        }
      }
    });
    
    // Incluir todas as tarefas necessárias (diretas + contexto)
    const allRequiredIds = new Set([...requiredTaskIds, ...parentTaskIds]);
    
    const result = Array.from(allRequiredIds).map(id => taskMap.get(id)).filter(Boolean);
    
    // Retornar apenas as tarefas necessárias
    return result;
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === parseInt(priorityFilter);
    const matchesType = typeFilter === 'all' || task.taskType === typeFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesType;
  });

  // Aplicar filtro de acesso do usuário após os filtros básicos
  const accessFilteredTasks = isAdmin || isSuperAdmin 
    ? filteredTasks 
    : getTasksWithRequiredParents(filteredTasks, state.user?.id);

  // Usar o hook de ordenação com configuração personalizada baseada no sortBy
  const customSortConfig = useMemo(() => {
    return { sortBy, order: 'asc' };
  }, [sortBy]);

  // Garantir que sempre passamos um array válido para o hook
  const tasksToSort = Array.isArray(accessFilteredTasks) ? accessFilteredTasks : [];
  const sortedTasks = useSortedTasks(tasksToSort, 'taskList', customSortConfig);

  // Construir árvore de tarefas com os dados já ordenados
  const treeTasks = buildTaskTree(sortedTasks);

  useEffect(() => {
    const handleGeneralNotification = (card) => {
      // toast.info(<CustomToast card={card} />, {
      //   stacked: true,
      //   icon: false,
      //   autoClose: 5000,
      // });
      fetchTasks();
    };

    const handleGeneralAdmin = (card) => {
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

  const handleCreateChildTask = (parentTask) => {
    setParentTaskForChild(parentTask);
    setSimpleFormValues({
      title: '',
      priority: parentTask.priority || 2,
      status: 'todo'
    });
    setOpenSimpleModal(true);
  };

  const handleCloseSimpleModal = () => {
    setOpenSimpleModal(false);
    setParentTaskForChild(null);
    setSimpleFormValues({
      title: '',
      priority: 2,
      status: 'todo'
    });
  };

  const handleSaveSimpleTask = async () => {
    if (!simpleFormValues.title.trim()) {
      toast.error('O título da tarefa é obrigatório');
      return;
    }

    try {
      const parentTask = parentTaskForChild;
      const now = new Date();
      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
      
      let estimatedDelivery = oneHourLater;
      if (parentTask.estimatedDelivery) {
        const parentDelivery = new Date(parentTask.estimatedDelivery);
        estimatedDelivery = new Date(parentDelivery.getTime() - 24 * 60 * 60 * 1000);
        if (estimatedDelivery < now) {
          estimatedDelivery = parentDelivery;
        }
      }

      const newTask = {
        title: simpleFormValues.title,
        customData: '',
        comments: '',
        status: simpleFormValues.status,
        priority: simpleFormValues.priority,
        startDate: now,
        endDate: oneHourLater,
        estimatedDelivery: estimatedDelivery.toISOString(),
        developmentHours: 1,
        scheduled: false,
        companyId: parentTask.companyId,
        parentTaskId: parentTask.id,
        userId: parentTask.assignedUser?.id || null,
        imageUrl: ""
      };

      const res = await createCard(newTask);

      await KanbanService.addRelatedTask(parentTask.id, res.id);

      toast.success('Tarefa filha criada com sucesso!');
      handleCloseSimpleModal();
      fetchTasks();
    } catch (error) {
      console.error('Erro ao criar tarefa filha:', error);
      toast.error('Erro ao criar tarefa filha');
    }
  };

  const formatDateTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleString();
  };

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
            <Grid item xs={12} md={2}>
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
                <InputLabel>Tipo</InputLabel>
                <Select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  label="Tipo"
                >
                  <MenuItem value="all">Todos</MenuItem>
                  {taskTypeOptions.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography component="span" sx={{ fontSize: '1rem' }}>
                          {type.icon}
                        </Typography>
                        {type.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <SortControl
                viewType="taskList"
                sortBy={sortBy}
                onSortChange={setSortBy}
                size="small"
                showLabel={true}
                sx={{ width: '100%' }}
              />
            </Grid>
          </Grid>
        </Paper>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'background.default', border: '1px solid #e0e0e0', mt: 2, borderRadius: 2 }}>
            <Table size="small" sx={{ '& .MuiTableCell-root': { borderBottom: '1px solid #f0f0f0' } }}>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '0.875rem', py: 2 }}>
                    Tarefa
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '0.875rem', py: 2, width: '80px' }}>
                    Tipo
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '0.875rem', py: 2 }}>
                    Status
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '0.875rem', py: 2 }}>
                    Prioridade
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '0.875rem', py: 2 }}>
                    Entrega
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '0.875rem', py: 2 }}>
                    Responsáveis
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 'bold', color: 'text.secondary', fontSize: '0.875rem', py: 2 }}>
                    Ações
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {treeTasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography variant="body1" color="text.secondary">
                        Nenhuma tarefa encontrada
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  treeTasks.map((task, index) => (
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
                      deepPurple={['#e53935', '#d32f2f', '#c62828', '#b71c1c', '#f44336']}
                      showArchived={showArchived}
                      onCreateChildTask={handleCreateChildTask}
                      parentIndex={index}
                      getTaskTypeInfo={getTaskTypeInfo}
                    />
                  ))
                )}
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
        onOpenRelatedCard={handleOpenRelatedCard}
        onUpdateCurrentEvent={handleUpdateCurrentTask}
      />

      <Dialog 
        open={openSimpleModal} 
        onClose={handleCloseSimpleModal}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Criar Tarefa Filha
          {parentTaskForChild && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Pai: {parentTaskForChild.title}
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Título da Tarefa"
              value={simpleFormValues.title}
              onChange={(e) => setSimpleFormValues(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Digite o título da nova tarefa..."
              autoFocus
              sx={{ mb: 3 }}
            />
            
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={simpleFormValues.status}
                    onChange={(e) => setSimpleFormValues(prev => ({ ...prev, status: e.target.value }))}
                    label="Status"
                  >
                    <MenuItem value="todo">A Fazer</MenuItem>
                    <MenuItem value="in-progress">Em Progresso</MenuItem>
                    <MenuItem value="done">Concluído</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Prioridade</InputLabel>
                  <Select
                    value={simpleFormValues.priority}
                    onChange={(e) => setSimpleFormValues(prev => ({ ...prev, priority: parseInt(e.target.value) }))}
                    label="Prioridade"
                  >
                    <MenuItem value={1}>Alta</MenuItem>
                    <MenuItem value={2}>Média</MenuItem>
                    <MenuItem value={3}>Baixa</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {parentTaskForChild && (
              <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  <strong>Configurações automáticas:</strong>
                </Typography>
                <Typography variant="caption" display="block">
                  • Data de início: Hoje ({new Date().toLocaleDateString()})
                </Typography>
                <Typography variant="caption" display="block">
                  • Responsável: {parentTaskForChild.assignedUser?.username || 'Mesmo do pai'}
                </Typography>
                <Typography variant="caption" display="block">
                  • Data de entrega: {parentTaskForChild.estimatedDelivery ? 
                    `1 dia antes do pai (${new Date(new Date(parentTaskForChild.estimatedDelivery).getTime() - 24 * 60 * 60 * 1000).toLocaleDateString()})` : 
                    'Hoje + 1 hora'
                  }
                </Typography>
                <Typography variant="caption" display="block">
                  • Horas estimadas: 1 hora
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseSimpleModal}>
            Cancelar
          </Button>
          <Button 
            onClick={handleSaveSimpleTask} 
            variant="contained"
            disabled={!simpleFormValues.title.trim()}
          >
            Criar Tarefa
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

function TaskTreeRow({ task, onEditTask, onFetchTasks, level = 0, trackingStates, loadingCards, handleStartTracking, handleEndTracking, isAdmin, anchorEl, selectedTaskId, handleMenuOpen, handleMenuClose, activeSessions, handleStopUserTracking, formatDateTime, deepPurple, showArchived, onCreateChildTask, parentIndex, getTaskTypeInfo }) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = task.children && task.children.length > 0;
  
  const getInitials = (name) => {
    if (!name) return '';
    const parts = name.split(' ');
    return parts.map(part => part.charAt(0)).join('');
  };
  
  // Sistema de cores alternadas para grupos de tarefas (similar ao Jira)
  const getBackgroundColor = () => {
    if (level === 0) {
      // Tarefas pai - cores alternadas mais distintas
      const parentColors = [
        'rgba(25, 118, 210, 0.04)', // Azul muito claro
        'rgba(237, 108, 2, 0.04)',  // Laranja muito claro
        'rgba(46, 125, 50, 0.04)',  // Verde muito claro
        'rgba(156, 39, 176, 0.04)', // Roxo muito claro
        'rgba(229, 57, 53, 0.04)',  // Vermelho muito claro
      ];
      return parentColors[parentIndex % parentColors.length];
    } else {
      // Tarefas filhas - herdam a cor do pai mas com opacidade menor
      const parentColors = [
        'rgba(25, 118, 210, 0.02)', // Azul ainda mais claro
        'rgba(237, 108, 2, 0.02)',  // Laranja ainda mais claro
        'rgba(46, 125, 50, 0.02)',  // Verde ainda mais claro
        'rgba(156, 39, 176, 0.02)', // Roxo ainda mais claro
        'rgba(229, 57, 53, 0.02)',  // Vermelho ainda mais claro
      ];
      return parentColors[parentIndex % parentColors.length];
    }
  };

  // Cores da borda esquerda para hierarquia
  const getBorderColor = () => {
    if (level === 0) return 'none';
    const borderColors = [
      '#1976d2', // Azul
      '#ed6c02', // Laranja
      '#2e7d32', // Verde
      '#9c27b0', // Roxo
      '#e53935', // Vermelho
    ];
    return `3px solid ${borderColors[parentIndex % borderColors.length]}`;
  };
  
  // Calcular padding adicional para tarefas folha (sem filhos)
  const getLeftPadding = () => {
    const basePadding = 2 + level * 3;
    // Se não tem filhos e está em um nível > 0, adiciona padding extra para manter hierarquia
    const extraPadding = !hasChildren && level > 0 ? 2.5 : 0;
    return basePadding + extraPadding;
  };
  
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 1: return 'error';
      case 2: return 'warning';
      case 3: return 'success';
      default: return 'default';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 1: return 'Alta';
      case 2: return 'Média';
      case 3: return 'Baixa';
      default: return 'Normal';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'done': return 'success';
      case 'in-progress': return 'primary';
      case 'todo': return 'default';
      default: return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'done': return 'Concluído';
      case 'in-progress': return 'Em Progresso';
      case 'todo': return 'A Fazer';
      default: return status;
    }
  };

  const handleRowClick = (e) => {
    if (e.target.closest('.expand-button') || e.target.closest('.actions-cell')) {
      return;
    }
    onEditTask(task);
  };

  return (
    <>
      <TableRow 
        sx={{ 
          bgcolor: getBackgroundColor(),
          cursor: 'pointer',
          position: 'relative',
          '&:hover': {
            bgcolor: 'action.hover',
            '& .task-title': {
              color: 'primary.main'
            }
          },
          borderLeft: getBorderColor()
        }}
        onClick={handleRowClick}
      >
        <TableCell sx={{ pl: getLeftPadding(), borderBottom: 'none', py: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Indicador visual para tarefa pai */}
            {level === 0 && (
              <Box
                sx={{
                  width: '4px',
                  height: '24px',
                  borderRadius: '2px',
                  bgcolor: [
                    '#1976d2', // Azul
                    '#ed6c02', // Laranja
                    '#2e7d32', // Verde
                    '#9c27b0', // Roxo
                    '#e53935', // Vermelho
                  ][parentIndex % 5],
                  mr: 0.5,
                  opacity: 0.7
                }}
              />
            )}
            
            {hasChildren && (
              <IconButton 
                size="small" 
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(e => !e);
                }}
                className="expand-button"
                sx={{ p: 0.5, zIndex: 1 }}
              >
                {expanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRight fontSize="small" />}
              </IconButton>
            )}
            
            {/* Espaço reservado para manter alinhamento quando não há botão de expansão */}
            {!hasChildren && level > 0 && (
              <Box sx={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Box
                  sx={{
                    width: '6px',
                    height: '1px',
                    bgcolor: level === 1 ? '#1976d2' : level === 2 ? '#ed6c02' : '#2e7d32',
                    opacity: 0.5
                  }}
                />
              </Box>
            )}
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, flex: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography 
                  variant="subtitle2" 
                  fontWeight={600} 
                  className="task-title"
                  sx={{ 
                    fontSize: '0.875rem',
                    transition: 'color 0.2s ease',
                    lineHeight: 1.2,
                    opacity: task._isContextTask ? 0.7 : 1,
                    fontStyle: task._isContextTask ? 'italic' : 'normal'
                  }}
                >
                  {task._isContextTask && '📋 '}{task.title}
                </Typography>
                
                {/* Indicador de tarefa de contexto */}
                {task._isContextTask && (
                  <Chip 
                    label="Épico" 
                    size="small" 
                    variant="outlined"
                    sx={{ 
                      fontSize: '0.65rem',
                      height: '18px',
                      color: 'text.secondary',
                      borderColor: 'text.secondary',
                      opacity: 0.6
                    }}
                  />
                )}
                
                {/* Indicadores de relacionamentos */}
                {(task.relationships?.parentTask || (task.relationships?.childTasks && task.relationships.childTasks.length > 0)) && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {task.relationships?.parentTask && (
                      <Tooltip title="Tem tarefa pai">
                        <LinkIcon sx={{ fontSize: 14, color: 'primary.main', transform: 'rotate(45deg)' }} />
                      </Tooltip>
                    )}
                    {task.relationships?.childTasks && task.relationships.childTasks.length > 0 && (
                      <Tooltip title={`${task.relationships.childTasks.length} tarefa(s) filha(s)`}>
                        <AccountTreeIcon sx={{ fontSize: 14, color: 'secondary.main' }} />
                      </Tooltip>
                    )}
                  </Box>
                )}
              </Box>
              
              {task.description && (
                <Typography 
                  variant="caption" 
                  color="text.secondary"
                  sx={{ 
                    fontSize: '0.75rem',
                    maxWidth: '400px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                  dangerouslySetInnerHTML={{ 
                    __html: task.description.replace(/<[^>]*>/g, '').substring(0, 100) + (task.description.length > 100 ? '...' : '')
                  }}
                />
              )}
              
              {showArchived && (task.deletedAt || task.deleted_at) && (
                <Chip 
                  label={`Excluído em: ${formatDateTime(task.deletedAt || task.deleted_at)}`} 
                  color="warning" 
                  size="small" 
                  sx={{ alignSelf: 'flex-start', mt: 0.5 }} 
                />
              )}
            </Box>
          </Box>
        </TableCell>
        
        <TableCell align="center" sx={{ borderBottom: 'none', py: 1.5 }}>
          <Tooltip title={getTaskTypeInfo(task.taskType || task.type).label}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                backgroundColor: `${getTaskTypeInfo(task.taskType || task.type).color}15`,
                border: `1px solid ${getTaskTypeInfo(task.taskType || task.type).color}30`,
                fontSize: '1.1rem',
                mx: 'auto'
              }}
            >
              {getTaskTypeInfo(task.taskType || task.type).icon}
            </Box>
          </Tooltip>
        </TableCell>
        
        <TableCell align="center" sx={{ borderBottom: 'none', py: 1.5 }}>
          <Chip 
            label={getStatusLabel(task.status)} 
            size="small" 
            color={getStatusColor(task.status)}
            variant="outlined"
            sx={{ 
              fontSize: '0.75rem',
              fontWeight: 500,
              minWidth: '70px'
            }}
          />
        </TableCell>
        
        <TableCell align="center" sx={{ borderBottom: 'none', py: 1.5 }}>
          <Chip 
            label={getPriorityLabel(task.priority)} 
            size="small" 
            color={getPriorityColor(task.priority)}
            variant="filled"
            sx={{ 
              fontSize: '0.75rem',
              fontWeight: 500,
              minWidth: '70px'
            }}
          />
        </TableCell>
        
        <TableCell align="center" sx={{ borderBottom: 'none', py: 1.5 }}>
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
            {task.estimatedDelivery ? formatDateTime(task.estimatedDelivery) : '-'}
          </Typography>
        </TableCell>
        
        <TableCell align="center" sx={{ borderBottom: 'none', py: 1.5 }}>
          {Array.isArray(task?.assignedUsers) && task.assignedUsers.length > 0 ? (
            <Box display="flex" alignItems="center" justifyContent="center" gap={-0.5}>
              {task.assignedUsers.slice(0, 3).map((au, idx) => (
                <Tooltip key={au.user?.id || idx} title={au.user?.username || 'Usuário'}>
                  <Avatar
                    src={au.user?.profile?.image_profile}
                    sx={{ 
                      width: 28, 
                      height: 28, 
                      fontSize: '0.75rem', 
                      bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[0], 
                      border: '2px solid #fff', 
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)', 
                      ml: idx === 0 ? 0 : -1 
                    }}
                  >
                    {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                  </Avatar>
                </Tooltip>
              ))}
              {task.assignedUsers.length > 3 && (
                <Tooltip title={`+${task.assignedUsers.length - 3} mais`}>
                  <Avatar
                    sx={{ 
                      width: 28, 
                      height: 28, 
                      fontSize: '0.7rem', 
                      bgcolor: 'grey.400',
                      color: 'white',
                      border: '2px solid #fff', 
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)', 
                      ml: -1 
                    }}
                  >
                    +{task.assignedUsers.length - 3}
                  </Avatar>
                </Tooltip>
              )}
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
              -
            </Typography>
          )}
        </TableCell>
        
        <TableCell align="right" sx={{ borderBottom: 'none', py: 1.5 }} className="actions-cell">
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
            {!task._isContextTask && (
              <Tooltip title="Criar tarefa filha">
                <IconButton 
                  size="small" 
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreateChildTask(task);
                  }}
                  sx={{ 
                    color: 'success.main',
                    '&:hover': { 
                      bgcolor: 'success.light',
                      color: 'success.contrastText'
                    }
                  }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            
            <Tooltip title={task._isContextTask ? "Visualizar épico" : "Editar tarefa"}>
              <IconButton 
                variant="outlined" 
                size="small" 
                onClick={(e) => {
                  e.stopPropagation();
                  onEditTask(task);
                }}
                sx={{ 
                  opacity: task._isContextTask ? 0.6 : 1,
                  '&:hover': { 
                    bgcolor: 'primary.light',
                    color: 'primary.contrastText'
                  }
                }}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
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
          deepPurple={deepPurple}
          showArchived={showArchived}
          onCreateChildTask={onCreateChildTask}
          parentIndex={parentIndex}
          getTaskTypeInfo={getTaskTypeInfo}
        />
      ))}
    </>
  );
}

export default TaskListPage; 