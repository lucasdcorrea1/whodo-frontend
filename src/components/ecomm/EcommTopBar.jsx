// src/components/ecomm/EcommTopBar.jsx

import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Stack,
  Badge,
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
  InputBase,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";

import MenuIcon from "@mui/icons-material/Menu";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SearchIcon from "@mui/icons-material/Search";

import EcommNavLinks from "./EcommNavLinks";
import { useAuth } from "contexts/auth-reducer/auth";

const NAV_ITEMS = [
  { label: "Início", key: "home" },
  { label: "Coleções", key: "collections" },
  { label: "Stranger Things", key: "categories" },
];

export default function EcommTopBar({
  cartCount = 0,
  cartTotal = "0,00",
  activeNavKey,
  onNavClick,
  onCartClick,
  onLogoClick,
  onLoginClick,
  onSearch,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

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

  // ---------- LOGIN / LOGOUT ----------
  const handleLogin = () => {
    if (onLoginClick) {
      onLoginClick();
    } else {
      navigate("/login");
    }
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
    const name =
      user?.profile?.full_name ||
      user?.username ||
      user?.email ||
      "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (
      parts[0].charAt(0).toUpperCase() +
      parts[parts.length - 1].charAt(0).toUpperCase()
    );
  };

  // ---------- LOGO CLICK (sempre /ecomm se não vier handler) ----------
  const handleLogoClick = () => {
    if (onLogoClick) {
      onLogoClick();
    } else {
      navigate("/ecomm");
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          top: 0,
          zIndex: theme.zIndex.appBar + 2,
          backgroundColor: "rgba(255,255,255,0.92)",
          color: "#111",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
          backdropFilter: "saturate(180%) blur(20px)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)",
            pointerEvents: "none",
          },
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 64, md: 76 },
            px: { xs: 2, md: 5, lg: 8 },
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: { xs: 1.5, md: 3 },
          }}
        >
          {/* MENU MOBILE */}
          {isMobile && (
            <IconButton
              onClick={handleToggleDrawer}
              sx={{
                color: "#111",
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: "rgba(0,0,0,0.04)",
                  transform: "scale(1.05)",
                }
              }}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* LOGO - growfish */}
          <Box
            onClick={handleLogoClick}
            sx={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              flexShrink: 0,
              position: "relative",
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              "&:hover": {
                transform: "translateY(-1px)",
                "& .logo-text": {
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                },
              },
            }}
          >
            <Typography
              className="logo-text"
              variant="h5"
              sx={{
                fontWeight: 900,
                letterSpacing: -1,
                color: "#111",
                fontSize: { xs: 22, md: 26 },
                transition: "all 0.3s ease",
                fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              }}
            >
              VERSE
            </Typography>
          </Box>

          {/* DESKTOP NAV */}
          {!isMobile && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flex: 1,
                ml: { md: 3, lg: 4 },
                gap: 3,
              }}
            >
              <EcommNavLinks
                items={NAV_ITEMS}
                activeKey={activeNavKey}
                onNavClick={handleNavClick}
              />

              {/* Campo de busca */}
              <Box
                sx={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  minWidth: 280,
                  maxWidth: 320,
                }}
              >
                <SearchIcon
                  sx={{
                    position: "absolute",
                    left: 14,
                    fontSize: 20,
                    color: "#9ca3af",
                    pointerEvents: "none",
                    zIndex: 1,
                  }}
                />
                <InputBase
                  placeholder="Buscar produtos..."
                  value={searchValue}
                  onChange={handleSearchChange}
                  sx={{
                    width: "100%",
                    fontSize: 14,
                    fontWeight: 500,
                    px: 2,
                    pl: 5,
                    py: 1,
                    borderRadius: 999,
                    backgroundColor: "rgba(0, 0, 0, 0.03)",
                    border: "1px solid rgba(0, 0, 0, 0.06)",
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    "&:hover": {
                      backgroundColor: "rgba(0, 0, 0, 0.04)",
                      borderColor: "rgba(0, 0, 0, 0.1)",
                    },
                    "&.Mui-focused": {
                      backgroundColor: "#fff",
                      borderColor: "#667eea",
                      boxShadow: "0 0 0 3px rgba(102, 126, 234, 0.1)",
                    },
                    "& input::placeholder": {
                      color: "#9ca3af",
                      opacity: 1,
                    },
                  }}
                />
              </Box>
            </Box>
          )}

          {/* AÇÕES DIREITA */}
          <Stack
            direction="row"
            spacing={{ xs: 1.25, md: 2 }}
            alignItems="center"
          >
            {/* Total do carrinho no desktop (discreto) */}
            {!isMobile && (
              <Box
                sx={{
                  px: 2.5,
                  py: 0.75,
                  borderRadius: 999,
                  border: "1px solid rgba(0,0,0,0.08)",
                  backgroundColor: "rgba(0,0,0,0.02)",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "rgba(0,0,0,0.04)",
                    borderColor: "rgba(0,0,0,0.12)",
                    transform: "translateY(-1px)",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  },
                }}
              >
                <Typography
                  sx={{
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: 1.2,
                    color: "#6b7280",
                    fontWeight: 500,
                  }}
                >
                  Total
                </Typography>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "#111827",
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  R$ {cartTotal}
                </Typography>
              </Box>
            )}

            {/* Carrinho */}
            <IconButton
              onClick={onCartClick}
              sx={{
                color: "#111",
                position: "relative",
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: "rgba(0,0,0,0.04)",
                  transform: "scale(1.08)",
                },
              }}
            >
              <Badge
                badgeContent={cartCount}
                sx={{
                  "& .MuiBadge-badge": {
                    fontSize: 11,
                    fontWeight: 700,
                    minWidth: 20,
                    height: 20,
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    boxShadow: "0 2px 8px rgba(102, 126, 234, 0.4)",
                  },
                }}
              >
                <ShoppingCartOutlinedIcon sx={{ fontSize: 24 }} />
              </Badge>
            </IconButton>

            {/* Login / User desktop */}
            {!isMobile && (
              <>
                {!isLoggedIn ? (
                  <Button
                    variant="outlined"
                    startIcon={<PersonOutlineIcon />}
                    onClick={handleLogin}
                    sx={{
                      textTransform: "none",
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#111",
                      px: 2.5,
                      py: 0.75,
                      borderRadius: 999,
                      borderColor: "rgba(0,0,0,0.12)",
                      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        borderColor: "#667eea",
                        backgroundColor: "rgba(102, 126, 234, 0.04)",
                        transform: "translateY(-1px)",
                        boxShadow: "0 4px 12px rgba(102, 126, 234, 0.15)",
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
                      transition: "all 0.2s ease",
                      "&:hover": {
                        transform: "scale(1.08)",
                      },
                    }}
                  >
                    <Avatar
                      src={user?.profile?.image_profile || ""}
                      sx={{
                        width: 36,
                        height: 36,
                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        fontSize: 14,
                        fontWeight: 600,
                        border: "2px solid rgba(255,255,255,0.9)",
                        boxShadow: "0 2px 8px rgba(102, 126, 234, 0.3)",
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
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          sx: {
            mt: 1.5,
            borderRadius: 4,
            boxShadow:
              "0 20px 60px rgba(102, 126, 234, 0.2), 0 0 0 1px rgba(0,0,0,0.06)",
            p: 2,
            minWidth: 240,
            background: "rgba(255, 255, 255, 0.98)",
            backdropFilter: "blur(20px)",
          },
        }}
      >
        <Box sx={{ mb: 1.5, px: 0.5 }}>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: "#111827",
            }}
          >
            {user?.profile?.full_name || user?.username || "Usuário"}
          </Typography>
          <Typography
            sx={{
              fontSize: 11,
              color: "#6b7280",
            }}
          >
            {user?.email}
          </Typography>
        </Box>
        <Divider sx={{ mb: 1.5 }} />
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
          <Button
            size="small"
            onClick={() => {
              navigate("/console");
              handleCloseUserMenu();
            }}
            sx={{
              justifyContent: "flex-start",
              textTransform: "none",
              fontSize: 13,
              color: "#111827",
              fontWeight: 500,
              py: 1,
              px: 1.5,
              borderRadius: 2,
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "rgba(102, 126, 234, 0.08)",
                transform: "translateX(4px)",
              },
            }}
          >
            Painel principal
          </Button>
          <Button
            size="small"
            onClick={handleLogout}
            sx={{
              justifyContent: "flex-start",
              textTransform: "none",
              fontSize: 13,
              color: "#dc2626",
              fontWeight: 500,
              py: 1,
              px: 1.5,
              borderRadius: 2,
              transition: "all 0.2s ease",
              "&:hover": {
                backgroundColor: "rgba(220, 38, 38, 0.08)",
                transform: "translateX(4px)",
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
            width: 260,
            backgroundColor: "#ffffff",
            color: "#111",
            borderRight: "1px solid #e5e7eb",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" fontWeight={700}>
            VERSE
          </Typography>
        </Box>
        <Divider />

        <Box sx={{ flex: 1, overflowY: "auto" }}>
          <List>
            {NAV_ITEMS.map((item) => (
              <ListItem key={item.key} disablePadding>
                <ListItemButton
                  onClick={() => handleNavClick(item.key)}
                  sx={{ py: 1.6 }}
                >
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      sx: { fontSize: 15, fontWeight: 500 },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>

        <Divider />

        <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1 }}>
          {!isLoggedIn ? (
            <Button
              fullWidth
              variant="outlined"
              startIcon={<PersonOutlineIcon />}
              onClick={handleLogin}
              sx={{
                borderRadius: 999,
                borderColor: "#ddd",
                color: "#111",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  borderColor: "#bbb",
                  backgroundColor: "#fafafa",
                },
              }}
            >
              Login
            </Button>
          ) : (
            <Button
              fullWidth
              variant="outlined"
              startIcon={<PersonOutlineIcon />}
              onClick={handleLogout}
              sx={{
                borderRadius: 999,
                borderColor: "#ddd",
                color: "#111",
                fontWeight: 600,
                textTransform: "none",
                "&:hover": {
                  borderColor: "#bbb",
                  backgroundColor: "#fafafa",
                },
              }}
            >
              Sair
            </Button>
          )}
        </Box>
      </Drawer>
    </>
  );
}
