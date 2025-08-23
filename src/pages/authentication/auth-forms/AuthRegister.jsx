import React, { useState, useEffect } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import {
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  LinearProgress,
  IconButton,
  InputAdornment,
  Alert,
  Snackbar
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

import { Link, useNavigate } from 'react-router-dom';
import AccountService from 'services/AccountService';
import { useAuth } from 'contexts/auth-reducer/auth.jsx';

const PasswordStrengthBar = ({ password }) => {
  const calculateStrength = (pass) => {
    let strength = 0;
    if (pass.length >= 8) strength += 25;
    if (pass.match(/[A-Z]/)) strength += 25;
    if (pass.match(/[0-9]/)) strength += 25;
    if (pass.match(/[!@#$%^&*(),.?":{}|<>]/)) strength += 25;
    return strength;
  };

  const strength = calculateStrength(password);
  const getColor = () => {
    if (strength <= 25) return 'error';
    if (strength <= 50) return 'warning';
    if (strength <= 75) return 'info';
    return 'success';
  };

  return (
    <Box sx={{ width: '100%', mt: 1 }}>
      <LinearProgress 
        variant="determinate" 
        value={strength} 
        color={getColor()}
        sx={{ height: 4, borderRadius: 2 }}
      />
      <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
        {strength <= 25 && 'Senha fraca'}
        {strength <= 50 && strength > 25 && 'Senha média'}
        {strength <= 75 && strength > 50 && 'Senha boa'}
        {strength > 75 && 'Senha forte'}
      </Typography>
    </Box>
  );
};



export default function AuthRegister() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    company_name: '',
    admin_username: ''
  });
  const [submitError, setSubmitError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      setSubmitError('');
      const finalData = {
        ...formData,
        ...values,
        admin_email: formData.email,
        admin_password: formData.password
      };
      
      await AccountService.createAccount(finalData);
      setShowSuccess(true);
      
      // Tenta fazer login automático após 2 segundos
      setTimeout(async () => {
        try {
          await login(formData.email, formData.password);
          navigate('/console');
        } catch (error) {
          // Se falhar o login automático, redireciona para a tela de login
          navigate('/login', { 
            state: { message: 'Conta criada com sucesso! Por favor, faça login para continuar.' }
          });
        }
      }, 2000);

    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Erro ao criar conta. Tente novamente.';
      setSubmitError(errorMessage);
      setSubmitting(false);
    }
  };



  return (
    <>
      <Box sx={{ maxWidth: 400, margin: 'auto', p: 2 }}>
        <Typography variant="h4" gutterBottom align="center">
          Criar sua conta
        </Typography>

        <Formik
          initialValues={{
            email: '',
            password: '',
            company_name: '',
            admin_username: ''
          }}
          validationSchema={Yup.object().shape({
            email: Yup.string().email('E-mail inválido').max(255).required('E-mail é obrigatório'),
            password: Yup.string()
              .min(8, 'A senha deve ter pelo menos 8 caracteres')
              .matches(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula')
              .matches(/[0-9]/, 'A senha deve conter pelo menos um número')
              .matches(/[!@#$%^&*(),.?":{}|<>]/, 'A senha deve conter pelo menos um caractere especial')
              .required('Senha é obrigatória'),
            company_name: Yup.string().required('Nome da empresa é obrigatório'),
            admin_username: Yup.string().required('Nome do administrador é obrigatório')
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
                  <PasswordStrengthBar password={values.password} />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nome da empresa"
                    name="company_name"
                    value={values.company_name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={Boolean(touched.company_name && errors.company_name)}
                    helperText={touched.company_name && errors.company_name}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nome do administrador"
                    name="admin_username"
                    value={values.admin_username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={Boolean(touched.admin_username && errors.admin_username)}
                    helperText={touched.admin_username && errors.admin_username}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={isSubmitting}
                    sx={{ py: 1.5 }}
                  >
                    Criar conta
                  </Button>
                </Grid>

                <Grid item xs={12}>
                  <Typography align="center" color="textSecondary">
                    Já tem uma conta? <Button color="primary" component={Link} to="/login">Fazer login</Button>
                  </Typography>
                </Grid>
              </Grid>
            </form>
          )}
        </Formik>
      </Box>

      <Snackbar
        open={showSuccess}
        autoHideDuration={2000}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          Conta criada com sucesso! Redirecionando...
        </Alert>
      </Snackbar>
    </>
  );
}
