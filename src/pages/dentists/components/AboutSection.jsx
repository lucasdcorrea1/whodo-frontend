// src/pages/dentists/components/AboutSection.jsx

import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent } from '@mui/material';
import VerifiedIcon from '@mui/icons-material/Verified';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import FavoriteIcon from '@mui/icons-material/Favorite';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import ScienceIcon from '@mui/icons-material/Science';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import PsychologyIcon from '@mui/icons-material/Psychology';
import HealthAndSafetyIcon from '@mui/icons-material/HealthAndSafety';
import GroupsIcon from '@mui/icons-material/Groups';

export default function AboutSection() {
  const features = [
    {
      icon: <LocalHospitalIcon sx={{ fontSize: 40, color: '#0891b2' }} />,
      title: '15+ Anos',
      subtitle: 'De experiência',
    },
    {
      icon: <EmojiEventsIcon sx={{ fontSize: 40, color: '#0891b2' }} />,
      title: '2.500+',
      subtitle: 'Pacientes atendidos',
    },
    {
      icon: <VerifiedIcon sx={{ fontSize: 40, color: '#0891b2' }} />,
      title: '98.5%',
      subtitle: 'Taxa de sucesso',
    },
    {
      icon: <FavoriteIcon sx={{ fontSize: 40, color: '#0891b2' }} />,
      title: '4.9/5.0',
      subtitle: 'Avaliação média',
    },
  ];

  const differentials = [
    {
      icon: <PrecisionManufacturingIcon sx={{ fontSize: 48, color: '#0891b2' }} />,
      title: 'Tecnologia 3D',
      description: 'Escaneamento digital e planejamento 3D para resultados precisos e previsíveis.',
      color: '#06b6d4',
    },
    {
      icon: <ScienceIcon sx={{ fontSize: 48, color: '#0891b2' }} />,
      title: 'Materiais Premium',
      description: 'Utilizamos apenas materiais importados de primeira linha para garantir durabilidade.',
      color: '#0891b2',
    },
    {
      icon: <WorkspacePremiumIcon sx={{ fontSize: 48, color: '#0891b2' }} />,
      title: 'Certificações',
      description: 'Profissionais certificados e em constante atualização com as últimas técnicas.',
      color: '#06b6d4',
    },
    {
      icon: <PsychologyIcon sx={{ fontSize: 48, color: '#0891b2' }} />,
      title: 'Atendimento Humanizado',
      description: 'Cuidado individual com cada paciente, entendendo suas necessidades e expectativas.',
      color: '#0891b2',
    },
  ];

  const values = [
    {
      icon: <HealthAndSafetyIcon sx={{ fontSize: 40, color: '#fff' }} />,
      title: 'Excelência',
      description: 'Comprometimento com os mais altos padrões de qualidade em cada tratamento.',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    },
    {
      icon: <GroupsIcon sx={{ fontSize: 40, color: '#fff' }} />,
      title: 'Confiança',
      description: 'Transparência e ética em todas as nossas relações com os pacientes.',
      gradient: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)',
    },
    {
      icon: <FavoriteIcon sx={{ fontSize: 40, color: '#fff' }} />,
      title: 'Cuidado',
      description: 'Tratamento personalizado focado no bem-estar e satisfação de cada paciente.',
      gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    },
  ];

  return (
    <Box
      id="about"
      sx={{
        py: { xs: 8, md: 12 },
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fffe 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background decoration */}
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
            Sobre Nós
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: 18, md: 22 },
              color: '#6b7280',
              lineHeight: 1.6,
              maxWidth: 800,
              mx: 'auto',
            }}
          >
            No <strong>Oral Center Implantes</strong>, comandado pelo Dr. Douglas Muniz,
            oferecemos tratamentos odontológicos de excelência com tecnologia de ponta
            e atendimento humanizado.
          </Typography>
        </Box>

        {/* Stats Grid */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {features.map((feature, index) => (
            <Grid item xs={6} md={3} key={index}>
              <Box
                sx={{
                  p: 3,
                  borderRadius: 4,
                  background: '#fff',
                  border: '1px solid rgba(13, 183, 180, 0.1)',
                  boxShadow: '0 8px 24px rgba(13, 183, 180, 0.08)',
                  textAlign: 'center',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 16px 40px rgba(13, 183, 180, 0.15)',
                  },
                }}
              >
                <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                <Typography
                  sx={{
                    fontSize: { xs: 28, md: 36 },
                    fontWeight: 900,
                    color: '#1a1a2e',
                    lineHeight: 1,
                    mb: 0.5,
                  }}
                >
                  {feature.title}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 14,
                    color: '#6b7280',
                    fontWeight: 600,
                  }}
                >
                  {feature.subtitle}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        {/* Missão */}
        <Box
          sx={{
            p: { xs: 4, md: 6 },
            borderRadius: 5,
            background: 'linear-gradient(135deg, rgba(13, 183, 180, 0.08) 0%, rgba(22, 160, 133, 0.08) 100%)',
            border: '2px solid rgba(13, 183, 180, 0.15)',
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: 20, md: 24 },
              fontWeight: 800,
              color: '#1a1a2e',
              mb: 2,
              textAlign: 'center',
            }}
          >
            Nossa Missão
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: 16, md: 18 },
              color: '#4b5563',
              lineHeight: 1.8,
              textAlign: 'center',
              maxWidth: 700,
              mx: 'auto',
            }}
          >
            Transformar sorrisos e devolver autoestima através de tratamentos odontológicos
            de alta qualidade, utilizando as melhores tecnologias disponíveis e sempre
            priorizando o bem-estar e a satisfação dos nossos pacientes.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
