import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
  Typography,
  Box,
  CircularProgress,
  Card,
  CardContent,
  CardActions,
  Grid,
  Alert,
  IconButton,
  Link
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { usePaymentModal } from '../context/PaymentModalContext';
import { PlansService } from '../services/PlansService';

const PaymentModal = () => {
  const { isOpen, closeModal } = usePaymentModal();
  const [requiredPlan, setRequiredPlan] = useState(null);
  const [availablePlans, setAvailablePlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAllPlans, setShowAllPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadRequiredPlan();
    }
  }, [isOpen]);

  useEffect(() => {
    if (showAllPlans && availablePlans.length === 0) {
      loadAvailablePlans();
    }
  }, [showAllPlans]);

  const loadRequiredPlan = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await PlansService.getCompanyPlans();
      setRequiredPlan(data);
      setSelectedPlan(data);
    } catch (err) {
      setError('Não foi possível carregar o plano. Tente novamente mais tarde.');
      console.error('Erro ao carregar plano:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailablePlans = async () => {
    try {
      setLoading(true);
      const data = await PlansService.getAvailablePlans();
      setAvailablePlans(data);
    } catch (err) {
      setError('Não foi possível carregar os planos disponíveis.');
      console.error('Erro ao carregar planos disponíveis:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartCheckout = async () => {
    try {
      setIsProcessing(true);
      const checkoutData = await PlansService.initiateCheckout(selectedPlan.id);
      window.location.href = checkoutData.checkoutUrl;
    } catch (err) {
      setError('Não foi possível iniciar o pagamento. Tente novamente mais tarde.');
      console.error('Erro ao iniciar checkout:', err);
      setIsProcessing(false);
    }
  };

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
  };

  const handleTogglePlans = () => {
    setShowAllPlans(!showAllPlans);
  };

  const renderPlanCard = (plan, isRequired = false, isSelectable = false) => (
    <Card 
      sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        position: 'relative',
        overflow: 'visible',
        border: (isRequired || selectedPlan?.id === plan.id) ? '2px solid primary.main' : 'none',
        cursor: isSelectable ? 'pointer' : 'default',
        '&:hover': isSelectable ? {
          boxShadow: 3,
          transform: 'translateY(-4px)',
          transition: 'all 0.2s ease-in-out'
        } : {}
      }}
      onClick={isSelectable ? () => handleSelectPlan(plan) : undefined}
    >
      {isRequired && !showAllPlans && (
        <Box
          sx={{
            position: 'absolute',
            top: -12,
            right: -12,
            backgroundColor: 'primary.main',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '0.875rem',
            fontWeight: 'bold'
          }}
        >
          Plano Necessário
        </Box>
      )}
      
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h5" component="div" gutterBottom>
          {plan.name}
        </Typography>
        <Typography variant="h4" color="primary" gutterBottom>
          {plan.is_free ? (
            'Gratuito'
          ) : (
            <>
              R$ {plan.price.toFixed(2)}
              <Typography variant="caption" color="text.secondary">
                /mês
              </Typography>
            </>
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {plan.description}
        </Typography>

        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ mt: 1 }}>
            ✓ Acesso ao Kanban
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            ✓ Sistema de Tracking
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            ✓ Suporte prioritário
          </Typography>
        </Box>
      </CardContent>

      {(isRequired || isSelectable) && (
        <CardActions sx={{ p: 2, pt: 0 }}>
          <Button 
            fullWidth 
            variant="contained" 
            onClick={handleStartCheckout}
            disabled={isProcessing || (isSelectable && selectedPlan?.id !== plan.id)}
            size="large"
            color="primary"
          >
            {isProcessing ? (
              <CircularProgress size={24} />
            ) : isSelectable && selectedPlan?.id !== plan.id ? (
              'Selecionar Plano'
            ) : (
              'Assinar Plano'
            )}
          </Button>
        </CardActions>
      )}
    </Card>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (!showAllPlans) {
      return (
        <>
          <Typography variant="body1" gutterBottom sx={{ mb: 4 }} align="center">
            Para continuar, é necessário assinar o plano abaixo
          </Typography>
          
          <Grid container spacing={3} justifyContent="center">
            <Grid item xs={12} sm={8}>
              {requiredPlan && renderPlanCard(requiredPlan, true)}
              
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Link
                  component="button"
                  variant="body2"
                  onClick={handleTogglePlans}
                  sx={{ 
                    textDecoration: 'none',
                    '&:hover': {
                      textDecoration: 'underline'
                    }
                  }}
                >
                  Ver outros planos disponíveis
                </Link>
              </Box>
            </Grid>
          </Grid>
        </>
      );
    }

    return (
      <>
        <Typography variant="body1" gutterBottom sx={{ mb: 4 }} align="center">
          Escolha o plano que melhor atende suas necessidades
        </Typography>
        
        <Grid container spacing={3}>
          {availablePlans.map((plan) => (
            <Grid item xs={12} sm={6} key={plan.id}>
              {renderPlanCard(plan, false, true)}
            </Grid>
          ))}
        </Grid>
      </>
    );
  };

  return (
    <Dialog 
      open={isOpen} 
      onClose={loading || isProcessing ? undefined : closeModal}
      maxWidth="md" 
      fullWidth
    >
      <DialogTitle sx={{ pb: 1 }}>
        {showAllPlans && (
          <IconButton
            onClick={handleTogglePlans}
            sx={{ position: 'absolute', left: 8, top: 8 }}
          >
            <ArrowBackIcon />
          </IconButton>
        )}
        <Typography variant="h4" component="div" align="center">
          {showAllPlans ? 'Escolha seu Plano' : 'Atualize seu Plano'}
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ p: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}
          
          {renderContent()}

          {!loading && !isProcessing && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button onClick={closeModal} color="inherit">
                Voltar depois
              </Button>
            </Box>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal; 