import { Navigate } from 'react-router-dom';

import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import AuthWrapper from './AuthWrapper';
import AuthLogin from './auth-forms/AuthLogin';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useMenu } from 'contexts/menu/MenuContext';

export default function Login() {
  const { state }= useAuth();
  const { values } = useMenu();
  if (state.isLoggedIn) {
    values?.loadMenuItems && values?.loadMenuItems();
    return <Navigate to="/console" replace />;
  }

  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: { xs: -0.5, sm: 0.5 } }}>
            <Typography variant="h3">Entrar</Typography>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <AuthLogin />
        </Grid>
      </Grid>
    </AuthWrapper>
  );
}
