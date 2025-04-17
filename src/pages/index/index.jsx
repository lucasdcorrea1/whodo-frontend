import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  useMediaQuery,
  useTheme,
  Tooltip,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Stack,
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ReceiptIcon from '@mui/icons-material/Receipt';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import BarChartIcon from '@mui/icons-material/BarChart';
import CheckIcon from '@mui/icons-material/Check';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import FeaturesCarousel from './_components/FeaturedCarousel/FeaturesCarousel';
import { useNavigate } from 'react-router-dom';

const plans = [
  {
    tag: 'Começo',
    title: 'Gratuito',
    description: 'Para quem vai começar a vender online',
    features: [
      'Sem limites de produtos',
      'Integração com Correios e Jadlog via Nuvem Envio',
      'Acesso gratuito à maior escola de e-commerce do Brasil'
    ],
    buttonText: 'Criar loja grátis',
  },
  {
    tag: 'Essencial',
    price: 'R$59',
    period: '/mês',
    description: 'Para quem já vende e quer se profissionalizar',
    features: [
      'Tudo do plano Começo',
      'Atendimento online + email',
      'Nuvem Envio e +30 opções',
      'Todos os pagamentos integrados, sem tarifas* com o Nuvem Pago'
    ],
    buttonText: 'Testar 7 dias grátis',
  },
  {
    tag: 'Impulso',
    price: 'R$139',
    period: '/mês',
    description: 'Para quem quer impulsionar suas vendas',
    features: [
      'Tudo do plano Essencial',
      'Atendimento online + email + WhatsApp',
      'Ações em massa sobre vendas e produtos',
      'Acesso ao código-fonte'
    ],
    buttonText: 'Testar 7 dias grátis',
    recommended: true,
  },
  {
    tag: 'Escala',
    price: 'R$389',
    period: '/mês',
    description: 'Para quem quer escalar o seu negócio',
    features: [
      'Tudo do plano Impulso',
      'Atendimento online + email + WhatsApp + telefone',
      'Relatórios ilimitados',
      'Restrição de usuários'
    ],
    buttonText: 'Testar 7 dias grátis',
  }
];

export default function IndexDefault() {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));

  const features = [
    {
      title: 'E-commerce',
      description:
        'Crie e gerencie sua loja virtual com facilidade, personalizando vitrines, produtos e promoções.',
      icon: <ShoppingCartIcon fontSize="large" color="primary" />,
    },
    {
      title: 'Gerenciamento de Pedidos',
      description:
        'Controle todo o fluxo de pedidos com dashboards e relatórios detalhados para uma visão completa.',
      icon: <ReceiptIcon fontSize="large" color="primary" />,
    },
    {
      title: 'Kanban Integrado',
      description:
        'Organize tarefas e processos de forma visual e intuitiva com nosso kanban integrado.',
      icon: <DashboardIcon fontSize="large" color="primary" />,
    },
    {
      title: 'Gestão de Usuários',
      description:
        'Controle o acesso e acompanhe as atividades dos usuários com segurança e praticidade.',
      icon: <PeopleIcon fontSize="large" color="primary" />,
    },
    {
      title: 'Controle Financeiro',
      description:
        'Gerencie receitas, despesas e monitore a saúde financeira da sua empresa em tempo real.',
      icon: <AttachMoneyIcon fontSize="large" color="primary" />,
    },
    {
      title: 'Relatórios Avançados',
      description:
        'Visualize métricas, tendências e insights para tomadas de decisões estratégicas fundamentadas.',
      icon: <BarChartIcon fontSize="large" color="primary" />,
    },
  ];

  const handlePlanSelection = (plan) => {
    localStorage.setItem('selectedPlan', JSON.stringify(plan));
    navigate('/checkout');
  };

  return (
    <>
      {/* Navbar */}
      <AppBar
        position="static"
        color="inherit"
        elevation={0}
        sx={{
          backgroundColor: '#fff',
          py: 1,
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              component="img"
              src="https://whodo-bucket-s3.s3.amazonaws.com/images/1743202208147726719_brillify.png"
              alt="Logo Whodo"
              sx={{ width: 50, height: 60, transform: 'rotate(90deg)', mr: 1 }}
            />
            <Typography variant="h5" fontWeight="bold" color="primary">
              Whodo
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="primary"
            onClick={() => (window.location.href = '/console')}
            sx={{
              textTransform: 'none',
              fontWeight: 'bold',
              borderRadius: '50px',
              px: 3,
            }}
          >
            Acessar Painel
          </Button>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          width: '100%',
          pt: { xs: 6, md: 0 },
          background: 'linear-gradient(120deg, #8B5CF6 0%, #7240C1 60%, #9C27B0 100%)',
          color: '#fff',
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'linear-gradient(120deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
        <Container maxWidth="xl">
          <Grid container alignItems="center">
            {/* Texto de Apresentação */}
            <Grid item xs={12} md={6}>
              <Typography variant="h3" fontWeight="bold" sx={{ mb: 2, color: '#fff', position: 'relative', zIndex: 2 }}>
                O Sistema Multipropósito para sua Empresa
              </Typography>
              <Typography variant="h5" sx={{ mb: 3, color: '#fff', opacity: 0.85, position: 'relative', zIndex: 2 }}>
                Teste grátis por 7 dias
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, maxWidth: 500, color: '#fff', opacity: 0.85, position: 'relative', zIndex: 2 }}>
                Gerencie pedidos, vendas, finanças, usuários e acompanhe seu fluxo de trabalho com um sistema integrado.
                Tudo o que sua empresa precisa para crescer, em um único lugar.
              </Typography>
              <Button
                variant="contained"
                color="secondary"
                size="large"
                onClick={() => (window.location.href = '/console')}
                sx={{
                  textTransform: 'none',
                  fontWeight: 'bold',
                  borderRadius: '50px',
                  px: 4,
                  py: 1.5,
                  background: '#fff',
                  color: '#7B1FA2',
                  '&:hover': {
                    background: '#f3eaff',
                  },
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                Acessar Painel
              </Button>
            </Grid>
            {/* Imagem de Apresentação */}
            <Grid
              item
              xs={12}
              md={6}
              sx={{ position: 'relative', display: 'flex', justifyContent: 'center' }}
            >
              <Box
                component="img"
                src="https://whodo-bucket-s3.s3.amazonaws.com/images/1744929319257329861_ChatGPT_Image_Apr_17__2025__07_12_56_PM-removebg-preview.png"
                alt="Banner Whodo"
                sx={{
                  width: '100%',
                  maxWidth: 450,
                  borderRadius: 4,
                  position: 'relative',
                  zIndex: 2,
                  background: 'transparent',
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box>
        <FeaturesCarousel />
      </Box>

      {/* Seção de Funcionalidades */}
      <Box sx={{ backgroundColor: '#fafafa', py: 6 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" align="center" fontWeight="bold" sx={{ mb: 2 }}>
            Funcionalidades Integradas
          </Typography>
          <Typography
            variant="body1"
            align="center"
            color="text.secondary"
            sx={{ mb: 6, maxWidth: 700, mx: 'auto' }}
          >
            Tenha em mãos um sistema completo para gerenciar e escalar sua empresa: e-commerce, gerenciamento de pedidos, kanban
            para organização de tarefas, controle financeiro e muito mais.
          </Typography>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    height: '100%',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: 6,
                    },
                  }}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Box sx={{ mb: 1 }}>{feature.icon}</Box>
                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Seção de Planos */}
      <Box sx={{ bgcolor: '#fff', minHeight: '100vh' }}>
        <Container maxWidth="xl" sx={{ py: 8 }}>
          {/* Toggle Mensal/Anual */}
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 6 }}>
            <Box
              sx={{
                display: 'inline-flex',
                bgcolor: '#f5f6f7',
                borderRadius: '100px',
                p: 0.5,
              }}
            >
              <Button
                sx={{
                  bgcolor: '#7240C1',
                  color: 'white',
                  borderRadius: '100px',
                  px: 3,
                  '&:hover': { bgcolor: '#9C27B0' },
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Mensal
              </Button>
              <Button
                sx={{
                  color: '#1F2937',
                  px: 3,
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Anual <Box component="span" sx={{ color: '#7240C1', ml: 0.5 }}>-15%</Box>
              </Button>
            </Box>
          </Box>

          <Grid container spacing={3}>
            {plans.map((plan, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    border: plan.recommended ? '2px solid #1a237e' : '1px solid #E5E7EB',
                    position: 'relative',
                    boxShadow: 'none',
                    overflow: 'visible',
                  }}
                >
                  {plan.recommended && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -20,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        bgcolor: '#1a237e',
                        color: 'white',
                        py: 0.5,
                        px: 2,
                        borderRadius: 2,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                      }}
                    >
                      Recomendado
                    </Box>
                  )}
                  <CardContent sx={{ p: 3, flexGrow: 1 }}>
                    <Box
                      sx={{
                        display: 'inline-block',
                        bgcolor: '#EBE5F7',
                        color: '#7240C1',
                        px: 2,
                        py: 0.5,
                        borderRadius: 2,
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        mb: 2,
                      }}
                    >
                      {plan.tag}
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      {plan.price ? (
                        <Typography variant="h5" component="div" fontWeight="bold">
                          {plan.price}
                          <Box component="span" sx={{ fontSize: '1rem', fontWeight: 'normal', color: '#6B7280' }}>
                            {plan.period}
                          </Box>
                        </Typography>
                      ) : (
                        <Typography variant="h5" component="div" fontWeight="bold">
                          {plan.title}
                        </Typography>
                      )}
                    </Box>
                    <Typography color="text.secondary" sx={{ mb: 3 }}>
                      {plan.description}
                    </Typography>
                    <Stack spacing={2}>
                      {plan.features.map((feature, idx) => (
                        <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              bgcolor: '#EBE5F7',
                              flexShrink: 0,
                            }}
                          >
                            <CheckCircleIcon sx={{ fontSize: 16, color: '#7240C1' }} />
                          </Box>
                          <Typography variant="body2">{feature}</Typography>
                        </Box>
                      ))}
                    </Stack>
                  </CardContent>
                  <Box sx={{ p: 3, pt: 0 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      sx={{
                        bgcolor: '#7240C1',
                        color: 'white',
                        textTransform: 'none',
                        py: 1.5,
                        borderRadius: 2,
                        fontWeight: 600,
                        '&:hover': { bgcolor: '#9C27B0' },
                        mb: 1,
                      }}
                      onClick={() => handlePlanSelection(plan)}
                    >
                      {plan.buttonText}
                    </Button>
                    <Button
                      fullWidth
                      startIcon={<InfoOutlinedIcon />}
                      sx={{
                        color: '#7240C1',
                        textTransform: 'none',
                        fontWeight: 500,
                      }}
                    >
                      Ver mais informações
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ py: 4, backgroundColor: '#fff', borderTop: '1px solid #e0e0e0' }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" align="center">
            © {new Date().getFullYear()} - Whodo Group. Todos os direitos reservados.
          </Typography>
        </Container>
      </Box>
    </>
  );
}
