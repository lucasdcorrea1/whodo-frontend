import React from 'react';
import { Link } from 'react-router-dom';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Button, TextField, FormHelperText, Grid, Typography } from '@mui/material';
import { useAuth } from 'contexts/auth-reducer/auth.jsx';


export default function AuthLogin() {
  const { login } = useAuth();

  const handleLogin = async (email, password) => {
    await login(email, password);
  };

  return (
    <Formik
      initialValues={{ email: '', password: '', submit: null }}
      validationSchema={Yup.object().shape({
        email: Yup.string().email('E-mail inválido').max(255).required('E-mail é obrigatório'),
        password: Yup.string().max(255).required('Senha é obrigatório')
      })}
      onSubmit={async (values, { setErrors, setSubmitting }) => {
        try {
          await handleLogin(values.email, values.password);
        } catch (error) {
          setSubmitting(false);
          setErrors({ submit: 'Usuário ou senha incorretos' });
        }
      }}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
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
                label="Password"
                type="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                name="password"
                error={Boolean(touched.password && errors.password)}
                helperText={touched.password && errors.password}
              />
            </Grid>
            {errors.submit && (
              <Grid item xs={12}>
                <FormHelperText error>{errors.submit}</FormHelperText>
              </Grid>
            )}
            <Grid item xs={12}>
              <Button
                fullWidth
                type="submit"
                variant="contained"
                color="primary"
                disabled={isSubmitting}
              >
                Login
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Typography align="center" color="textSecondary">
                Não tem uma conta? <Button color="primary" component={Link} to="/register">Criar conta</Button>
              </Typography>
            </Grid>
          </Grid>
        </form>
      )}
    </Formik>
  );
}
