import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  IconButton,
  Breadcrumbs,
  Link as MuiLink
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Archive as ArchiveIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';

import TaskEditContent from '../../components/third-party/Calendar/_components/TaskEditContent';
import KanbanService from '../../services/KanbanService';
import { toDatetimeLocalString } from '../../components/third-party/Calendar/utils/calendarUtils';
import { useCards } from '../../contexts/card/cards';
import { useAuth } from '../../contexts/auth-reducer/auth';

const TaskDetailPage = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { updateCard, updateCardAssignment } = useCards();
  const { state, isAdmin, isSuperAdmin } = useAuth();
  
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formValues, setFormValues] = useState({
    id: '',
    title: '',
    description: '',
    customData: '',
    comments: '',
    status: 'todo',
    priority: 1,
    startDate: '',
    endDate: '',
    estimatedDelivery: '',
    developmentHours: '',
    scheduled: false,
    isEditing: true,
    taskType: 'task'
  });

  const fetchTask = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await KanbanService.getCardById(taskId);
      
      if (!response) {
        setError('Task não encontrada');
        return;
      }

      setTask(response);
      setFormValues({
        ...response,
        startDate: response.startDate ? toDatetimeLocalString(new Date(response.startDate)) : '',
        endDate: response.endDate ? toDatetimeLocalString(new Date(response.endDate)) : '',
        estimatedDelivery: response.estimatedDelivery ? toDatetimeLocalString(new Date(response.estimatedDelivery)) : '',
        isEditing: true,
        taskType: response.taskType || 'task'
      });
      
    } catch (error) {
      console.error('Erro ao carregar task:', error);
      setError('Erro ao carregar a task. Verifique se o ID está correto.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      fetchTask();
    }
  }, [taskId]);

  const handleSave = async () => {
    try {
      setSaving(true);
      
      const originalDate = new Date(formValues.estimatedDelivery);
      const newEstimatedDelivery = new Date(formValues.estimatedDelivery);

      newEstimatedDelivery.setHours(
        originalDate.getHours(),
        originalDate.getMinutes(),
        originalDate.getSeconds(),
        originalDate.getMilliseconds()
      );

      const updatedTask = {
        ...task,
        ...formValues,
        startDate: new Date(formValues.startDate),
        endDate: new Date(formValues.endDate),
        estimatedDelivery: newEstimatedDelivery.toISOString(),
        developmentHours: Number(formValues.developmentHours),
        companyId: formValues.companyId,
        isEditing: true,
        task_type: formValues.taskType || 'task'
      };

      delete updatedTask.company;
      await updateCard(updatedTask);
      
      toast.success('Task atualizada com sucesso!');
      
      // Recarregar os dados da task
      await fetchTask();
      
    } catch (error) {
      console.error('Erro ao salvar task:', error);
      toast.error('Erro ao salvar a task');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!window.confirm('Tem certeza que deseja arquivar esta task?')) {
      return;
    }
    
    try {
      await KanbanService.archiveCard(task.id);
      toast.success('Task arquivada com sucesso!');
      navigate('/tasks');
    } catch (error) {
      console.error('Erro ao arquivar task:', error);
      toast.error('Erro ao arquivar a task');
    }
  };

  const handleOpenRelatedCard = async (relatedCard) => {
    if (relatedCard?.id) {
      navigate(`/tasks/${relatedCard.id}`);
    }
  };

  const handleUpdateCurrentEvent = (updatedCard) => {
    setTask(updatedCard);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl">
        <Box sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
          <Button
            variant="contained"
            startIcon={<ArrowBackIcon />}
            onClick={handleGoBack}
          >
            Voltar
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        {/* Breadcrumbs e Navegação */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton 
              onClick={handleGoBack}
              sx={{ 
                bgcolor: 'background.paper', 
                border: '1px solid #e0e0e0',
                '&:hover': { bgcolor: 'grey.50' }
              }}
            >
              <ArrowBackIcon />
            </IconButton>
            
            <Breadcrumbs>
              <MuiLink 
                color="inherit" 
                href="/tasks" 
                sx={{ textDecoration: 'none', cursor: 'pointer' }}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/tasks');
                }}
              >
                Lista de Tasks
              </MuiLink>
              <Typography color="text.primary" fontWeight={600}>
                {task?.title || `Task ${taskId}`}
              </Typography>
            </Breadcrumbs>
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </Box>
        </Box>

        {/* Conteúdo Principal */}
        <Paper 
          elevation={0} 
          sx={{ 
            border: '1px solid #e0e0e0', 
            borderRadius: 2,
            overflow: 'hidden'
          }}
        >
          <Box sx={{ p: 4 }}>
            <TaskEditContent
              currentEvent={task}
              formValues={formValues}
              setFormValues={setFormValues}
              onSave={handleSave}
              onOpenRelatedCard={handleOpenRelatedCard}
              onUpdateCurrentEvent={handleUpdateCurrentEvent}
              onArchive={handleArchive}
              isModalView={false}
            />
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default TaskDetailPage; 