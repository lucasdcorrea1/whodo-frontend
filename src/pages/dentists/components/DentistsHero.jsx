// src/pages/dentists/components/DentistsHero.jsx

import React, { useState, useRef, useEffect } from 'react';
import { Box, Container, Typography, Button, Stack, IconButton } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';

export default function DentistsHero({ onScheduleClick }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(1); // 1 = video do doutor, 2 = consultorio

  useEffect(() => {
    // Garante que o vídeo inicie automaticamente
    if (videoRef.current) {
      const playVideo = async () => {
        try {
          // Começa mutado para permitir autoplay
          videoRef.current.muted = true;
          setIsMuted(true);
          await videoRef.current.play();

          // Tenta desmutar após 100ms
          setTimeout(() => {
            if (videoRef.current) {
              videoRef.current.muted = false;
              setIsMuted(false);
            }
          }, 100);
        } catch (error) {
          console.log('Autoplay blocked:', error);
          setIsPlaying(false);
        }
      };

      playVideo();

      // Adiciona listener para desmutar ao primeiro toque/click
      const handleFirstInteraction = () => {
        if (videoRef.current && videoRef.current.muted) {
          videoRef.current.muted = false;
          setIsMuted(false);
        }
        document.removeEventListener('click', handleFirstInteraction);
        document.removeEventListener('touchstart', handleFirstInteraction);
      };

      document.addEventListener('click', handleFirstInteraction);
      document.addEventListener('touchstart', handleFirstInteraction);

      return () => {
        document.removeEventListener('click', handleFirstInteraction);
        document.removeEventListener('touchstart', handleFirstInteraction);
      };
    }
  }, []);

  const handleSchedule = () => {
    // Abre WhatsApp do Dr Douglas Muniz
    const phoneNumber = '5516991589830';
    const message = encodeURIComponent('Olá! Gostaria de agendar uma avaliação gratuita.');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteToggle = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVideoClick = () => {
    handlePlayPause();
  };

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: { xs: '85vh', md: '90vh' },
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #ffffff 0%, #f0fdfc 50%, #e6f7f6 100%)',
        overflow: 'hidden',
        pt: { xs: 4, md: 6 },
        pb: { xs: 6, md: 8 },
      }}
    >
      {/* Background Elements */}
      <Box
        sx={{
          position: 'absolute',
          top: -100,
          right: -100,
          width: 500,
          height: 500,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.2) 0%, rgba(6,182,212,0) 70%)',
          filter: 'blur(80px)',
          animation: 'pulse 8s ease-in-out infinite',
          '@keyframes pulse': {
            '0%, 100%': { transform: 'scale(1)', opacity: 0.6 },
            '50%': { transform: 'scale(1.2)', opacity: 0.9 },
          },
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -150,
          left: -150,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14,165,233,0.15) 0%, rgba(14,165,233,0) 70%)',
          filter: 'blur(100px)',
          animation: 'float 10s ease-in-out infinite',
          '@keyframes float': {
            '0%, 100%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-30px)' },
          },
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            gap: { xs: 5, sm: 6, md: 6, lg: 8 },
          }}
        >
          {/* LADO ESQUERDO - Conteúdo */}
          <Box sx={{
            flex: 1,
            textAlign: { xs: 'center', md: 'left' },
            order: { xs: 2, md: 1 },
            px: { xs: 1, sm: 2, md: 0 },
          }}>
            {/* Badge de Destaque */}
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 2.5,
                py: 1,
                mb: 3,
                borderRadius: 999,
                background: 'linear-gradient(135deg, rgba(6,182,212,0.15) 0%, rgba(14,165,233,0.1) 100%)',
                border: '2px solid rgba(6,182,212,0.3)',
                animation: 'slideDown 0.6s ease-out',
                '@keyframes slideDown': {
                  from: { opacity: 0, transform: 'translateY(-20px)' },
                  to: { opacity: 1, transform: 'translateY(0)' },
                },
              }}
            >
              <LocalOfferIcon sx={{ fontSize: 18, color: '#0891b2' }} />
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#0891b2',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                Avaliação Gratuita por Tempo Limitado
              </Typography>
            </Box>

            {/* Título Principal */}
            <Typography
              variant="h1"
              sx={{
                fontWeight: 900,
                fontSize: { xs: 36, sm: 48, md: 56, lg: 68 },
                lineHeight: 1.15,
                letterSpacing: { xs: -1, md: -2 },
                mb: { xs: 2, md: 2.5 },
                background: 'linear-gradient(135deg, #0f172a 0%, #0891b2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                animation: 'fadeIn 0.8s ease-out',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'translateY(20px)' },
                  to: { opacity: 1, transform: 'translateY(0)' },
                },
              }}
            >
              Seu Sorriso dos Sonhos em{' '}
              <Box
                component="span"
                sx={{
                  background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  position: 'relative',
                  display: 'inline-block',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: 8,
                    left: 0,
                    right: 0,
                    height: 12,
                    background: 'rgba(6,182,212,0.25)',
                    zIndex: -1,
                    borderRadius: 2,
                  },
                }}
              >
                7 Dias
              </Box>
            </Typography>

            {/* Subtítulo */}
            <Typography
              variant="h5"
              sx={{
                fontSize: { xs: 18, md: 22 },
                fontWeight: 400,
                color: '#4b5563',
                mb: 4,
                lineHeight: 1.6,
                maxWidth: 540,
                mx: { xs: 'auto', md: 0 },
              }}
            >
              Lentes de contato dental com tecnologia 3D. Resultado natural e
              duradouro. <strong>Sem dor, sem desgaste.</strong>
            </Typography>

            {/* Benefícios Rápidos */}
            <Stack
              spacing={1.5}
              sx={{
                mb: 4,
                alignItems: { xs: 'center', md: 'flex-start' },
              }}
            >
              {[
                'Resultado em 7 dias',
                'Atendimento personalizado',
              ].map((benefit, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    animation: `slideRight ${0.5 + index * 0.1}s ease-out`,
                    '@keyframes slideRight': {
                      from: { opacity: 0, transform: 'translateX(-20px)' },
                      to: { opacity: 1, transform: 'translateX(0)' },
                    },
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 24, color: '#0891b2' }} />
                  <Typography
                    sx={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: '#0f172a',
                    }}
                  >
                    {benefit}
                  </Typography>
                </Box>
              ))}
            </Stack>

            {/* CTAs */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 2, sm: 2.5 }}
              sx={{
                mb: 4,
                justifyContent: { xs: 'center', md: 'flex-start' },
                width: { xs: '100%', sm: 'auto' },
              }}
            >
              <Button
                variant="contained"
                size="large"
                startIcon={<CalendarMonthIcon />}
                onClick={handleSchedule}
                fullWidth={{ xs: true, sm: false }}
                sx={{
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1.5, sm: 1.8 },
                  fontSize: { xs: 15, sm: 16 },
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                  color: '#fff',
                  boxShadow: '0 8px 24px rgba(6,182,212,0.4)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  animation: 'scaleIn 0.6s ease-out 0.3s backwards',
                  '@keyframes scaleIn': {
                    from: { opacity: 0, transform: 'scale(0.9)' },
                    to: { opacity: 1, transform: 'scale(1)' },
                  },
                  '&:hover': {
                    background: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)',
                    boxShadow: '0 12px 32px rgba(6,182,212,0.5)',
                    transform: 'translateY(-3px) scale(1.02)',
                  },
                }}
              >
                Agendar Avaliação Gratuita
              </Button>

              <Button
                variant="outlined"
                size="large"
                fullWidth={{ xs: true, sm: false }}
                sx={{
                  px: { xs: 3, sm: 4 },
                  py: { xs: 1.5, sm: 1.8 },
                  fontSize: { xs: 15, sm: 16 },
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 999,
                  borderColor: '#06b6d4',
                  color: '#0891b2',
                  borderWidth: 2,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    borderWidth: 2,
                    borderColor: '#0891b2',
                    backgroundColor: 'rgba(6,182,212,0.1)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Ver Antes e Depois
              </Button>
            </Stack>

          </Box>

          {/* LADO DIREITO - Vídeo do Dr Douglas */}
          <Box
            sx={{
              flex: 1,
              position: 'relative',
              maxWidth: { xs: '100%', md: '90%', lg: '100%' },
              width: '100%',
              order: { xs: 1, md: 2 },
            }}
          >
            {/* Card Principal com Vídeo */}
            <Box
              sx={{
                position: 'relative',
                borderRadius: 6,
                overflow: 'hidden',
                boxShadow: '0 30px 60px rgba(13, 183, 180, 0.25)',
                background: '#000',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  boxShadow: '0 40px 80px rgba(13, 183, 180, 0.35)',
                  transform: 'translateY(-4px)',
                },
              }}
              onClick={handleVideoClick}
            >
              {/* Vídeo do Dr Douglas Muniz */}
              <Box
                component="video"
                ref={videoRef}
                autoPlay
                muted
                playsInline
                onEnded={() => {
                  if (currentVideo === 1) {
                    // Primeiro vídeo acabou, trocar para o segundo
                    setCurrentVideo(2);
                    if (videoRef.current) {
                      videoRef.current.src = '/dentist/consultorio.mp4';
                      videoRef.current.play();
                    }
                  } else {
                    // Segundo vídeo acabou, voltar para o primeiro
                    setCurrentVideo(1);
                    if (videoRef.current) {
                      videoRef.current.src = '/dentist/video-demo.mp4';
                      videoRef.current.play();
                    }
                  }
                }}
                onPlay={() => {
                  setIsPlaying(true);
                  if (videoRef.current) {
                    videoRef.current.muted = false;
                    setIsMuted(false);
                  }
                }}
                sx={{
                  width: '100%',
                  height: 'auto',
                  minHeight: { xs: '320px', sm: '400px', md: '450px' },
                  maxHeight: { md: '550px' },
                  display: 'block',
                  objectFit: 'contain',
                }}
              >
                <source src="/dentist/video-demo.mp4" type="video/mp4" />
                Seu navegador não suporta vídeos.
              </Box>

              {/* Overlay com Play Button (quando pausado) */}
              {!isPlaying && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(0, 0, 0, 0.3)',
                    backdropFilter: 'blur(2px)',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <Box
                    sx={{
                      width: 90,
                      height: 90,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 12px 32px rgba(13, 183, 180, 0.6)',
                      transition: 'all 0.3s ease',
                      animation: 'pulse 2s ease-in-out infinite',
                      '@keyframes pulse': {
                        '0%, 100%': {
                          transform: 'scale(1)',
                          boxShadow: '0 12px 32px rgba(13, 183, 180, 0.6)',
                        },
                        '50%': {
                          transform: 'scale(1.15)',
                          boxShadow: '0 16px 40px rgba(13, 183, 180, 0.8)',
                        },
                      },
                      '&:hover': {
                        transform: 'scale(1.2)',
                      },
                    }}
                  >
                    <PlayArrowIcon sx={{ fontSize: 54, color: '#fff', ml: 0.5 }} />
                  </Box>
                </Box>
              )}

              {/* Controles Customizados (quando reproduzindo) */}
              {isPlaying && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    opacity: 0,
                    transition: 'opacity 0.3s ease',
                    '&:hover': {
                      opacity: 1,
                    },
                  }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <IconButton
                    onClick={handlePlayPause}
                    sx={{
                      color: '#fff',
                      '&:hover': {
                        background: 'rgba(13, 183, 180, 0.2)',
                      },
                    }}
                  >
                    {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
                  </IconButton>

                  <IconButton
                    onClick={handleMuteToggle}
                    sx={{
                      color: '#fff',
                      ml: 'auto',
                      '&:hover': {
                        background: 'rgba(13, 183, 180, 0.2)',
                      },
                    }}
                  >
                    {isMuted ? <VolumeOffIcon /> : <VolumeUpIcon />}
                  </IconButton>
                </Box>
              )}

              {/* Badge do Dr Douglas - Topo (só aparece no primeiro vídeo) */}
              {currentVideo === 1 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 20,
                    left: 20,
                    px: 2.5,
                    py: 1.5,
                    borderRadius: 4,
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    zIndex: 10,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#22c55e',
                      animation: 'blink 2s ease-in-out infinite',
                      '@keyframes blink': {
                        '0%, 100%': { opacity: 1 },
                        '50%': { opacity: 0.3 },
                      },
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#1a1a2e',
                    }}
                  >
                    Dr Douglas Muniz
                  </Typography>
                </Box>
              )}

              {/* Badge do Consultório - Topo (só aparece no segundo vídeo) */}
              {currentVideo === 2 && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 20,
                    left: 20,
                    px: 2.5,
                    py: 1.5,
                    borderRadius: 4,
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    zIndex: 10,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: '#1a1a2e',
                    }}
                  >
                    Nosso Consultório
                  </Typography>
                </Box>
              )}

            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
