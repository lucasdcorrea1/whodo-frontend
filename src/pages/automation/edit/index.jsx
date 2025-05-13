import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import AutomationForm from '../../../components/automation/AutomationForm';
import AutomationService from '../../../services/AutomationService';

const AutomationEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [automation, setAutomation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAutomation();
  }, [id]);

  const loadAutomation = async () => {
    try {
      setLoading(true);
      const data = await AutomationService.getById(id);
      setAutomation(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar automação');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    try {
      await AutomationService.update(id, data);
      navigate('/automation');
    } catch (err) {
      setError('Erro ao atualizar automação');
      console.error(err);
    }
  };

  const handleCancel = () => {
    navigate('/automation');
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Carregando...</Typography>
      </Box>
    );
  }

  if (!automation) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">Automação não encontrada</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Editar Automação
      </Typography>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <AutomationForm
        initialData={automation}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </Box>
  );
};

export default AutomationEdit; 