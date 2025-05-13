import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  IconButton,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  Alert,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AutomationService from '../../services/AutomationService';
import { formatTriggerType } from '../../utils/automationUtils';

const AutomationList = () => {
  const navigate = useNavigate();
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAutomation, setSelectedAutomation] = useState(null);

  useEffect(() => {
    loadAutomations();
  }, []);

  const loadAutomations = async () => {
    try {
      const data = await AutomationService.list();
      setAutomations(data);
    } catch (err) {
      setError('Erro ao carregar as automações');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    navigate('/automation/create');
  };

  const handleEdit = (id) => {
    navigate(`/automation/edit/${id}`);
  };

  const handleDelete = (id) => {
    setSelectedAutomation(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedAutomation) return;

    try {
      await AutomationService.delete(selectedAutomation);
      setAutomations(automations.filter((a) => a.id !== selectedAutomation));
      setDeleteDialogOpen(false);
      setSelectedAutomation(null);
    } catch (err) {
      setError('Erro ao excluir a automação');
    }
  };

  const handleToggleActive = async (automation) => {
    try {
      const updated = await AutomationService.update(automation.id, {
        active: !automation.active,
      });
      if (updated) {
        setAutomations(
          automations.map((a) => (a.id === automation.id ? updated : a))
        );
      }
    } catch (err) {
      setError('Erro ao atualizar o status da automação');
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Carregando...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Automações</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreate}
        >
          Nova Automação
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {automations.map((automation) => (
          <Grid item xs={12} md={6} key={automation.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6">{automation.name}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Switch
                      checked={automation.active}
                      onChange={() => handleToggleActive(automation)}
                      color="primary"
                    />
                    <IconButton onClick={() => handleEdit(automation.id)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(automation.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
                <Typography color="textSecondary" sx={{ mt: 1 }}>
                  {automation.description}
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                  Gatilho: {formatTriggerType(automation.trigger.type)}
                </Typography>
                <Typography
                  variant="body2"
                  color={automation.active ? 'success.main' : 'error.main'}
                  sx={{ mt: 1 }}
                >
                  {automation.active ? 'Ativo' : 'Inativo'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <Typography>
            Tem certeza que deseja excluir esta automação?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
          <Button onClick={confirmDelete} color="error">
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AutomationList; 