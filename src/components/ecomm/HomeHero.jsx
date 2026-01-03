import React from 'react';
import { Box, Container, Typography, Button, Stack } from '@mui/material';

export default function HomeHero({ onPrimaryCta }) {
  return (
    <Box
      sx={{
        background:
          'radial-gradient(circle at top left, #e3f2fd 0, #ffffff 55%)',
        borderBottom: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 4, md: 6 },
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'center',
          gap: { xs: 3, md: 6 }
        }}
      >
        {/* Texto */}
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="overline"
            color="primary"
            sx={{ letterSpacing: 1 }}
          >
            whodo store
          </Typography>

          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mt: 1,
              mb: 1,
              lineHeight: 1.2
            }}
          >
            Tudo para o seu setup<br />em um só lugar.
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 480, mb: 3 }}
          >
            Monitores, periféricos, áudio e muito mais. 
            Ofertas selecionadas para deixar seu ambiente de trabalho e jogos
            mais produtivo e confortável.
          </Typography>

          <Stack direction="row" spacing={2} alignItems="center">
            <Button
              variant="contained"
              size="large"
              onClick={onPrimaryCta}
            >
              Ver ofertas de hoje
            </Button>
            <Button variant="text" size="large">
              Ver todos os produtos
            </Button>
          </Stack>
        </Box>

        {/* Imagem / mock de vitrine */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center'
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 420,
              borderRadius: 4,
              overflow: 'hidden',
              boxShadow: 4,
              backgroundColor: '#000'
            }}
          >
            <img
              src="https://images.pexels.com/photos/5721903/pexels-photo-5721903.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Setup gamer"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
