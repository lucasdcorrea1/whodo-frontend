import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  IconButton,
  Switch,
  Typography,
} from '@mui/material';
import { Edit, Delete, PlayArrow, Stop } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AutomationService from '../../services/AutomationService';

const AutomationList = () => {
  const navigate = useNavigate();
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [automationToDelete, setAutomationToDelete] = useState(null);

  useEffect(() => {
    loadAutomations();
  }, []);

  const loadAutomations = async () => {
    try {

    } catch (err) {
      setError('Erro ao carregar automações');
      console.error(err);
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

  const handleDelete = (automation) => {
    setAutomationToDelete(automation);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await AutomationService.delete(automationToDelete.id);
      setAutomations(automations.filter(a => a.id !== automationToDelete.id));
      setDeleteDialogOpen(false);
      setAutomationToDelete(null);
    } catch (err) {
      setError('Erro ao deletar automação');
      console.error(err);
    }
  };

  const handleToggleActive = async (automation) => {
    try {
      const updatedAutomation = {
        ...automation,
        isActive: !automation.isActive
      };
      await AutomationService.update(automation.id, updatedAutomation);
      setAutomations(automations.map(a => 
        a.id === automation.id ? updatedAutomation : a
      ));
    } catch (err) {
      setError('Erro ao atualizar status da automação');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Carregando...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5">Automações</Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleCreate}
        >
          Nova Automação
        </Button>
      </Box>

      <Grid container spacing={3}>
        {automations.map((automation) => (
          <Grid item xs={12} md={6} lg={4} key={automation.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    {automation.name}
                  </Typography>
                  <Switch
                    checked={automation.isActive}
                    onChange={() => handleToggleActive(automation)}
                    color="primary"
                  />
                </Box>
                <Typography color="textSecondary" gutterBottom>
                  {automation.description}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {automation.blocks.length} blocos configurados
                </Typography>
              </CardContent>
              <CardActions>
                <IconButton
                  size="small"
                  onClick={() => handleEdit(automation.id)}
                >
                  <Edit />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => handleDelete(automation)}
                >
                  <Delete />
                </IconButton>
                {automation.isActive ? (
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => AutomationService.execute(automation)}
                  >
                    <PlayArrow />
                  </IconButton>
                ) : (
                  <IconButton
                    size="small"
                    color="default"
                    disabled
                  >
                    <Stop />
                  </IconButton>
                )}
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Confirmar Exclusão</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja excluir a automação "{automationToDelete?.name}"?
            Esta ação não pode ser desfeita.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={confirmDelete} color="error" autoFocus>
            Excluir
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AutomationList; 