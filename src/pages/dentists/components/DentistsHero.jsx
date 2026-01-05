// src/pages/dentists/components/DentistsHero.jsx

import React, { useState, useRef, useEffect } from 'react';
import { Box, Container, Typography, Button, Stack, Chip, Avatar, AvatarGroup, IconButton } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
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
        background: 'linear-gradient(135deg, #f8fffe 0%, #e6fffd 100%)',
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
          background: 'radial-gradient(circle, rgba(13,183,180,0.15) 0%, rgba(13,183,180,0) 70%)',
          filter: 'blur(60px)',
          animation: 'pulse 8s ease-in-out infinite',
          '@keyframes pulse': {
            '0%, 100%': { transform: 'scale(1)', opacity: 0.5 },
            '50%': { transform: 'scale(1.2)', opacity: 0.8 },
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
          background: 'radial-gradient(circle, rgba(22,160,133,0.12) 0%, rgba(22,160,133,0) 70%)',
          filter: 'blur(80px)',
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
            gap: { xs: 4, md: 6 },
          }}
        >
          {/* LADO ESQUERDO - Conteúdo */}
          <Box sx={{ flex: 1, textAlign: { xs: 'center', md: 'left' }, order: { xs: 2, md: 1 } }}>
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
                background: 'rgba(13, 183, 180, 0.1)',
                border: '1px solid rgba(13, 183, 180, 0.2)',
                animation: 'slideDown 0.6s ease-out',
                '@keyframes slideDown': {
                  from: { opacity: 0, transform: 'translateY(-20px)' },
                  to: { opacity: 1, transform: 'translateY(0)' },
                },
              }}
            >
              <LocalOfferIcon sx={{ fontSize: 18, color: '#0db7b4' }} />
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#0db7b4',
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
                fontSize: { xs: 42, sm: 52, md: 62, lg: 72 },
                lineHeight: 1.1,
                letterSpacing: -2,
                mb: 2.5,
                background: 'linear-gradient(135deg, #1a1a2e 0%, #0db7b4 100%)',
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
                  background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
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
                    background: 'rgba(13, 183, 180, 0.2)',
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
                'Aprovação em até 24h',
                'Parcelamento em até 12x sem juros',
                'Garantia de 5 anos',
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
                  <CheckCircleIcon sx={{ fontSize: 24, color: '#0db7b4' }} />
                  <Typography
                    sx={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: '#1a1a2e',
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
              spacing={2}
              sx={{
                mb: 4,
                justifyContent: { xs: 'center', md: 'flex-start' },
              }}
            >
              <Button
                variant="contained"
                size="large"
                startIcon={<CalendarMonthIcon />}
                onClick={handleSchedule}
                sx={{
                  px: 4,
                  py: 1.8,
                  fontSize: 16,
                  fontWeight: 700,
                  textTransform: 'none',
                  borderRadius: 999,
                  background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                  color: '#fff',
                  boxShadow: '0 8px 24px rgba(13, 183, 180, 0.4)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  animation: 'scaleIn 0.6s ease-out 0.3s backwards',
                  '@keyframes scaleIn': {
                    from: { opacity: 0, transform: 'scale(0.9)' },
                    to: { opacity: 1, transform: 'scale(1)' },
                  },
                  '&:hover': {
                    boxShadow: '0 12px 32px rgba(13, 183, 180, 0.5)',
                    transform: 'translateY(-3px) scale(1.02)',
                  },
                }}
              >
                Agendar Avaliação Gratuita
              </Button>

              <Button
                variant="outlined"
                size="large"
                sx={{
                  px: 4,
                  py: 1.8,
                  fontSize: 16,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 999,
                  borderColor: '#0db7b4',
                  color: '#0db7b4',
                  borderWidth: 2,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    borderWidth: 2,
                    borderColor: '#0db7b4',
                    backgroundColor: 'rgba(13, 183, 180, 0.08)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                Ver Antes e Depois
              </Button>
            </Stack>

            {/* Social Proof */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', md: 'flex-start' },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AvatarGroup max={4} sx={{ '& .MuiAvatar-root': { width: 32, height: 32, fontSize: 14, border: '2px solid #fff' } }}>
                  <Avatar sx={{ bgcolor: '#0db7b4' }}>J</Avatar>
                  <Avatar sx={{ bgcolor: '#16a085' }}>M</Avatar>
                  <Avatar sx={{ bgcolor: '#0db7b4' }}>A</Avatar>
                  <Avatar sx={{ bgcolor: '#16a085' }}>C</Avatar>
                </AvatarGroup>
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e' }}>
                    +2.500 pacientes
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <StarIcon key={star} sx={{ fontSize: 14, color: '#fbbf24' }} />
                    ))}
                    <Typography sx={{ fontSize: 12, color: '#6b7280', ml: 0.5 }}>
                      4.9/5.0
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box
                sx={{
                  px: 2,
                  py: 0.75,
                  borderRadius: 999,
                  backgroundColor: 'rgba(13, 183, 180, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <AccessTimeIcon sx={{ fontSize: 16, color: '#0db7b4' }} />
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#0db7b4' }}>
                  Apenas 3 vagas hoje
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* LADO DIREITO - Vídeo do Dr Douglas */}
          <Box
            sx={{
              flex: 1,
              position: 'relative',
              maxWidth: { xs: '100%', md: 520 },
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
              <video
                ref={videoRef}
                style={{
                  width: '100%',
                  height: 'auto',
                  minHeight: '320px',
                  display: 'block',
                }}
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
              >
                <source src="/dentist/video-demo.mp4" type="video/mp4" />
                Seu navegador não suporta vídeos.
              </video>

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

              {/* Badge Flutuante 1 - Resultado 7 Dias */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 20,
                  right: 20,
                  px: 2.5,
                  py: 1.5,
                  borderRadius: 4,
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  animation: 'bounce 3s ease-in-out infinite',
                  '@keyframes bounce': {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                  },
                  zIndex: 10,
                }}
              >
                <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#0db7b4', mb: 0.5 }}>
                  RESULTADO
                </Typography>
                <Typography sx={{ fontSize: 24, fontWeight: 900, color: '#1a1a2e' }}>
                  7 DIAS
                </Typography>
              </Box>

              {/* Badge Flutuante 2 - Parcelamento */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 20,
                  left: 20,
                  px: 2.5,
                  py: 1.5,
                  borderRadius: 4,
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  animation: 'bounce 3s ease-in-out infinite 0.5s',
                  zIndex: 10,
                }}
              >
                <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#0db7b4', mb: 0.5 }}>
                  PARCELAMENTO
                </Typography>
                <Typography sx={{ fontSize: 24, fontWeight: 900, color: '#1a1a2e' }}>
                  12X SEM JUROS
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
