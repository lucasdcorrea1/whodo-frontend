// src/pages/dentists/components/DentistsFooter.jsx

import React from 'react';
import { Box, Container, Typography, IconButton } from '@mui/material';
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

export default function DentistsFooter() {
  const currentYear = new Date().getFullYear();

  const handleInstagram = () => {
    window.open('https://www.instagram.com/oralcenter.franca', '_blank');
  };

  const handleFacebook = () => {
    window.open('https://www.facebook.com/profile.php?id=61584854638211', '_blank');
  };

  const handleWhatsApp = () => {
    const phoneNumber = '5516991589830';
    const message = encodeURIComponent('Olá! Gostaria de agendar uma avaliação gratuita.');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <Box
      component="footer"
      sx={{
        py: 5,
        background: 'linear-gradient(135deg, #f8fffe 0%, #e6fffd 100%)',
        borderTop: '3px solid #0db7b4',
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 3,
          }}
        >
          {/* Copyright */}
          <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
            <Typography
              sx={{
                fontSize: 20,
                fontWeight: 800,
                color: '#1a1a2e',
                mb: 0.5,
              }}
            >
              Oral Center Implantes
            </Typography>
            <Typography
              sx={{
                fontSize: 14,
                color: '#6b7280',
                fontWeight: 600,
              }}
            >
              © {currentYear} Todos os direitos reservados
            </Typography>
          </Box>

          {/* Redes Sociais */}
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <Typography
              sx={{
                fontSize: 15,
                color: '#1a1a2e',
                fontWeight: 700,
                mr: 1,
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Siga-nos:
            </Typography>

            <IconButton
              onClick={handleInstagram}
              sx={{
                width: 50,
                height: 50,
                background: 'linear-gradient(135deg, #E1306C 0%, #C13584 50%, #833AB4 100%)',
                color: '#fff',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(225, 48, 108, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #C13584 0%, #833AB4 50%, #5B51D8 100%)',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 6px 16px rgba(225, 48, 108, 0.4)',
                },
              }}
            >
              <InstagramIcon />
            </IconButton>

            <IconButton
              onClick={handleFacebook}
              sx={{
                width: 50,
                height: 50,
                background: '#1877F2',
                color: '#fff',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(24, 119, 242, 0.3)',
                '&:hover': {
                  background: '#166FE5',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 6px 16px rgba(24, 119, 242, 0.4)',
                },
              }}
            >
              <FacebookIcon />
            </IconButton>

            <IconButton
              onClick={handleWhatsApp}
              sx={{
                width: 50,
                height: 50,
                background: '#25D366',
                color: '#fff',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)',
                '&:hover': {
                  background: '#20BA5A',
                  transform: 'translateY(-3px)',
                  boxShadow: '0 6px 16px rgba(37, 211, 102, 0.4)',
                },
              }}
            >
              <WhatsAppIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Informações adicionais */}
        <Box
          sx={{
            mt: 4,
            pt: 3,
            borderTop: '2px solid rgba(13, 183, 180, 0.2)',
            textAlign: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: 14,
              color: '#6b7280',
              fontWeight: 600,
            }}
          >
            Rua Voluntários da Franca, 1000 - Centro, Franca - SP • (16) 99158-9830
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
