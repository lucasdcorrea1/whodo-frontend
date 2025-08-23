import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Alert
} from '@mui/material';
import { Check as CheckIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { PlansService } from 'services/PlansService';

export default function PlansPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const availablePlans = await PlansService.getAvailablePlans();
        setPlans(availablePlans);
      } catch (error) {
        console.error('Erro ao buscar planos:', error);
        setError('Não foi possível carregar os planos. Por favor, tente novamente mais tarde.');
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleSelectPlan = (planId) => {
    // navigate('/register', { state: { selectedPlanId: planId } });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 8, mb: 6, textAlign: 'center' }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Escolha o Plano Ideal para Você
        </Typography>
        <Typography variant="h5" color="textSecondary">
          Comece grátis e evolua conforme seu crescimento
        </Typography>
      </Box>

      <Grid container spacing={4} justifyContent="center">
        {/* Plano Gratuito em Destaque */}
        <Grid item xs={12}>
          <Box textAlign="center" mb={4}>
            <Button
              variant="outlined"
              color="primary"
              size="large"
              onClick={() => navigate('/planos/free')}
              sx={{ px: 4, py: 1 }}
            >
              Experimente Grátis por 14 Dias
            </Button>
          </Box>
        </Grid>

        {/* Lista de Planos */}
        {plans.map((plan) => (
          <Grid item key={plan.id} xs={12} md={4}>
            <Card 
              elevation={3}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                ...(plan.recommended && {
                  border: (theme) => `2px solid ${theme.palette.primary.main}`,
                })
              }}
            >
              {plan.recommended && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    bgcolor: 'primary.main',
                    color: 'white',
                    px: 2,
                    py: 0.5,
                    borderRadius: 1,
                  }}
                >
                  Recomendado
                </Box>
              )}

              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h5" component="h2" gutterBottom>
                  {plan.name}
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  {plan.description}
                </Typography>

                <Typography variant="h4" component="p" gutterBottom>
                  {plan.is_free ? (
                    'Gratuito'
                  ) : (
                    <>
                      R$ {plan.price.toFixed(2)}
                      <Typography variant="subtitle1" component="span" color="textSecondary">
                        /mês
                      </Typography>
                    </>
                  )}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <List>
                  {plan.features?.map((feature, index) => (
                    <ListItem key={index} disableGutters>
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <CheckIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={feature} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>

              <CardActions sx={{ p: 2 }}>
                <Button
                  fullWidth
                  variant={plan.recommended ? "contained" : "outlined"}
                  color="primary"
                  size="large"
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  Selecionar Plano
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 8, mb: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="textSecondary">
          Precisa de ajuda para escolher? Entre em contato com nosso time
        </Typography>
        <Button color="primary" sx={{ mt: 2 }}>
          Falar com Consultor
        </Button>
      </Box>
    </Container>
  );
} 