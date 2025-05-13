import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button
} from '@mui/material';
import AutomationListComponent from 'components/automation/AutomationList';
import AutomationService from 'services/AutomationService';
// import { useSnackbar } from 'notistack';

const AutomationList = () => {
  const [automations, setAutomations] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [automationToDelete, setAutomationToDelete] = useState(null);
  const navigate = useNavigate();
  // const { enqueueSnackbar } = useSnackbar();

  const loadAutomations = async () => {
    try {
      const data = await AutomationService.getAll();
      setAutomations(data);
    } catch (error) {
      // enqueueSnackbar('Erro ao carregar automações', { variant: 'error' });
    }
  };

  useEffect(() => {
    loadAutomations();
  }, []);

  const handleDelete = (id) => {
    setAutomationToDelete(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await AutomationService.mockDelete(automationToDelete);
      setAutomations(automations.filter(a => a.id !== automationToDelete));
      enqueueSnackbar('Automação excluída com sucesso', { variant: 'success' });
    } catch (error) {
      // enqueueSnackbar('Erro ao excluir automação', { variant: 'error' });
    } finally {
      setDeleteDialogOpen(false);
      setAutomationToDelete(null);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      const automation = automations.find(a => a.id === id);
      const updatedAutomation = {
        ...automation,
        active: !automation.active
      };
      await AutomationService.mockUpdate(id, updatedAutomation);
      setAutomations(automations.map(a => 
        a.id === id ? updatedAutomation : a
      ));
      enqueueSnackbar(
        `Automação ${updatedAutomation.active ? 'ativada' : 'desativada'} com sucesso`,
        { variant: 'success' }
      );
    } catch (error) {
      enqueueSnackbar('Erro ao alterar status da automação', { variant: 'error' });
    }
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 3 }}>
        <AutomationListComponent
          automations={automations}
          onDelete={handleDelete}
          onToggleActive={handleToggleActive}
        />

        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
        >
          <DialogTitle>Confirmar Exclusão</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Tem certeza que deseja excluir esta automação? Esta ação não pode ser desfeita.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleDeleteConfirm} color="error" autoFocus>
              Excluir
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
};

export default AutomationList; 