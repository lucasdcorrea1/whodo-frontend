import React from 'react';
import Grid from '@mui/material/Grid';
import PermissionsList from '../../components/third-party/PermissionsList/PermissionsList';

export default function PermissionsListPage() {
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <PermissionsList />
      </Grid>
    </Grid>
  );
}
