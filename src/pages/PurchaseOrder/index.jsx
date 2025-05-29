import React from 'react';
import Grid from '@mui/material/Grid';
import PurchaseOrder from '../../components/third-party/PurchaseOrderList/PurchaseOrderList';

export default function ProductDefault() {
  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      <Grid item xs={12}>
        <PurchaseOrder />
      </Grid>
    </Grid>
  );
}
