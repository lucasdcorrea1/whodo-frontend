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
  Popover,
  Avatar,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

import MenuIcon from '@mui/icons-material/Menu';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import LocalPhoneOutlinedIcon from '@mui/icons-material/LocalPhoneOutlined';

import { useAuth } from 'contexts/auth-reducer/auth';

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

  const [userAnchorEl, setUserAnchorEl] = useState(null);
  const userMenuOpen = Boolean(userAnchorEl);

  const navigate = useNavigate();
  const { state: authState, logout } = useAuth();
  const isLoggedIn = authState?.isLoggedIn;
  const user = authState?.user;

  const handleToggleDrawer = () => setDrawerOpen((prev) => !prev);

  const handleNavClick = (key) => {
    onNavClick?.(key);
    setDrawerOpen(false);
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleLogout = () => {
    logout();
    setUserAnchorEl(null);
  };

  const handleOpenUserMenu = (event) => {
    setUserAnchorEl(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setUserAnchorEl(null);
  };

  const getUserInitials = () => {
    const name = user?.profile?.full_name || user?.username || user?.email || 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (
      parts[0].charAt(0).toUpperCase() +
      parts[parts.length - 1].charAt(0).toUpperCase()
    );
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
                background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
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
                      color: isActive ? '#0db7b4' : '#6b7280',
                      borderRadius: 999,
                      px: 2.5,
                      py: 0.9,
                      fontSize: 14,
                      position: 'relative',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      backgroundColor: isActive ? 'rgba(13, 183, 180, 0.08)' : 'transparent',
                      '&:hover': {
                        color: '#0db7b4',
                        backgroundColor: 'rgba(13, 183, 180, 0.12)',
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
                            background: 'linear-gradient(90deg, #0db7b4 0%, #16a085 100%)',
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
                    borderColor: '#0db7b4',
                    backgroundColor: 'rgba(13, 183, 180, 0.04)',
                  },
                }}
              >
                <LocalPhoneOutlinedIcon sx={{ fontSize: 18, color: '#0db7b4' }} />
                <Typography
                  component="a"
                  href="tel:+5516991589830"
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#1a1a2e',
                    textDecoration: 'none',
                    '&:hover': {
                      color: '#0db7b4',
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
                background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                color: '#fff',
                boxShadow: '0 4px 12px rgba(13, 183, 180, 0.3)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(13, 183, 180, 0.4)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Agendar
            </Button>

            {/* Login / User desktop */}
            {!isMobile && (
              <>
                {!isLoggedIn ? (
                  <Button
                    variant="outlined"
                    startIcon={<PersonOutlineIcon />}
                    onClick={handleLogin}
                    sx={{
                      textTransform: 'none',
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#1a1a2e',
                      px: 2.5,
                      py: 0.75,
                      borderRadius: 999,
                      borderColor: 'rgba(0,0,0,0.12)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        borderColor: '#0db7b4',
                        backgroundColor: 'rgba(13, 183, 180, 0.04)',
                      },
                    }}
                  >
                    Entrar
                  </Button>
                ) : (
                  <IconButton
                    onClick={handleOpenUserMenu}
                    sx={{
                      p: 0.5,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        transform: 'scale(1.08)',
                      },
                    }}
                  >
                    <Avatar
                      src={user?.profile?.image_profile || ''}
                      sx={{
                        width: 36,
                        height: 36,
                        background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                        fontSize: 14,
                        fontWeight: 600,
                        border: '2px solid rgba(255,255,255,0.9)',
                        boxShadow: '0 2px 8px rgba(13, 183, 180, 0.3)',
                      }}
                    >
                      {!user?.profile?.image_profile && getUserInitials()}
                    </Avatar>
                  </IconButton>
                )}
              </>
            )}
          </Stack>
        </Toolbar>
      </AppBar>

      {/* MENU DO USUÁRIO (desktop) */}
      <Popover
        open={userMenuOpen}
        anchorEl={userAnchorEl}
        onClose={handleCloseUserMenu}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1.5,
              borderRadius: 4,
              boxShadow: '0 20px 60px rgba(13, 183, 180, 0.2), 0 0 0 1px rgba(0,0,0,0.06)',
              p: 2,
              minWidth: 240,
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(20px)',
            },
          },
        }}
      >
        <Box sx={{ mb: 1.5, px: 0.5 }}>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: '#111827',
            }}
          >
            {user?.profile?.full_name || user?.username || 'Usuário'}
          </Typography>
          <Typography
            sx={{
              fontSize: 11,
              color: '#6b7280',
            }}
          >
            {user?.email}
          </Typography>
        </Box>
        <Divider sx={{ mb: 1.5 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          <Button
            size="small"
            onClick={() => {
              navigate('/console');
              handleCloseUserMenu();
            }}
            sx={{
              justifyContent: 'flex-start',
              textTransform: 'none',
              fontSize: 13,
              color: '#111827',
              fontWeight: 500,
              py: 1,
              px: 1.5,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'rgba(13, 183, 180, 0.08)',
                transform: 'translateX(4px)',
              },
            }}
          >
            Painel principal
          </Button>
          <Button
            size="small"
            onClick={handleLogout}
            sx={{
              justifyContent: 'flex-start',
              textTransform: 'none',
              fontSize: 13,
              color: '#dc2626',
              fontWeight: 500,
              py: 1,
              px: 1.5,
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'rgba(220, 38, 38, 0.08)',
                transform: 'translateX(4px)',
              },
            }}
          >
            Sair
          </Button>
        </Box>
      </Popover>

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
              background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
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
                      backgroundColor: isActive ? 'rgba(13, 183, 180, 0.08)' : 'transparent',
                      '&:hover': {
                        backgroundColor: isActive
                          ? 'rgba(13, 183, 180, 0.12)'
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
                          color: isActive ? '#0db7b4' : '#6b7280',
                        },
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>

        <Divider sx={{ borderColor: 'rgba(0, 0, 0, 0.06)' }} />

        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {!isLoggedIn ? (
            <Button
              fullWidth
              variant="contained"
              startIcon={<PersonOutlineIcon />}
              onClick={handleLogin}
              sx={{
                borderRadius: 999,
                background: 'linear-gradient(135deg, #0db7b4 0%, #16a085 100%)',
                color: '#fff',
                fontWeight: 700,
                textTransform: 'none',
                py: 1.2,
                boxShadow: '0 4px 12px rgba(13, 183, 180, 0.3)',
                '&:hover': {
                  boxShadow: '0 6px 20px rgba(13, 183, 180, 0.4)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Entrar
            </Button>
          ) : (
            <>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  navigate('/console');
                  handleToggleDrawer();
                }}
                sx={{
                  borderRadius: 999,
                  borderColor: 'rgba(0, 0, 0, 0.12)',
                  color: '#1a1a2e',
                  fontWeight: 600,
                  textTransform: 'none',
                  py: 1,
                  '&:hover': {
                    borderColor: '#0db7b4',
                    backgroundColor: 'rgba(13, 183, 180, 0.04)',
                  },
                }}
              >
                Painel principal
              </Button>
              <Button
                fullWidth
                variant="text"
                onClick={handleLogout}
                sx={{
                  borderRadius: 999,
                  color: '#dc2626',
                  fontWeight: 600,
                  textTransform: 'none',
                  py: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(220, 38, 38, 0.08)',
                  },
                }}
              >
                Sair
              </Button>
            </>
          )}
        </Box>
      </Drawer>
    </>
  );
}
