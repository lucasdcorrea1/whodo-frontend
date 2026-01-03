// src/pages/ecomm/collections/index.jsx

import React, { useState, useEffect } from "react";
import { Box, Container, Grid, Card, CardMedia, CardContent, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

import EcommTopBar from "../../../components/ecomm/EcommTopBar";
import CartSidebar from "../../../components/ecomm/CartSidebar";
import EcommFooter from "../../../components/ecomm/EcommFooter";
import { Drawer } from "@mui/material";

// Coleções disponíveis
const COLLECTIONS = [
  {
    id: 1,
    name: "Stranger Things",
    description: "Explore o Mundo Invertido com nossa coleção exclusiva inspirada na série que conquistou gerações.",
    image: "/assets/collections/stranger-things.jpg",
    itemCount: 12,
    tag: "Mais Popular",
    route: "/ecomm/produtos",
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
  {
    id: 2,
    name: "The Last of Us",
    description: "Sobreviva com estilo. Coleção inspirada na jornada épica de Joel e Ellie.",
    image: "/assets/collections/tlou.jpg",
    itemCount: 8,
    tag: "Em Breve",
    route: "#",
    gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  },
  {
    id: 3,
    name: "The Witcher",
    description: "Magia e espada se encontram. Coleção inspirada no Continente e suas lendas.",
    image: "/assets/collections/witcher.jpg",
    itemCount: 10,
    tag: "Em Breve",
    route: "#",
    gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  },
];

export default function EcommCollectionsPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const handleChangeQuantity = (id, quantity) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((p) => p.id !== id));
      return;
    }
    setCartItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, quantity } : p))
    );
  };

  const handleClearCart = () => setCartItems([]);

  const cartTotal = cartItems
    .reduce((acc, item) => acc + item.price * item.quantity, 0)
    .toFixed(2);

  useEffect(() => {
    const prev = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#f5f5f5";
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, []);

  const handleCollectionClick = (collection) => {
    if (collection.route !== "#") {
      navigate(collection.route);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      {/* TOP BAR */}
      <EcommTopBar
        activeNavKey="collections"
        cartCount={cartItems.reduce((acc, i) => acc + i.quantity, 0)}
        cartTotal={cartTotal}
        onNavClick={(key) => {
          if (key === "home") navigate("/ecomm");
          if (key === "collections") navigate("/ecomm/colecoes");
          if (key === "categories") navigate("/ecomm/produtos");
        }}
        onCartClick={() => setCartOpen(true)}
        onLogoClick={() => navigate("/ecomm")}
        onLoginClick={() => navigate("/login")}
      />

      {/* HEADER DA PÁGINA */}
      <Box
        sx={{
          pt: 8,
          pb: 6,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "#fff",
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              mb: 2,
              fontSize: { xs: 32, md: 48 },
              letterSpacing: -1,
            }}
          >
            Nossas Coleções
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 400,
              opacity: 0.95,
              maxWidth: 600,
              fontSize: { xs: 16, md: 18 },
            }}
          >
            Explore universos paralelos através de nossas coleções exclusivas.
            Cada peça conta uma história única do Multiverso.
          </Typography>
        </Container>
      </Box>

      {/* GRID DE COLEÇÕES */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={4}>
          {COLLECTIONS.map((collection) => (
            <Grid item xs={12} md={6} lg={4} key={collection.id}>
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 4,
                  overflow: "hidden",
                  cursor: collection.route !== "#" ? "pointer" : "default",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  border: "1px solid rgba(0,0,0,0.06)",
                  "&:hover": {
                    transform: collection.route !== "#" ? "translateY(-8px)" : "none",
                    boxShadow: collection.route !== "#"
                      ? "0 20px 40px rgba(0,0,0,0.12)"
                      : "none",
                  },
                }}
                onClick={() => handleCollectionClick(collection)}
              >
                {/* Imagem/Placeholder */}
                <Box
                  sx={{
                    height: 280,
                    background: collection.gradient,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  {collection.tag && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 16,
                        right: 16,
                        px: 2,
                        py: 0.5,
                        borderRadius: 999,
                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                        backdropFilter: "blur(10px)",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 11,
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: 1,
                          color: "#111",
                        }}
                      >
                        {collection.tag}
                      </Typography>
                    </Box>
                  )}
                  <Typography
                    sx={{
                      fontSize: 64,
                      fontWeight: 900,
                      color: "rgba(255, 255, 255, 0.3)",
                      letterSpacing: -2,
                    }}
                  >
                    {collection.name.charAt(0)}
                  </Typography>
                </Box>

                <CardContent sx={{ p: 3, flex: 1 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 700,
                      mb: 1,
                      fontSize: 22,
                    }}
                  >
                    {collection.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#6b7280",
                      mb: 2,
                      lineHeight: 1.6,
                    }}
                  >
                    {collection.description}
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mt: "auto",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#9ca3af",
                        fontWeight: 600,
                      }}
                    >
                      {collection.itemCount} itens
                    </Typography>
                    {collection.route !== "#" && (
                      <Button
                        variant="text"
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          color: "#667eea",
                          "&:hover": {
                            backgroundColor: "rgba(102, 126, 234, 0.08)",
                          },
                        }}
                      >
                        Explorar →
                      </Button>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* FOOTER */}
      <EcommFooter />

      {/* CARRINHO LATERAL */}
      <Drawer
        anchor="right"
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 360, md: 380 },
            p: 2,
            backgroundColor: "#ffffff",
          },
        }}
      >
        <CartSidebar
          items={cartItems}
          total={cartTotal}
          onChangeQuantity={handleChangeQuantity}
          onClearCart={handleClearCart}
          onClose={() => setCartOpen(false)}
          onCheckout={() => {
            setCartOpen(false);
            navigate("/checkout");
          }}
        />
      </Drawer>
    </Box>
  );
}
