import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import AutomationForm from '../../../components/automation/AutomationForm';
import AutomationVisualBuilder from '../../../components/automation/AutomationVisualBuilder';
import AutomationService from '../../../services/AutomationService';

const AutomationCreate = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleSubmit = async (data) => {
    try {
      await AutomationService.create(data);
      navigate('/automation');
    } catch (err) {
      setError('Erro ao criar automação');
      console.error(err);
    }
  };

  const handleCancel = () => {
    navigate('/automation');
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        Nova Automação
      </Typography>

      {/* Construtor visual mockado */}
      <AutomationVisualBuilder />

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <AutomationForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </Box>
  );
};

export default AutomationCreate; 