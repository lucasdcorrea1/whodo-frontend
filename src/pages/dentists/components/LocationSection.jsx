// src/pages/dentists/components/LocationSection.jsx

import React, { useState } from 'react';
import { Box, Container, Typography, Button, Grid, Card } from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DirectionsIcon from '@mui/icons-material/Directions';
import PhoneIcon from '@mui/icons-material/Phone';

export default function LocationSection() {
  const [mapError, setMapError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  // Endereço do consultório
  const address = {
    name: 'Oral Center Implantes',
    street: 'Rua Voluntários da Franca, 1000',
    neighborhood: 'Centro',
    city: 'Franca',
    state: 'SP',
    zipCode: '14400-490',
    // Coordenadas exatas do Google Maps
    lat: '-20.5356924',
    lng: '-47.4055801',
    phone: '(16) 99158-9830',
  };

  const fullAddress = `${address.street}, ${address.neighborhood}, ${address.city} - ${address.state}, ${address.zipCode}`;
  const searchQuery = encodeURIComponent(`${address.name}, ${address.street}, ${address.city}, ${address.state}`);

  const handleGoogleMaps = () => {
    // Busca direta pelo nome + endereço completo e abre em modo de navegação
    window.open(`https://www.google.com/maps/search/?api=1&query=${searchQuery}`, '_blank');
  };

  const handleWaze = () => {
    // Abre no Waze com coordenadas exatas
    window.open(`https://www.waze.com/ul?ll=${address.lat},${address.lng}&navigate=yes&zoom=17`, '_blank');
  };

  const handleAppleMaps = () => {
    // Abre no Apple Maps com coordenadas exatas
    window.open(`https://maps.apple.com/?ll=${address.lat},${address.lng}&q=${searchQuery}&z=17`, '_blank');
  };

  const handlePhone = () => {
    window.open(`tel:+5516991589830`, '_blank');
  };

  const handleMapError = () => {
    if (retryCount < 2) {
      // Tenta recarregar o mapa até 2 vezes
      setTimeout(() => {
        setRetryCount(prev => prev + 1);
        setMapError(false);
      }, 1000);
    } else {
      // Após 2 tentativas, usa fallback
      setMapError(true);
    }
  };

  const handleRetryMap = () => {
    setRetryCount(0);
    setMapError(false);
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
      {/* Background decoration */}
      <Box
        sx={{
          position: 'absolute',
          top: -100,
          left: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(13,183,180,0.08) 0%, rgba(13,183,180,0) 70%)',
          filter: 'blur(80px)',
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
            Como Chegar
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Informações de Endereço */}
          <Grid item xs={12} md={6}>
            <Card
              sx={{
                p: 4,
                borderRadius: 4,
                boxShadow: '0 12px 32px rgba(13, 183, 180, 0.15)',
                border: '1px solid rgba(13, 183, 180, 0.1)',
                height: '100%',
              }}
            >
              {/* Endereço */}
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, rgba(13, 183, 180, 0.15) 0%, rgba(13, 183, 180, 0.08) 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid rgba(13, 183, 180, 0.2)',
                    }}
                  >
                    <LocationOnIcon sx={{ fontSize: 32, color: '#0db7b4' }} />
                  </Box>
                  <Typography
                    sx={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: '#1a1a2e',
                    }}
                  >
                    Localização
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#0db7b4',
                    lineHeight: 1.8,
                    ml: 9,
                    mb: 1,
                  }}
                >
                  {address.name}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 16,
                    color: '#4b5563',
                    lineHeight: 1.8,
                    ml: 9,
                  }}
                >
                  {address.street}<br />
                  {address.neighborhood}<br />
                  {address.city} - {address.state}<br />
                  CEP: {address.zipCode}
                </Typography>
              </Box>

              {/* Telefone */}
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, rgba(13, 183, 180, 0.15) 0%, rgba(13, 183, 180, 0.08) 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid rgba(13, 183, 180, 0.2)',
                    }}
                  >
                    <PhoneIcon sx={{ fontSize: 28, color: '#0db7b4' }} />
                  </Box>
                  <Typography
                    sx={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: '#1a1a2e',
                    }}
                  >
                    Telefone
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  onClick={handlePhone}
                  sx={{
                    ml: 9,
                    fontSize: 18,
                    fontWeight: 700,
                    color: '#0db7b4',
                    borderColor: '#0db7b4',
                    borderWidth: 2,
                    px: 3,
                    py: 1,
                    borderRadius: 2,
                    '&:hover': {
                      borderWidth: 2,
                      borderColor: '#0db7b4',
                      backgroundColor: 'rgba(13, 183, 180, 0.08)',
                    },
                  }}
                >
                  {address.phone}
                </Button>
              </Box>

              {/* Horário (opcional - você pode adicionar depois) */}
              <Box
                sx={{
                  p: 3,
                  borderRadius: 3,
                  background: 'rgba(13, 183, 180, 0.05)',
                  border: '1px dashed rgba(13, 183, 180, 0.2)',
                }}
              >
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: '#0db7b4',
                    mb: 1,
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                  }}
                >
                  Horário de Atendimento
                </Typography>
                <Typography
                  sx={{
                    fontSize: 15,
                    color: '#4b5563',
                    lineHeight: 1.6,
                  }}
                >
                  Segunda a Sexta: 8h às 18h<br />
                  Sábado: 8h às 12h
                </Typography>
              </Box>
            </Card>
          </Grid>

          {/* Botões de Navegação */}
          <Grid item xs={12} md={6}>
            <Card
              sx={{
                p: 4,
                borderRadius: 4,
                boxShadow: '0 12px 32px rgba(13, 183, 180, 0.15)',
                border: '1px solid rgba(13, 183, 180, 0.1)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                <DirectionsIcon sx={{ fontSize: 32, color: '#0db7b4' }} />
                <Typography
                  sx={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: '#1a1a2e',
                  }}
                >
                  Abrir no GPS
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Google Maps */}
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleGoogleMaps}
                  sx={{
                    py: 2,
                    fontSize: 16,
                    fontWeight: 700,
                    textTransform: 'none',
                    borderRadius: 3,
                    background: '#4285f4',
                    color: '#fff',
                    boxShadow: '0 8px 20px rgba(66, 133, 244, 0.3)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      background: '#3367d6',
                      boxShadow: '0 12px 28px rgba(66, 133, 244, 0.4)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Box
                    component="img"
                    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/%3E%3C/svg%3E"
                    sx={{ width: 24, height: 24, mr: 1.5 }}
                  />
                  Abrir no Google Maps
                </Button>

                {/* Waze */}
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleWaze}
                  sx={{
                    py: 2,
                    fontSize: 16,
                    fontWeight: 700,
                    textTransform: 'none',
                    borderRadius: 3,
                    background: '#33ccff',
                    color: '#fff',
                    boxShadow: '0 8px 20px rgba(51, 204, 255, 0.3)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      background: '#00b8f5',
                      boxShadow: '0 12px 28px rgba(51, 204, 255, 0.4)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Box
                    component="img"
                    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/%3E%3C/svg%3E"
                    sx={{ width: 24, height: 24, mr: 1.5 }}
                  />
                  Abrir no Waze
                </Button>

                {/* Apple Maps */}
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleAppleMaps}
                  sx={{
                    py: 2,
                    fontSize: 16,
                    fontWeight: 700,
                    textTransform: 'none',
                    borderRadius: 3,
                    background: '#000',
                    color: '#fff',
                    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      background: '#1a1a1a',
                      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.4)',
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  <Box
                    component="img"
                    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='white'%3E%3Cpath d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/%3E%3C/svg%3E"
                    sx={{ width: 24, height: 24, mr: 1.5 }}
                  />
                  Abrir no Apple Maps
                </Button>
              </Box>

              <Typography
                sx={{
                  fontSize: 13,
                  color: '#6b7280',
                  textAlign: 'center',
                  mt: 3,
                  fontWeight: 600,
                }}
              >
                Clique no botão para abrir a rota no seu app favorito
              </Typography>
            </Card>
          </Grid>
        </Grid>

        {/* Mapa OpenStreetMap */}
        <Box sx={{ mt: 6 }}>
          {/* Título do Mapa */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography
              sx={{
                fontSize: 18,
                fontWeight: 700,
                color: '#1a1a2e',
                mb: 1,
              }}
            >
              Veja nossa localização no mapa
            </Typography>
            <Typography
              sx={{
                fontSize: 14,
                color: '#6b7280',
                fontWeight: 500,
              }}
            >
              Clique nos botões acima para abrir a rota no seu GPS
            </Typography>
          </Box>

          <Box
            sx={{
              borderRadius: 4,
              overflow: 'hidden',
              boxShadow: '0 12px 32px rgba(13, 183, 180, 0.15)',
              border: '1px solid rgba(13, 183, 180, 0.1)',
              position: 'relative',
            }}
          >
            {!mapError ? (
              <iframe
                key={retryCount}
                width="100%"
                height="550"
                frameBorder="0"
                style={{ border: 0, display: 'block' }}
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${searchQuery}&zoom=17&center=${address.lat},${address.lng}`}
                allowFullScreen
                title="Mapa - Oral Center Implantes"
                onError={handleMapError}
              />
            ) : (
              // Fallback: OpenStreetMap
              <iframe
                width="100%"
                height="550"
                frameBorder="0"
                scrolling="no"
                marginHeight="0"
                marginWidth="0"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(address.lng)-0.015},${parseFloat(address.lat)-0.01},${parseFloat(address.lng)+0.015},${parseFloat(address.lat)+0.01}&layer=mapnik&marker=${address.lat},${address.lng}`}
                style={{ border: 0, display: 'block' }}
                title="Mapa - Oral Center Implantes"
              />
            )}

            <Box
              sx={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <Button
                variant="contained"
                onClick={handleGoogleMaps}
                sx={{
                  py: 2,
                  px: 5,
                  fontSize: 16,
                  fontWeight: 800,
                  textTransform: 'none',
                  borderRadius: 999,
                  background: '#fff',
                  color: '#0db7b4',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                  border: '3px solid #0db7b4',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    background: '#0db7b4',
                    color: '#fff',
                    boxShadow: '0 12px 32px rgba(13, 183, 180, 0.5)',
                    transform: 'scale(1.05)',
                  },
                }}
              >
                🗺️ Abrir Rota no GPS
              </Button>
              <Typography
                sx={{
                  fontSize: 12,
                  color: '#fff',
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  px: 2,
                  py: 0.5,
                  borderRadius: 999,
                  fontWeight: 600,
                }}
              >
                Oral Center Implantes - Centro de Franca
              </Typography>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
