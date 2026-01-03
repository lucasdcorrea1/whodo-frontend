// src/pages/dentists/components/DoctorVideoSection.jsx

import React, { useState, useRef } from 'react';
import { Box, Container, Typography, IconButton, Chip } from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import VerifiedIcon from '@mui/icons-material/Verified';

export default function DoctorVideoSection() {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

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
        py: { xs: 6, md: 10 },
        background: 'linear-gradient(180deg, #f8fffe 0%, #ffffff 100%)',
        position: 'relative',
      }}
    >
      <Container maxWidth="lg">
        {/* Header da Seção */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Chip
            icon={<VerifiedIcon />}
            label="Conheça o Dr Douglas Muniz"
            sx={{
              mb: 3,
              px: 2,
              py: 2.5,
              fontSize: 13,
              fontWeight: 700,
              background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
              color: '#fff',
              '& .MuiChip-icon': {
                color: '#fff',
              },
            }}
          />
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              fontSize: { xs: 36, md: 48 },
              letterSpacing: -1.5,
              mb: 2,
              background: 'linear-gradient(135deg, #1a1a2e 0%, #0db7b4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Uma Mensagem Especial Para Você
          </Typography>
          <Typography
            variant="h6"
            sx={{
              color: '#6b7280',
              fontWeight: 400,
              maxWidth: 700,
              mx: 'auto',
              fontSize: { xs: 16, md: 18 },
            }}
          >
            Descubra como transformar seu sorriso em apenas 7 dias com tecnologia
            de ponta e atendimento humanizado
          </Typography>
        </Box>

        {/* Container do Vídeo */}
        <Box
          sx={{
            position: 'relative',
            maxWidth: 900,
            mx: 'auto',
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
          {/* Vídeo */}
          <video
            ref={videoRef}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
            }}
            playsInline
            onEnded={() => setIsPlaying(false)}
          >
            <source src="/dentist/video-demo.MP4" type="video/mp4" />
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
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(13, 183, 180, 0.5)',
                  transition: 'all 0.3s ease',
                  animation: 'pulse 2s ease-in-out infinite',
                  '@keyframes pulse': {
                    '0%, 100%': {
                      transform: 'scale(1)',
                      boxShadow: '0 8px 24px rgba(13, 183, 180, 0.5)',
                    },
                    '50%': {
                      transform: 'scale(1.1)',
                      boxShadow: '0 12px 32px rgba(13, 183, 180, 0.7)',
                    },
                  },
                  '&:hover': {
                    transform: 'scale(1.15)',
                  },
                }}
              >
                <PlayArrowIcon sx={{ fontSize: 48, color: '#fff', ml: 0.5 }} />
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

          {/* Badge do Doutor */}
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
        </Box>

        {/* Informações Adicionais */}
        <Box
          sx={{
            mt: 6,
            textAlign: 'center',
            maxWidth: 800,
            mx: 'auto',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 3,
            }}
          >
            {[
              { number: '15+', label: 'Anos de Experiência' },
              { number: '2.500+', label: 'Pacientes Atendidos' },
              { number: '98%', label: 'Satisfação' },
            ].map((stat, index) => (
              <Box
                key={index}
                sx={{
                  px: 3,
                  py: 2,
                  borderRadius: 3,
                  background: 'rgba(13, 183, 180, 0.05)',
                  border: '1px solid rgba(13, 183, 180, 0.1)',
                  minWidth: 140,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 32,
                    fontWeight: 900,
                    background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 0.5,
                  }}
                >
                  {stat.number}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#6b7280',
                  }}
                >
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
