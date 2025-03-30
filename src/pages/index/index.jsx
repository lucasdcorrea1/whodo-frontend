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
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

// Ícones para os cards
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ReceiptIcon from '@mui/icons-material/Receipt';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import BarChartIcon from '@mui/icons-material/BarChart';
import FeaturesCarousel from './_components/FeaturesCarousel/FeaturesCarousel';

export default function IndexDefault() {
  const theme = useTheme();
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'));

  // Configuração das funcionalidades com título, descrição e ícone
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
          {/* Sempre exibe o botão "Acessar Console", mesmo no mobile */}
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
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Grid container spacing={4} alignItems="center">
          {/* Texto de Apresentação */}
          <Grid item xs={12} md={6}>
            <Typography variant="h3" fontWeight="bold" sx={{ mb: 2 }}>
              O Sistema Multipropósito para sua Empresa
            </Typography>
            <Typography variant="h5" color="primary" sx={{ mb: 3 }}>
              Teste grátis por 7 dias
            </Typography>
            <Typography variant="body1" sx={{ mb: 3, maxWidth: 500 }}>
              Gerencie pedidos, vendas, finanças, usuários e acompanhe seu fluxo de trabalho com um sistema integrado.
              Tudo o que sua empresa precisa para crescer, em um único lugar.
            </Typography>
            {/* <Tooltip title="Em breve"> */}
              {/* <span> */}
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  disabled
                  onClick={() => (window.location.href = '/console')}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 'bold',
                    borderRadius: '50px',
                    px: 4,
                    py: 1.5,
                  }}
                >
                  Acessar Painel
                </Button>
              {/* </span> */}
            {/* </Tooltip> */}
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
              src="https://cdn.irroba.com.br/assets/img/new_layout/home/new_banner.webp"
              alt="Sistema multipropósito"
              sx={{
                width: '100%',
                maxWidth: 950,
                objectFit: 'cover',
              }}
            />
          </Grid>
        </Grid>
      </Container>
              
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
