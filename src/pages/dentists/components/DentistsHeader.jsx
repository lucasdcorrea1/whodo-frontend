// src/pages/dentists/components/DentistsHeader.jsx

import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Stack,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery,
  Divider,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

import MenuIcon from '@mui/icons-material/Menu';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import LocalPhoneOutlinedIcon from '@mui/icons-material/LocalPhoneOutlined';

const NAV_ITEMS = [
  { label: 'Início', key: 'home' },
  { label: 'Tratamentos', key: 'treatments' },
  { label: 'Sobre Nós', key: 'about' },
  { label: 'Contato', key: 'contact' },
];

export default function DentistsHeader({ activeNavKey, onNavClick }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navigate = useNavigate();

  const handleToggleDrawer = () => setDrawerOpen((prev) => !prev);

  const handleNavClick = (key) => {
    onNavClick?.(key);
    setDrawerOpen(false);
  };

  const handleLogoClick = () => {
    navigate('/dentistas');
  };

  const handleScheduleClick = () => {
    // Abre WhatsApp do Dr Douglas Muniz
    const phoneNumber = '5516991589830';
    const message = encodeURIComponent('Olá! Gostaria de agendar uma avaliação gratuita.');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          top: 0,
          zIndex: theme.zIndex.appBar + 2,
          backgroundColor: 'rgba(255,255,255,0.95)',
          color: '#1a1a2e',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          backdropFilter: 'saturate(180%) blur(20px)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 64, md: 76 },
            px: { xs: 2, md: 5, lg: 8 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: { xs: 1.5, md: 3 },
          }}
        >
          {/* MENU MOBILE */}
          {isMobile && (
            <IconButton
              onClick={handleToggleDrawer}
              sx={{
                color: '#1a1a2e',
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: 'rgba(13, 183, 180, 0.08)',
                  transform: 'scale(1.05)',
                },
              }}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* LOGO / BRAND */}
          <Box
            onClick={handleLogoClick}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              cursor: 'pointer',
              flexShrink: 0,
              position: 'relative',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: 'translateY(-2px)',
              },
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: 18, md: 22 },
                fontWeight: 900,
                letterSpacing: -0.5,
                background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1,
              }}
            >
              Oral Center Franca
            </Typography>
            <Typography
              sx={{
                fontSize: { xs: 10, md: 11 },
                fontWeight: 600,
                color: '#6b7280',
                letterSpacing: 0.5,
                mt: 0.3,
              }}
            >
              Dr Douglas Muniz
            </Typography>
          </Box>

          {/* DESKTOP NAV */}
          {!isMobile && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                ml: { md: 3, lg: 4 },
                gap: 1,
              }}
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeNavKey === item.key;
                return (
                  <Button
                    key={item.key}
                    onClick={() => handleNavClick(item.key)}
                    sx={{
                      textTransform: 'none',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#0891b2' : '#64748b',
                      borderRadius: 999,
                      px: 2.5,
                      py: 0.9,
                      fontSize: 14,
                      position: 'relative',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      backgroundColor: isActive ? 'rgba(6,182,212,0.1)' : 'transparent',
                      '&:hover': {
                        color: '#0891b2',
                        backgroundColor: 'rgba(6,182,212,0.15)',
                        transform: 'translateY(-2px)',
                      },
                      '&::before': isActive
                        ? {
                            content: '""',
                            position: 'absolute',
                            bottom: 0,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '60%',
                            height: '2px',
                            background: 'linear-gradient(90deg, #06b6d4 0%, #0891b2 100%)',
                            borderRadius: '2px 2px 0 0',
                          }
                        : {},
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>
          )}

          {/* AÇÕES DIREITA */}
          <Stack direction="row" spacing={{ xs: 1, md: 2 }} alignItems="center">
            {/* Telefone (desktop) */}
            {!isMobile && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 2,
                  py: 0.75,
                  borderRadius: 999,
                  border: '1px solid rgba(0,0,0,0.08)',
                  backgroundColor: 'rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  '&:hover': {
                    borderColor: '#06b6d4',
                    backgroundColor: 'rgba(6,182,212,0.06)',
                  },
                }}
              >
                <LocalPhoneOutlinedIcon sx={{ fontSize: 18, color: '#0891b2' }} />
                <Typography
                  component="a"
                  href="tel:+5516991589830"
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#0f172a',
                    textDecoration: 'none',
                    '&:hover': {
                      color: '#0891b2',
                    },
                  }}
                >
                  (16) 99158-9830
                </Typography>
              </Box>
            )}

            {/* Botão Agendar */}
            <Button
              variant="contained"
              startIcon={<CalendarMonthOutlinedIcon />}
              onClick={handleScheduleClick}
              sx={{
                textTransform: 'none',
                fontSize: 14,
                fontWeight: 700,
                px: { xs: 2, md: 3 },
                py: 1,
                borderRadius: 999,
                background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(6,182,212,0.35)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)',
                  boxShadow: '0 6px 20px rgba(6,182,212,0.45)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Agendar
            </Button>

          </Stack>
        </Toolbar>
      </AppBar>

      {/* DRAWER MOBILE */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={handleToggleDrawer}
        PaperProps={{
          sx: {
            width: 280,
            backgroundColor: '#ffffff',
            color: '#1a1a2e',
            borderRight: 'none',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          },
        }}
      >
        <Box sx={{ p: 3, pb: 2 }}>
          <Typography
            sx={{
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: -0.5,
              background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1,
              mb: 0.5,
            }}
          >
            Oral Center Franca
          </Typography>
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 600,
              color: '#6b7280',
              letterSpacing: 0.5,
            }}
          >
            Dr Douglas Muniz
          </Typography>
        </Box>
        <Divider sx={{ borderColor: 'rgba(0, 0, 0, 0.06)' }} />

        <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
          <List sx={{ py: 0 }}>
            {NAV_ITEMS.map((item) => {
              const isActive = activeNavKey === item.key;
              return (
                <ListItem key={item.key} disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => handleNavClick(item.key)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      borderRadius: 3,
                      transition: 'all 0.2s ease',
                      backgroundColor: isActive ? 'rgba(6,182,212,0.1)' : 'transparent',
                      '&:hover': {
                        backgroundColor: isActive
                          ? 'rgba(6,182,212,0.15)'
                          : 'rgba(0, 0, 0, 0.04)',
                        transform: 'translateX(4px)',
                      },
                    }}
                  >
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        sx: {
                          fontSize: 15,
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? '#0891b2' : '#64748b',
                        },
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>

      </Drawer>
    </>
  );
}
