import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Divider,
  Stack,
  Alert,
  CircularProgress,
} from '@mui/material';
import { createCheckout, createCustomer } from '../../services/asaas';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [planData, setPlanData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cpfCnpj: '',
    postalCode: '',
    addressNumber: '',
    complement: '',
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedPlan = localStorage.getItem('selectedPlan');
    if (!storedPlan) {
      navigate('/');
      return;
    }
    setPlanData(JSON.parse(storedPlan));
  }, [navigate]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Criar cliente no Asaas
      const customerResponse = await createCustomer({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        cpfCnpj: formData.cpfCnpj,
        postalCode: formData.postalCode,
        addressNumber: formData.addressNumber,
        complement: formData.complement
      });

      // 2. Criar checkout com o ID do cliente
      const valor = planData.price 
        ? parseFloat(planData.price.replace('R$', '').replace('.', '').replace(',', '.'))
        : 0;

      const checkoutPayload = {
        customer: customerResponse.id,
        name: `Checkout ${planData.tag}`,
        billingTypes: ['CREDIT_CARD', 'PIX', 'BOLETO'],
        chargeTypes: ['DETACHED', 'INSTALLMENT'],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        value: valor,
        description: `Plano ${planData.tag} - ${planData.description}`,
        externalReference: `PLAN_${planData.tag}`,
        items: [
          {
            name: `Plano ${planData.tag}`,
            value: valor,
            quantity: 1
          }
        ],
        successUrl: `${window.location.origin}/console`,
        failUrl: `${window.location.origin}/checkout`,
        callback: {
          successUrl: `${window.location.origin}/console`,
          autoRedirect: true
        },
        minutesToExpire: 60,
        installment: {
          value: valor,
          count: 1
        },
        customerData: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          cpfCnpj: formData.cpfCnpj,
          postalCode: formData.postalCode,
          addressNumber: formData.addressNumber,
          complement: formData.complement
        }
      };

      const checkoutResponse = await createCheckout(checkoutPayload);

      window.open(checkoutResponse.link, '_blank');
      // console.log({checkoutResponse});
      
      if (checkoutResponse.link) {
        // Redirecionar para a página de checkout do Asaas
        window.location.href = link;
      } else {
        throw new Error('URL de checkout não recebida');
      }
    } catch (error) {
      console.error('Erro ao processar checkout:', error);
      setError(error.message || 'Erro ao processar sua solicitação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (!planData) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="info">Nenhum plano selecionado. Redirecionando...</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Checkout
        </Typography>
        <Divider sx={{ mb: 4 }} />
        
        {/* Resumo do Plano */}
        <Box sx={{ mb: 4, p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            Plano Selecionado: {planData.tag}
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            {planData.description}
          </Typography>
          <Typography variant="h5" color="primary" gutterBottom>
            {planData.price || 'Gratuito'}
            {planData.period && <span style={{ fontSize: '1rem' }}>{planData.period}</span>}
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Recursos Incluídos:
            </Typography>
            {planData.features.map((feature, index) => (
              <Typography key={index} variant="body2" color="text.secondary">
                • {feature}
              </Typography>
            ))}
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Informações Pessoais
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                required
                fullWidth
                label="Nome Completo"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                required
                fullWidth
                label="CPF/CNPJ"
                name="cpfCnpj"
                value={formData.cpfCnpj}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                required
                fullWidth
                label="Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                required
                fullWidth
                label="Telefone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Endereço
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                required
                fullWidth
                label="CEP"
                name="postalCode"
                value={formData.postalCode}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                required
                fullWidth
                label="Número"
                name="addressNumber"
                value={formData.addressNumber}
                onChange={handleInputChange}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Complemento"
                name="complement"
                value={formData.complement}
                onChange={handleInputChange}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 3 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/')}
                  sx={{ minWidth: 200 }}
                >
                  Voltar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{ minWidth: 200 }}
                >
                  {loading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    'Finalizar Compra'
                  )}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default CheckoutPage; 