import React from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';

const ITEMS = [
  {
    icon: <LocalShippingIcon />,
    title: 'Frete grátis',
    description: 'para compras acima de R$ 299,90 nas regiões sul e sudeste.'
  },
  {
    icon: <CreditCardIcon />,
    title: 'Até 10x sem juros',
    description: 'no cartão de crédito, com aprovação imediata.'
  },
  {
    icon: <WorkspacePremiumIcon />,
    title: 'Produtos selecionados',
    description: 'linha premium com garantia estendida e suporte dedicado.'
  }
];

export default function HomeHighlights() {
  return (
    <Grid container spacing={2}>
      {ITEMS.map((item) => (
        <Grid item xs={12} md={4} key={item.title}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 1.5,
              backgroundColor: '#fff'
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'primary.light',
                color: 'primary.contrastText',
                flexShrink: 0
              }}
            >
              {item.icon}
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                {item.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {item.description}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
}
