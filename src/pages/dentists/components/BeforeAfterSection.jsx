// src/pages/dentists/components/BeforeAfterSection.jsx

import React from 'react';
import { Box, Container, Typography, Grid, Card, Button } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import StarIcon from '@mui/icons-material/Star';
import VerifiedIcon from '@mui/icons-material/Verified';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

export default function BeforeAfterSection({ onScheduleClick }) {
  const results = [
    {
      treatment: 'Clareamento Dental',
      before: '/dentist/before-after/clareamento-antes.jpg',
      after: '/dentist/before-after/clareamento-depois.jpg',
      result: '8 tons mais branco',
      time: 'Em apenas 1 sessão',
      rating: 5,
    },
    {
      treatment: 'Prótese Dentária',
      before: '/dentist/before-after/protese-antes.jpg',
      after: '/dentist/before-after/protese-depois.jpg',
      result: 'Sorriso completo',
      time: 'Em 15 dias',
      rating: 5,
    },
    {
      treatment: 'Implante Dentário',
      before: '/dentist/before-after/implante-antes.jpg',
      after: '/dentist/before-after/implante-depois.jpg',
      result: 'Resultado definitivo',
      time: 'Em 4 meses',
      rating: 5,
    },
  ];

  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 50%, #f8fffe 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background Decoration */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '80%',
          height: '80%',
          background: 'radial-gradient(circle, rgba(13,183,180,0.05) 0%, rgba(13,183,180,0) 70%)',
          filter: 'blur(100px)',
          pointerEvents: 'none',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              fontSize: { xs: 36, md: 52 },
              letterSpacing: -2,
              mb: 3,
              background: 'linear-gradient(135deg, #1a1a2e 0%, #0db7b4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1.2,
            }}
          >
            Resultados Reais
          </Typography>
        </Box>

        {/* Before/After Cards */}
        <Grid container spacing={{ xs: 3, sm: 4 }}>
          {results.map((item, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0 12px 32px rgba(13, 183, 180, 0.15)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  border: '1px solid rgba(13, 183, 180, 0.1)',
                  '&:hover': {
                    transform: 'translateY(-12px)',
                    boxShadow: '0 20px 48px rgba(13, 183, 180, 0.25)',
                  },
                }}
              >
                {/* Imagens Antes/Depois */}
                <Box
                  sx={{
                    position: 'relative',
                    height: { xs: 220, sm: 250, md: 280 },
                    background: '#f5f5f5',
                    display: 'flex',
                  }}
                >
                  {/* Antes */}
                  <Box
                    sx={{
                      flex: 1,
                      position: 'relative',
                      overflow: 'hidden',
                      filter: 'grayscale(0.3)',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(135deg, rgba(13, 183, 180, 0.15), rgba(22, 160, 133, 0.15))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 72,
                          fontWeight: 900,
                          color: 'rgba(255, 255, 255, 0.3)',
                          textTransform: 'uppercase',
                        }}
                      >
                        Antes
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 12,
                        left: 12,
                        px: 2,
                        py: 0.75,
                        borderRadius: 2,
                        background: 'rgba(0, 0, 0, 0.6)',
                        backdropFilter: 'blur(10px)',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#fff',
                          textTransform: 'uppercase',
                          letterSpacing: 1,
                        }}
                      >
                        Antes
                      </Typography>
                    </Box>
                  </Box>

                  {/* Depois */}
                  <Box
                    sx={{
                      flex: 1,
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(135deg, rgba(13, 183, 180, 0.25), rgba(22, 160, 133, 0.25))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 72,
                          fontWeight: 900,
                          color: 'rgba(255, 255, 255, 0.5)',
                          textTransform: 'uppercase',
                        }}
                      >
                        Depois
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        px: 2,
                        py: 0.75,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                        boxShadow: '0 4px 12px rgba(13, 183, 180, 0.4)',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: '#fff',
                          textTransform: 'uppercase',
                          letterSpacing: 1,
                        }}
                      >
                        Depois
                      </Typography>
                    </Box>
                  </Box>

                  {/* Divisor Central */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: 3,
                      height: '100%',
                      background: '#fff',
                      zIndex: 2,
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '4px solid #fff',
                      boxShadow: '0 8px 20px rgba(13, 183, 180, 0.4)',
                      zIndex: 3,
                    }}
                  >
                    <TrendingUpIcon sx={{ fontSize: 28, color: '#fff' }} />
                  </Box>
                </Box>

                {/* Informações */}
                <Box sx={{ p: 3.5 }}>
                  {/* Tratamento */}
                  <Typography
                    sx={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: '#1a1a2e',
                      mb: 1.5,
                      lineHeight: 1.3,
                    }}
                  >
                    {item.treatment}
                  </Typography>

                  {/* Resultado */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      mb: 1.5,
                      p: 2,
                      borderRadius: 2.5,
                      background: 'rgba(13, 183, 180, 0.08)',
                    }}
                  >
                    <VerifiedIcon sx={{ fontSize: 24, color: '#0db7b4' }} />
                    <Box>
                      <Typography
                        sx={{
                          fontSize: 16,
                          fontWeight: 700,
                          color: '#0db7b4',
                          lineHeight: 1.2,
                        }}
                      >
                        {item.result}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: '#6b7280',
                          fontWeight: 600,
                        }}
                      >
                        {item.time}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Rating */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {[...Array(item.rating)].map((_, i) => (
                      <StarIcon key={i} sx={{ fontSize: 20, color: '#fbbf24' }} />
                    ))}
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#1a1a2e',
                        ml: 0.5,
                      }}
                    >
                      {item.rating}.0
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: '#6b7280',
                        ml: 0.5,
                      }}
                    >
                      • Paciente satisfeito
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* CTA Final - Conversão */}
        <Box
          sx={{
            mt: 8,
            p: { xs: 5, md: 8 },
            borderRadius: 5,
            background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Background decoration */}
          <Box
            sx={{
              position: 'absolute',
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.1)',
              filter: 'blur(60px)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: -50,
              left: -50,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.1)',
              filter: 'blur(60px)',
            }}
          />

          <Box sx={{ position: 'relative', zIndex: 2 }}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                fontSize: { xs: 32, md: 48 },
                color: '#fff',
                mb: 2,
                lineHeight: 1.2,
              }}
            >
              Pronto para Transformar Seu Sorriso?
            </Typography>
            <Typography
              sx={{
                fontSize: { xs: 18, md: 22 },
                color: 'rgba(255, 255, 255, 0.95)',
                mb: 5,
                maxWidth: 700,
                mx: 'auto',
                lineHeight: 1.6,
              }}
            >
              Agende sua avaliação gratuita agora e descubra como podemos transformar seu sorriso em apenas 7 dias.
            </Typography>

            <Button
              variant="contained"
              size="large"
              startIcon={<WhatsAppIcon sx={{ fontSize: 28 }} />}
              onClick={onScheduleClick}
              sx={{
                px: 6,
                py: 2.5,
                fontSize: 20,
                fontWeight: 800,
                textTransform: 'none',
                borderRadius: 999,
                background: '#fff',
                color: '#0db7b4',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.25)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  background: '#fff',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
                  transform: 'translateY(-4px) scale(1.05)',
                },
              }}
            >
              Agendar Avaliação Gratuita
            </Button>

            <Typography
              sx={{
                fontSize: 14,
                color: 'rgba(255, 255, 255, 0.8)',
                mt: 3,
                fontWeight: 600,
              }}
            >
              ✓ Atendimento rápido • ✓ Sem compromisso • ✓ Totalmente gratuito
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
