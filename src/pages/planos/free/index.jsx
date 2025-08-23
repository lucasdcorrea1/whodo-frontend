import React, { useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import {
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  IconButton,
  InputAdornment,
  Alert,
  Container,
  Paper
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import AccountService from 'services/AccountService';
import { useAuth } from 'contexts/auth-reducer/auth.jsx';

export default function FreePlanRegistration() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setSubmitError('');
      const registrationData = {
        email: values.email,
        password: values.password,
        name: values.name,
        is_trial: true, // Indica que é um registro de teste gratuito
        trial_days: 14 // Período de teste de 14 dias
      };
      
      await AccountService.createAccount(registrationData);
      
      // Tenta fazer login automático
      try {
        await login(values.email, values.password);
        navigate('/console');
      } catch (error) {
        navigate('/login', { 
          state: { message: 'Conta criada com sucesso! Por favor, faça login para continuar.' }
        });
      }

    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erro ao criar conta. Tente novamente.';
      setSubmitError(errorMessage);
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, mb: 4 }}>
        <Typography variant="h2" align="center" gutterBottom>
          Experimente Grátis por 14 Dias
        </Typography>
        <Typography variant="h5" align="center" color="textSecondary" paragraph>
          Acesso completo a todas as funcionalidades sem compromisso
        </Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Formik
          initialValues={{
            email: '',
            password: '',
            name: ''
          }}
          validationSchema={Yup.object().shape({
            email: Yup.string().email('E-mail inválido').required('E-mail é obrigatório'),
            password: Yup.string()
              .min(8, 'A senha deve ter pelo menos 8 caracteres')
              .matches(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula')
              .matches(/[0-9]/, 'A senha deve conter pelo menos um número')
              .matches(/[!@#$%^&*(),.?":{}|<>]/, 'A senha deve conter pelo menos um caractere especial')
              .required('Senha é obrigatória'),
            name: Yup.string().required('Nome é obrigatório')
          })}
          onSubmit={handleSubmit}
        >
          {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
            <form noValidate onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                {submitError && (
                  <Grid item xs={12}>
                    <Alert severity="error">{submitError}</Alert>
                  </Grid>
                )}
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nome"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={Boolean(touched.name && errors.name)}
                    helperText={touched.name && errors.name}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={Boolean(touched.email && errors.email)}
                    helperText={touched.email && errors.email}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Senha"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={Boolean(touched.password && errors.password)}
                    helperText={touched.password && errors.password}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={handleTogglePassword} edge="end">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting}
                  >
                    Começar Período Gratuito
                  </Button>
                </Grid>
              </Grid>
            </form>
          )}
        </Formik>
      </Paper>

      <Box sx={{ mt: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              ✨ Acesso Completo
            </Typography>
            <Typography color="textSecondary">
              Teste todas as funcionalidades premium sem limitações
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              🔒 Sem Compromisso
            </Typography>
            <Typography color="textSecondary">
              Cancele a qualquer momento, sem cobranças surpresa
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              💡 Suporte Prioritário
            </Typography>
            <Typography color="textSecondary">
              Ajuda especializada durante todo o período de teste
            </Typography>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
} 