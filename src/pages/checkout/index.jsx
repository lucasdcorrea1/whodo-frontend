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
  Alert,
  CircularProgress,
} from '@mui/material';
import { createCheckout, createCustomer } from '../../services/asaas';
import Radio from '@mui/material/Radio';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditIcon from '@mui/icons-material/Edit';

const StepCard = ({ active, completed, title, children, onEdit, summary }) => (
  <Paper elevation={active ? 4 : 1} sx={{
    p: 2,
    mb: 2,
    bgcolor: active ? '#e8f5e9' : completed ? '#f5f5f5' : '#fafafa',
    border: active ? '2px solid #43a047' : completed ? '1px solid #bdbdbd' : '1px solid #e0e0e0',
    position: 'relative',
    minHeight: 120
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: active ? '#43a047' : '#616161' }}>
        {completed ? <CheckCircleIcon color="success" sx={{ mr: 1 }} /> : null}
        {title}
      </Typography>
      {completed && onEdit && (
        <EditIcon sx={{ ml: 1, cursor: 'pointer', fontSize: 20 }} onClick={onEdit} />
      )}
    </Box>
    {active ? children : completed && summary}
  </Paper>
);

const cardBrandsImg = 'https://upload.wikimedia.org/wikipedia/commons/0/04/Visa.svg'; // Exemplo, substitua por SVGs depois
const bandeiras = [
  { src: cardBrandsImg, alt: 'Visa' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Mastercard_logo.png', alt: 'Mastercard' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Amex_logo.svg', alt: 'Amex' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Elo_card_logo.png', alt: 'Elo' },
  { src: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Diners_Club_Logo.svg', alt: 'Diners' },
];

const PaymentOption = ({ value, selected, onClick, children, icon, badge }) => (
  <Paper
    elevation={selected ? 4 : 1}
    sx={{
      p: 2,
      mb: 2,
      border: selected ? '2px solid #7B1FA2' : '1px solid #e0e0e0',
      bgcolor: selected ? '#f3e8fd' : '#fff',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      position: 'relative',
      transition: 'all 0.2s',
    }}
    onClick={onClick}
  >
    <Radio checked={selected} value={value} sx={{ p: 0, mr: 2 }} />
    {icon && <Box sx={{ mr: 2 }}>{icon}</Box>}
    <Box sx={{ flex: 1 }}>{children}</Box>
    {badge && <Box sx={{ ml: 2 }}>{badge}</Box>}
  </Paper>
);

const CreditCardPreview = ({ number, name, expiry }) => (
  <Box sx={{
    width: 340,
    height: 200,
    borderRadius: 4,
    background: 'linear-gradient(135deg, #7B1FA2 60%, #9C27B0 100%)',
    color: '#fff',
    boxShadow: 4,
    p: 3,
    mb: 3,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  }}>
    <Box sx={{ fontSize: 18, letterSpacing: 2, mb: 2 }}>{number || '•••• •••• •••• ••••'}</Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Box>
        <Typography variant="caption">NOME</Typography>
        <Typography sx={{ fontWeight: 700 }}>{name || 'SEU NOME'}</Typography>
      </Box>
      <Box>
        <Typography variant="caption">VALIDADE</Typography>
        <Typography sx={{ fontWeight: 700 }}>{expiry || 'MM/AA'}</Typography>
      </Box>
    </Box>
    <Box sx={{ position: 'absolute', bottom: 16, right: 16, display: 'flex', gap: 1 }}>
      {bandeiras.map(b => (
        <img key={b.alt} src={b.src} alt={b.alt} width={32} style={{ opacity: 0.7 }} />
      ))}
    </Box>
  </Box>
);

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
  const [activeStep, setActiveStep] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('CREDIT_CARD');
  const [cardData, setCardData] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
    cpf: '',
    installments: 1
  });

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
      if (checkoutResponse.link) {
        window.location.href = checkoutResponse.link;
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

  const handleNext = () => setActiveStep((prev) => prev + 1);
  const handleBack = () => setActiveStep((prev) => prev - 1);

  if (!planData) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="info">Nenhum plano selecionado. Redirecionando...</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        <Box sx={{ flex: 2 }}>
          <StepCard
            active={activeStep === 0}
            completed={activeStep > 0}
            title={"1 IDENTIFIQUE-SE"}
            onEdit={activeStep > 0 ? () => setActiveStep(0) : undefined}
            summary={
              <Box>
                <Typography fontWeight={600}>{formData.name}</Typography>
                <Typography>{formData.email}</Typography>
                <Typography>CPF/CNPJ {formData.cpfCnpj}</Typography>
                <Typography>{formData.phone}</Typography>
              </Box>
            }
          >
            {activeStep === 0 && (
              <form onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField required fullWidth label="Nome Completo" name="name" value={formData.name} onChange={handleInputChange} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField required fullWidth label="CPF/CNPJ" name="cpfCnpj" value={formData.cpfCnpj} onChange={handleInputChange} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField required fullWidth label="Email" type="email" name="email" value={formData.email} onChange={handleInputChange} />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField required fullWidth label="Celular/WhatsApp" name="phone" value={formData.phone} onChange={handleInputChange} />
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button type="submit" variant="contained" size="large">Continuar</Button>
                    </Box>
                  </Grid>
                </Grid>
              </form>
            )}
          </StepCard>

          <StepCard
            active={activeStep === 1}
            completed={activeStep > 1}
            title={"2 PAGAMENTO"}
            onEdit={activeStep > 1 ? () => setActiveStep(1) : undefined}
            summary={
              <Box>
                <Typography>Forma: {paymentMethod === 'CREDIT_CARD' ? 'Cartão de crédito' : paymentMethod === 'PIX' ? 'Pix' : 'Boleto'}</Typography>
                {paymentMethod === 'CREDIT_CARD' && <Typography>Parcelas: {cardData.installments}</Typography>}
              </Box>
            }
          >
            {activeStep === 1 && (
              <Box>
                <Box>
                  <PaymentOption
                    value="CREDIT_CARD"
                    selected={paymentMethod === 'CREDIT_CARD'}
                    onClick={() => setPaymentMethod('CREDIT_CARD')}
                    icon={<Box sx={{ display: 'flex', gap: 1 }}>{bandeiras.map(b => <img key={b.alt} src={b.src} alt={b.alt} width={32} />)}</Box>}
                  >
                    <Typography fontWeight={600}>Cartão de crédito</Typography>
                  </PaymentOption>
                  <PaymentOption
                    value="PIX"
                    selected={paymentMethod === 'PIX'}
                    onClick={() => setPaymentMethod('PIX')}
                    icon={<img src="https://upload.wikimedia.org/wikipedia/commons/0/04/Pix_logo.svg" alt="Pix" width={32} />}
                    badge={<Box sx={{ bgcolor: '#7B1FA2', color: '#fff', px: 2, py: 0.5, borderRadius: 2, fontWeight: 700, fontSize: 13 }}>5% DE DESCONTO</Box>}
                  >
                    <Typography fontWeight={600}>Pix</Typography>
                  </PaymentOption>
                  <PaymentOption
                    value="BOLETO"
                    selected={paymentMethod === 'BOLETO'}
                    onClick={() => setPaymentMethod('BOLETO')}
                    icon={<img src="https://upload.wikimedia.org/wikipedia/commons/9/9a/Boleto_logo.svg" alt="Boleto" width={32} />}
                  >
                    <Typography fontWeight={600}>Boleto</Typography>
                  </PaymentOption>
                </Box>
                {paymentMethod === 'CREDIT_CARD' && (
                  <Box sx={{ mt: 3, mb: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <CreditCardPreview
                      number={cardData.number.replace(/(\d{4})(?=\d)/g, '$1 ')}
                      name={cardData.name.toUpperCase()}
                      expiry={cardData.expiry}
                    />
                    <Grid container spacing={2} sx={{ maxWidth: 400 }}>
                      <Grid item xs={12}>
                        <TextField required fullWidth label="Número do cartão" value={cardData.number} onChange={e => setCardData({ ...cardData, number: e.target.value })} />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField required fullWidth label="Validade (MM/AA)" value={cardData.expiry} onChange={e => setCardData({ ...cardData, expiry: e.target.value })} />
                      </Grid>
                      <Grid item xs={6}>
                        <TextField required fullWidth label="CVV" value={cardData.cvv} onChange={e => setCardData({ ...cardData, cvv: e.target.value })} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField required fullWidth label="Nome do titular" value={cardData.name} onChange={e => setCardData({ ...cardData, name: e.target.value })} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField required fullWidth label="CPF do titular" value={cardData.cpf} onChange={e => setCardData({ ...cardData, cpf: e.target.value })} />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField required fullWidth label="Nº de Parcelas" type="number" value={cardData.installments} onChange={e => setCardData({ ...cardData, installments: e.target.value })} />
                      </Grid>
                    </Grid>
                  </Box>
                )}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                  <Button variant="outlined" onClick={handleBack}>Voltar</Button>
                  <Button variant="contained" onClick={handleNext}>Continuar</Button>
                </Box>
              </Box>
            )}
          </StepCard>

          <StepCard
            active={activeStep === 2}
            completed={false}
            title={"3 RESUMO"}
          >
            {activeStep === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>Resumo do Pedido</Typography>
                <Box sx={{ mb: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                  <Typography variant="subtitle1">Plano Selecionado: {planData.tag}</Typography>
                  <Typography variant="body2" color="text.secondary">{planData.description}</Typography>
                  <Typography variant="h5" color="primary">{planData.price || 'Gratuito'} {planData.period && <span style={{ fontSize: '1rem' }}>{planData.period}</span>}</Typography>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2">Recursos Incluídos:</Typography>
                    {planData.features.map((feature, index) => (
                      <Typography key={index} variant="body2" color="text.secondary">• {feature}</Typography>
                    ))}
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                  <Button variant="outlined" onClick={handleBack}>Voltar</Button>
                  <Button variant="contained" color="success" onClick={handleSubmit} disabled={loading}>
                    {loading ? <CircularProgress size={24} color="inherit" /> : 'Finalizar Compra'}
                  </Button>
                </Box>
                {error && (
                  <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>
                )}
              </Box>
            )}
          </StepCard>
        </Box>
        {/* Resumo do pedido ao lado, se quiser pode manter aqui */}
      </Box>
    </Container>
  );
};

export default CheckoutPage; 