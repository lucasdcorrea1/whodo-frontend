import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Snackbar,
} from '@mui/material';
import { createLead } from '../../../../services/leads';
import { PersonAddAlt1 as PersonAddAlt1Icon } from '@mui/icons-material';

const LeadForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone_number: '',
  });

  const [errors, setErrors] = useState({
    email: '',
    phone_number: '',
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Validação de e-mail
  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  // Validação e formatação de telefone
  const validateAndFormatPhone = (phone) => {
    // Remove todos os caracteres não numéricos
    const numbers = phone.replace(/\D/g, '');
    
    // Verifica se tem a quantidade correta de dígitos (10 ou 11)
    if (numbers.length < 10 || numbers.length > 11) {
      return { isValid: false, message: 'Telefone deve ter 10 ou 11 dígitos' };
    }

    // Verifica se é celular (11 dígitos) e começa com 9
    if (numbers.length === 11 && numbers[2] !== '9') {
      return { isValid: false, message: 'Celular deve começar com 9' };
    }

    // Formata o número
    let formatted = '';
    if (numbers.length === 11) {
      formatted = `(${numbers.slice(0,2)}) ${numbers.slice(2,3)} ${numbers.slice(3,7)}-${numbers.slice(7)}`;
    } else {
      formatted = `(${numbers.slice(0,2)}) ${numbers.slice(2,6)}-${numbers.slice(6)}`;
    }

    return { isValid: true, formatted };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'phone_number') {
      // Remove caracteres não numéricos para o telefone
      const numbersOnly = value.replace(/\D/g, '');
      if (numbersOnly.length <= 11) { // Limita a 11 dígitos
        const result = validateAndFormatPhone(numbersOnly);
        setFormData(prev => ({
          ...prev,
          [name]: result.isValid ? result.formatted : value
        }));
        setErrors(prev => ({
          ...prev,
          [name]: result.isValid ? '' : result.message
        }));
      }
    } else if (name === 'email') {
      setFormData(prev => ({ ...prev, [name]: value }));
      setErrors(prev => ({
        ...prev,
        [name]: validateEmail(value) ? '' : 'E-mail inválido'
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const isFormValid = () => {
    const phoneValidation = validateAndFormatPhone(formData.phone_number);
    const isEmailValid = validateEmail(formData.email);
    
    return phoneValidation.isValid && isEmailValid && formData.name.trim() !== '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid()) {
      setSnackbar({
        open: true,
        message: 'Por favor, preencha todos os campos corretamente.',
        severity: 'error',
      });
      return;
    }

    try {
      // Remove formatação do telefone antes de enviar
      const dataToSend = {
        ...formData,
        phone_number: formData.phone_number.replace(/\D/g, '')
      };
      
      await createLead(dataToSend);
      setSnackbar({
        open: true,
        message: 'Obrigado pelo seu interesse! Entraremos em contato em breve.',
        severity: 'success',
      });
      setFormData({ name: '', email: '', phone_number: '' });
      setErrors({ email: '', phone_number: '' });
    } catch (error) {
      setSnackbar({
        open: true,
        message: 'Ocorreu um erro ao enviar seus dados. Tente novamente.',
        severity: 'error',
      });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        maxWidth: 520,
        mx: 'auto',
        p: 4,
        bgcolor: 'linear-gradient(135deg, #f3e7fa 0%, #e3e0ff 100%)',
        borderRadius: 4,
        border: '2.5px solid #7240C1',
        boxShadow: '0 8px 32px rgba(114, 64, 193, 0.18)',
        position: 'relative',
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 1 }}>
        <PersonAddAlt1Icon sx={{ fontSize: 48, color: '#7240C1', mb: 1 }} />
        <Typography variant="h5" align="center" fontWeight="bold" color="primary" sx={{ mb: 0.5 }}>
          Solicite uma demonstração gratuita
        </Typography>
        <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 1 }}>
          Descubra como o sistema de Kanban, Ponto e Agendamento pode transformar a rotina da sua equipe.
        </Typography>
      </Box>
      <TextField
        fullWidth
        label="Nome"
        name="name"
        value={formData.name}
        onChange={handleChange}
        required
        error={formData.name.trim() === '' && formData.name !== ''}
        helperText={formData.name.trim() === '' && formData.name !== '' ? 'Nome é obrigatório' : ''}
      />
      <TextField
        fullWidth
        label="E-mail"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        required
        error={!!errors.email}
        helperText={errors.email}
      />
      <TextField
        fullWidth
        label="Telefone"
        name="phone_number"
        value={formData.phone_number}
        onChange={handleChange}
        required
        error={!!errors.phone_number}
        helperText={errors.phone_number || 'Formato: (99) 9 9999-9999 ou (99) 9999-9999'}
        inputProps={{
          maxLength: 16
        }}
      />
      <Button
        type="submit"
        variant="contained"
        color="secondary"
        size="large"
        disabled={!isFormValid()}
        sx={{
          textTransform: 'none',
          fontWeight: 'bold',
          borderRadius: '50px',
          background: 'linear-gradient(90deg, #7240C1 0%, #8B5CF6 100%)',
          color: '#fff',
          fontSize: '1.1rem',
          boxShadow: '0 4px 16px rgba(114, 64, 193, 0.18)',
          mt: 1,
          '&:hover': {
            background: 'linear-gradient(90deg, #8B5CF6 0%, #7240C1 100%)',
          },
        }}
        startIcon={<PersonAddAlt1Icon />}
      >
        Quero uma demonstração
      </Button>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LeadForm; 