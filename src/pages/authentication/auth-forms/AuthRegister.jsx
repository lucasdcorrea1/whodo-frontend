import React, { useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import {
  Button,
  TextField,
  FormHelperText,
  Grid,
  Typography,
  Divider,
  Box,
  LinearProgress,
  IconButton,
  InputAdornment,
  Card,
  CardContent,
  RadioGroup,
  FormControlLabel,
  Radio,
  Alert,
  Snackbar
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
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

const PlanCard = styled(Card)(({ theme, selected }) => ({
  cursor: 'pointer',
  border: selected ? `2px solid ${theme.palette.primary.main}` : '1px solid #e0e0e0',
  '&:hover': {
    borderColor: theme.palette.primary.main,
  }
}));

export default function AuthRegister() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    company_name: '',
    admin_username: '',
    plan_id: null
  });
  const [submitError, setSubmitError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const handleNextStep = (values) => {
    setFormData(prev => ({ ...prev, ...values }));
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    setSubmitError('');
    setStep(step - 1);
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

  const renderStep1 = () => (
    <Box sx={{ maxWidth: 400, margin: 'auto', p: 2 }}>
      <Typography variant="h4" gutterBottom align="center">
        Aproveite a avaliação gratuita
      </Typography>
      <Typography variant="subtitle1" gutterBottom align="center" color="textSecondary">
        Ganhe 3 dias grátis e depois 3 meses por $ 1/mês
      </Typography>

      <Box sx={{ mt: 4 }}>
        <Button
          fullWidth
          variant="contained"
          onClick={() => setStep(2)}
          sx={{ mb: 2, py: 1.5 }}
        >
          Criar conta com e-mail
        </Button>

        <Divider sx={{ my: 3 }}>
          <Typography color="textSecondary">ou</Typography>
        </Divider>

        <Typography align="center" color="textSecondary">
          Já tem uma conta? <Button color="primary" component={Link} to="/login">Fazer login</Button>
        </Typography>

        <Typography variant="caption" color="textSecondary" align="center" sx={{ mt: 2, display: 'block' }}>
          Ao continuar, você concorda com os{' '}
          <Button color="primary" size="small">Termos e condições</Button> e a{' '}
          <Button color="primary" size="small">Política de privacidade</Button>
        </Typography>
      </Box>
    </Box>
  );

  const renderStep2 = () => (
    <Formik
      initialValues={{ email: formData.email, password: formData.password }}
      validationSchema={Yup.object().shape({
        email: Yup.string().email('E-mail inválido').max(255).required('E-mail é obrigatório'),
        password: Yup.string()
          .min(8, 'A senha deve ter pelo menos 8 caracteres')
          .matches(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula')
          .matches(/[0-9]/, 'A senha deve conter pelo menos um número')
          .matches(/[!@#$%^&*(),.?":{}|<>]/, 'A senha deve conter pelo menos um caractere especial')
          .required('Senha é obrigatória')
      })}
      onSubmit={handleNextStep}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, touched, values }) => (
        <form noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h4" gutterBottom>
                Criar sua conta
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                name="email"
                error={Boolean(touched.email && errors.email)}
                helperText={touched.email && errors.email}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                name="password"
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
              <Button
                fullWidth
                type="submit"
                variant="contained"
                color="primary"
                disabled={!values.email || !values.password || Object.keys(errors).length > 0}
                sx={{ py: 1.5 }}
              >
                Continuar
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Button
                fullWidth
                variant="text"
                onClick={handlePrevStep}
                sx={{ mt: 1 }}
              >
                Voltar
              </Button>
            </Grid>
          </Grid>
        </form>
      )}
    </Formik>
  );

  const renderStep3 = () => (
    <Formik
      initialValues={{ plan_id: formData.plan_id || '' }}
      validationSchema={Yup.object().shape({
        plan_id: Yup.mixed().required('Selecione um plano')
      })}
      onSubmit={handleNextStep}
    >
      {({ handleSubmit, setFieldValue, values }) => {
        const handlePlanChange = (e) => {
          const value = parseInt(e.target.value, 10);
          setFieldValue('plan_id', value);
        };

        return (
          <form noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h4" gutterBottom>
                  Escolha seu plano
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <RadioGroup
                  value={values.plan_id}
                  onChange={handlePlanChange}
                >
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <PlanCard selected={values.plan_id === 1}>
                        <CardContent>
                          <FormControlLabel
                            value="1"
                            control={<Radio />}
                            label={
                              <Box>
                                <Typography variant="h6">Plano Gratuito</Typography>
                                <Typography variant="body2" color="textSecondary">
                                  Ideal para começar
                                </Typography>
                              </Box>
                            }
                          />
                        </CardContent>
                      </PlanCard>
                    </Grid>
                    <Grid item xs={12}>
                      <PlanCard selected={values.plan_id === 2}>
                        <CardContent>
                          <FormControlLabel
                            value="2"
                            control={<Radio />}
                            label={
                              <Box>
                                <Typography variant="h6">Plano Premium</Typography>
                                <Typography variant="body2" color="textSecondary">
                                  Recursos avançados
                                </Typography>
                              </Box>
                            }
                          />
                        </CardContent>
                      </PlanCard>
                    </Grid>
                  </Grid>
                </RadioGroup>
              </Grid>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={!values.plan_id}
                  sx={{ py: 1.5 }}
                >
                  Continuar
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="text"
                  onClick={handlePrevStep}
                  sx={{ mt: 1 }}
                >
                  Voltar
                </Button>
              </Grid>
            </Grid>
          </form>
        );
      }}
    </Formik>
  );

  const renderStep4 = () => (
    <Formik
      initialValues={{
        company_name: formData.company_name || '',
        admin_username: formData.admin_username || ''
      }}
      validationSchema={Yup.object().shape({
        company_name: Yup.string().required('Nome da empresa é obrigatório'),
        admin_username: Yup.string().required('Nome do administrador é obrigatório')
      })}
      onSubmit={handleSubmit}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => {
        const isFormValid = values.company_name && values.admin_username;
        
        return (
          <form noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Typography variant="h4" gutterBottom>
                  Informações da empresa
                </Typography>
              </Grid>
              {submitError && (
                <Grid item xs={12}>
                  <Alert severity="error">{submitError}</Alert>
                </Grid>
              )}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Nome da empresa"
                  value={values.company_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  name="company_name"
                  error={Boolean(touched.company_name && errors.company_name)}
                  helperText={touched.company_name && errors.company_name}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Nome do administrador"
                  value={values.admin_username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  name="admin_username"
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
                  disabled={!isFormValid || isSubmitting}
                  sx={{ py: 1.5 }}
                >
                  Criar conta
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="text"
                  onClick={handlePrevStep}
                  sx={{ mt: 1 }}
                >
                  Voltar
                </Button>
              </Grid>
            </Grid>
          </form>
        );
      }}
    </Formik>
  );

  return (
    <>
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
      {step === 4 && renderStep4()}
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
