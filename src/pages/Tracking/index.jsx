import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import TrackingDashboard from 'components/TrackingDashboard';

const TrackingPage = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Controle de Ponto
        </Typography>
        <TrackingDashboard />
      </Box>
    </Container>
  );
};

export default TrackingPage; 