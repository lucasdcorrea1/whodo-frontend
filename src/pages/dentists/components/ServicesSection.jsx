// src/pages/dentists/components/ServicesSection.jsx

import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, Button } from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

export default function ServicesSection() {
  const services = [
    {
      icon: <AutoFixHighIcon sx={{ fontSize: 48, color: '#0db7b4' }} />,
      title: 'Clareamento Dental',
      subtitle: 'Sorriso Branco em Apenas 1 Sessão',
      description: 'Transforme seu sorriso com clareamento profissional de alta performance. Dentes até 8 tons mais brancos!',
      benefits: [
        'Resultado visível logo na 1ª sessão',
        'Clareamento a laser de última geração',
        'Zero sensibilidade com nossa técnica',
        'Garantia de 2 anos no tratamento',
      ],
      price: 'A partir de R$ 697',
      priceDetail: 'ou 12x de R$ 67 sem juros',
      badge: 'MAIS PROCURADO',
      badgeColor: '#fbbf24',
      color: '#0db7b4',
      popular: true,
    },
    {
      icon: <DashboardCustomizeIcon sx={{ fontSize: 48, color: '#16a085' }} />,
      title: 'Dentaduras e Pontes',
      subtitle: 'Conforto e Estética Impecável',
      description: 'Próteses premium que parecem e funcionam como dentes naturais. Recupere 100% da mastigação!',
      benefits: [
        'Confecção 100% personalizada em 3D',
        'Materiais importados de alta resistência',
        'Ajuste anatômico perfeito - zero desconforto',
        'Estética natural que ninguém percebe',
      ],
      price: 'A partir de R$ 1.497',
      priceDetail: 'ou 12x de R$ 145 sem juros',
      badge: 'OFERTA ESPECIAL',
      badgeColor: '#0db7b4',
      color: '#16a085',
      popular: false,
    },
    {
      icon: <MedicalServicesIcon sx={{ fontSize: 48, color: '#0db7b4' }} />,
      title: 'Implantes Dentários',
      subtitle: 'Solução Definitiva e Permanente',
      description: 'Implantes de titânio com tecnologia suíça. Nunca mais se preocupe com seus dentes!',
      benefits: [
        'Implantes premium importados da Suíça',
        'Fixação definitiva em 3-6 meses',
        'Taxa de sucesso de 98.5%',
        'Garantia vitalícia do implante',
      ],
      price: 'A partir de R$ 2.497',
      priceDetail: 'ou 12x de R$ 242 sem juros',
      badge: 'MELHOR INVESTIMENTO',
      badgeColor: '#16a085',
      color: '#0db7b4',
      popular: false,
    },
  ];

  const handleWhatsAppClick = () => {
    const phoneNumber = '5516991589830';
    const message = encodeURIComponent('Olá! Gostaria de saber mais sobre os tratamentos disponíveis.');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fffe 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background Elements */}
      <Box
        sx={{
          position: 'absolute',
          top: -100,
          left: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(13,183,180,0.1) 0%, rgba(13,183,180,0) 70%)',
          filter: 'blur(60px)',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -100,
          right: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(22,160,133,0.1) 0%, rgba(22,160,133,0) 70%)',
          filter: 'blur(60px)',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        {/* Header da Seção */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography
            variant="overline"
            sx={{
              fontSize: 14,
              fontWeight: 700,
              color: '#0db7b4',
              letterSpacing: 2,
              mb: 2,
              display: 'block',
            }}
          >
            NOSSOS SERVIÇOS
          </Typography>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              fontSize: { xs: 36, md: 52 },
              letterSpacing: -2,
              mb: 2,
              background: 'linear-gradient(135deg, #1a1a2e 0%, #0db7b4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1.2,
            }}
          >
            Tratamentos de Excelência
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: '#6b7280',
              fontWeight: 400,
              maxWidth: 700,
              mx: 'auto',
              fontSize: { xs: 16, md: 20 },
              lineHeight: 1.6,
            }}
          >
            Oferecemos os melhores tratamentos odontológicos com tecnologia de ponta e atendimento humanizado
          </Typography>
        </Box>

        {/* Cards de Serviços */}
        <Grid container spacing={4} sx={{ mb: 6 }}>
          {services.map((service, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: 4,
                  boxShadow: service.popular
                    ? '0 12px 40px rgba(13, 183, 180, 0.25)'
                    : '0 8px 32px rgba(13, 183, 180, 0.12)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  border: service.popular ? '3px solid #0db7b4' : '1px solid rgba(13, 183, 180, 0.1)',
                  position: 'relative',
                  overflow: 'visible',
                  transform: service.popular ? 'scale(1.05)' : 'scale(1)',
                  '&:hover': {
                    transform: service.popular ? 'translateY(-12px) scale(1.05)' : 'translateY(-12px)',
                    boxShadow: '0 20px 48px rgba(13, 183, 180, 0.35)',
                    '& .service-icon': {
                      transform: 'scale(1.15) rotate(5deg)',
                    },
                    '& .cta-button': {
                      transform: 'scale(1.05)',
                    },
                  },
                }}
              >
                {/* Badge de Destaque */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: -12,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    px: 3,
                    py: 0.75,
                    borderRadius: 999,
                    background: `linear-gradient(135deg, ${service.badgeColor} 0%, ${service.badgeColor}dd 100%)`,
                    boxShadow: `0 4px 12px ${service.badgeColor}40`,
                    zIndex: 10,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 900,
                      color: '#fff',
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                    }}
                  >
                    {service.badge}
                  </Typography>
                </Box>

                <CardContent sx={{ p: 4, pt: 5, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {/* Ícone */}
                  <Box
                    className="service-icon"
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${service.color}15 0%, ${service.color}08 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 3,
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      border: `2px solid ${service.color}20`,
                    }}
                  >
                    {service.icon}
                  </Box>

                  {/* Título */}
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 900,
                      fontSize: 26,
                      mb: 0.5,
                      color: '#1a1a2e',
                      lineHeight: 1.2,
                    }}
                  >
                    {service.title}
                  </Typography>

                  {/* Subtítulo */}
                  <Typography
                    sx={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: service.color,
                      mb: 2.5,
                    }}
                  >
                    {service.subtitle}
                  </Typography>

                  {/* Descrição */}
                  <Typography
                    sx={{
                      color: '#6b7280',
                      fontSize: 15,
                      lineHeight: 1.7,
                      mb: 3,
                    }}
                  >
                    {service.description}
                  </Typography>

                  {/* Benefícios */}
                  <Box sx={{ mb: 3 }}>
                    {service.benefits.map((benefit, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1.5,
                          mb: 1.5,
                        }}
                      >
                        <CheckCircleIcon
                          sx={{
                            fontSize: 20,
                            color: service.color,
                            mt: 0.2,
                            flexShrink: 0,
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: 14,
                            color: '#4b5563',
                            lineHeight: 1.6,
                            fontWeight: 500,
                          }}
                        >
                          {benefit}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  {/* Preço */}
                  <Box
                    sx={{
                      mt: 'auto',
                      pt: 3,
                      borderTop: '2px dashed rgba(13, 183, 180, 0.15)',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 32,
                        fontWeight: 900,
                        color: '#1a1a2e',
                        mb: 0.5,
                        lineHeight: 1,
                      }}
                    >
                      {service.price}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 14,
                        color: '#6b7280',
                        mb: 2.5,
                        fontWeight: 600,
                      }}
                    >
                      {service.priceDetail}
                    </Typography>

                    {/* Botão CTA */}
                    <Button
                      className="cta-button"
                      variant="contained"
                      fullWidth
                      startIcon={<WhatsAppIcon />}
                      onClick={() => {
                        const phoneNumber = '5516991589830';
                        const message = encodeURIComponent(
                          `Olá! Quero saber mais sobre ${service.title}. Vi no site!`
                        );
                        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
                      }}
                      sx={{
                        py: 1.5,
                        fontSize: 15,
                        fontWeight: 700,
                        textTransform: 'none',
                        borderRadius: 2.5,
                        background: `linear-gradient(135deg, ${service.color} 0%, ${service.color}dd 100%)`,
                        color: '#fff',
                        boxShadow: `0 8px 20px ${service.color}40`,
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          boxShadow: `0 12px 28px ${service.color}50`,
                          transform: 'scale(1.05)',
                        },
                      }}
                    >
                      Quero este Tratamento
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* CTA Final */}
        <Box
          sx={{
            textAlign: 'center',
            mt: 6,
            p: { xs: 4, md: 6 },
            borderRadius: 5,
            background: 'linear-gradient(135deg, rgba(13, 183, 180, 0.08) 0%, rgba(22, 160, 133, 0.08) 100%)',
            border: '2px solid rgba(13, 183, 180, 0.15)',
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              fontSize: { xs: 24, md: 32 },
              mb: 2,
              color: '#1a1a2e',
            }}
          >
            Pronto para transformar seu sorriso?
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: 16, md: 18 },
              color: '#6b7280',
              mb: 4,
              maxWidth: 600,
              mx: 'auto',
            }}
          >
            Agende sua avaliação gratuita e descubra qual tratamento é ideal para você
          </Typography>
          <Button
            variant="contained"
            size="large"
            startIcon={<WhatsAppIcon />}
            onClick={handleWhatsAppClick}
            sx={{
              px: 5,
              py: 2,
              fontSize: 17,
              fontWeight: 700,
              textTransform: 'none',
              borderRadius: 999,
              background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
              color: '#fff',
              boxShadow: '0 12px 32px rgba(13, 183, 180, 0.4)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                boxShadow: '0 16px 40px rgba(13, 183, 180, 0.5)',
                transform: 'translateY(-3px) scale(1.02)',
              },
            }}
          >
            Falar com Dr. Douglas pelo WhatsApp
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
