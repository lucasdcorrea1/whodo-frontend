// src/pages/dentists/components/TestimonialsSection.jsx

import React from 'react';
import { Box, Container, Typography, Grid, Card, Avatar, Rating } from '@mui/material';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import VerifiedIcon from '@mui/icons-material/Verified';

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Maria Silva',
      age: 42,
      treatment: 'Clareamento Dental',
      photo: null,
      initials: 'MS',
      rating: 5,
      text: 'Nunca imaginei que meu sorriso poderia ficar tão branco! O Dr. Douglas é extremamente atencioso e o procedimento foi completamente indolor. Em apenas uma sessão, meus dentes ficaram 8 tons mais brancos. Estou radiante!',
      date: 'Há 2 semanas',
      verified: true,
    },
    {
      name: 'João Pedro',
      age: 58,
      treatment: 'Prótese Dentária',
      photo: null,
      initials: 'JP',
      rating: 5,
      text: 'Depois de anos com dificuldade para mastigar, finalmente recuperei minha qualidade de vida! A prótese ficou perfeita, super confortável e com aparência totalmente natural. Família e amigos nem percebem que é prótese. Excelente trabalho!',
      date: 'Há 1 mês',
      verified: true,
    },
    {
      name: 'Ana Carolina',
      age: 35,
      treatment: 'Implante Dentário',
      photo: null,
      initials: 'AC',
      rating: 5,
      text: 'Melhor decisão que tomei! O implante mudou completamente minha autoestima. O Dr. Douglas explicou todo o processo com clareza, a recuperação foi tranquila e o resultado ficou impecável. Parece dente natural! Vale cada centavo.',
      date: 'Há 3 meses',
      verified: true,
    },
    {
      name: 'Carlos Mendes',
      age: 47,
      treatment: 'Clareamento Dental',
      photo: null,
      initials: 'CM',
      rating: 5,
      text: 'Profissional top! Fiz o clareamento para um evento importante e o resultado superou minhas expectativas. Atendimento impecável do início ao fim. Recomendo de olhos fechados!',
      date: 'Há 1 semana',
      verified: true,
    },
    {
      name: 'Fernanda Costa',
      age: 51,
      treatment: 'Dentadura',
      photo: null,
      initials: 'FC',
      rating: 5,
      text: 'Estava muito insegura, mas o Dr. Douglas me tranquilizou em cada etapa. A dentadura ficou linda, encaixa perfeitamente e me devolveu o sorriso. Voltei a sorrir sem vergonha. Gratidão eterna!',
      date: 'Há 2 meses',
      verified: true,
    },
    {
      name: 'Ricardo Santos',
      age: 39,
      treatment: 'Implante Dentário',
      photo: null,
      initials: 'RS',
      rating: 5,
      text: 'Tecnologia de ponta e atendimento humanizado! O implante foi colocado com total precisão. Recuperação rápida e sem dor. Hoje posso comer de tudo novamente. Muito satisfeito com o investimento!',
      date: 'Há 4 meses',
      verified: true,
    },
  ];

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
          top: -200,
          right: -200,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(13,183,180,0.08) 0%, rgba(13,183,180,0) 70%)',
          filter: 'blur(80px)',
        }}
      />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2 }}>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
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
            }}
          >
            <VerifiedIcon sx={{ fontSize: 18, color: '#0db7b4' }} />
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 700,
                color: '#0db7b4',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              Depoimentos Verificados
            </Typography>
          </Box>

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
            O Que Nossos Pacientes Dizem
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
            Mais de 2.500 sorrisos transformados. Veja o que dizem sobre nosso trabalho.
          </Typography>
        </Box>

        {/* Testimonials Grid */}
        <Grid container spacing={3}>
          {testimonials.map((testimonial, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  p: 4,
                  borderRadius: 4,
                  boxShadow: '0 8px 24px rgba(13, 183, 180, 0.12)',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  border: '1px solid rgba(13, 183, 180, 0.1)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 16px 40px rgba(13, 183, 180, 0.2)',
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 4,
                    background: 'linear-gradient(90deg, #0db7b4 0%, #16a085 100%)',
                  },
                }}
              >
                {/* Quote Icon */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 20,
                    right: 20,
                    opacity: 0.1,
                  }}
                >
                  <FormatQuoteIcon sx={{ fontSize: 72, color: '#0db7b4' }} />
                </Box>

                {/* Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, position: 'relative' }}>
                  <Avatar
                    sx={{
                      width: 56,
                      height: 56,
                      background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                      fontSize: 20,
                      fontWeight: 700,
                    }}
                  >
                    {testimonial.initials}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Typography
                        sx={{
                          fontSize: 17,
                          fontWeight: 800,
                          color: '#1a1a2e',
                        }}
                      >
                        {testimonial.name}
                      </Typography>
                      {testimonial.verified && (
                        <VerifiedIcon sx={{ fontSize: 16, color: '#0db7b4' }} />
                      )}
                    </Box>
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: '#6b7280',
                        fontWeight: 600,
                      }}
                    >
                      {testimonial.age} anos • {testimonial.treatment}
                    </Typography>
                  </Box>
                </Box>

                {/* Rating */}
                <Box sx={{ mb: 2.5 }}>
                  <Rating
                    value={testimonial.rating}
                    readOnly
                    size="small"
                    sx={{
                      '& .MuiRating-iconFilled': {
                        color: '#fbbf24',
                      },
                    }}
                  />
                </Box>

                {/* Testimonial Text */}
                <Typography
                  sx={{
                    fontSize: 15,
                    lineHeight: 1.8,
                    color: '#4b5563',
                    mb: 3,
                    position: 'relative',
                    fontStyle: 'italic',
                  }}
                >
                  "{testimonial.text}"
                </Typography>

                {/* Date */}
                <Typography
                  sx={{
                    fontSize: 12,
                    color: '#9ca3af',
                    fontWeight: 600,
                    mt: 'auto',
                  }}
                >
                  {testimonial.date}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Trust Badge */}
        <Box
          sx={{
            mt: 8,
            p: 4,
            borderRadius: 4,
            background: 'linear-gradient(135deg, rgba(13, 183, 180, 0.08) 0%, rgba(22, 160, 133, 0.08) 100%)',
            border: '2px dashed rgba(13, 183, 180, 0.2)',
            textAlign: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: 18, md: 22 },
              fontWeight: 800,
              color: '#1a1a2e',
              mb: 1,
            }}
          >
            Mais de 2.500 pacientes satisfeitos em 15+ anos de experiência
          </Typography>
          <Typography
            sx={{
              fontSize: 15,
              color: '#6b7280',
              fontWeight: 500,
            }}
          >
            Avaliação média de 4.9/5.0 baseada em 487 avaliações verificadas
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
