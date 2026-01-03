// src/pages/ecomm/index.jsx

import React, { useState, useEffect } from "react";
import { Box, Container, Drawer } from "@mui/material";
import { useNavigate } from "react-router-dom";

import EcommTopBar from "../../components/ecomm/EcommTopBar";
import CartSidebar from "../../components/ecomm/CartSidebar";

import EcommHero from "./components/EcommHero";
import VibeCarousel from "./components/VibeCarousel";
import EcommFooter from "../../components/ecomm/EcommFooter";

// ---------------------- PRODUTOS ----------------------

const PRODUCTS = [
  {
    id: 1,
    name: "Stranger Things · Shadow Edition",
    color: "Preto Demogorgon",
    price: 149.9, // preço pré-venda
    originalPrice: 189.9, // preço cheio
    description:
      "Base preta profunda como o Mundo Invertido. Arte exclusiva que captura a essência sombria de Hawkins. Para os fãs de verdade.",
  },
  {
    id: 2,
    name: "Stranger Things · Mind Flayer",
    color: "Cinza Upside Down",
    price: 149.9,
    originalPrice: 189.9,
    description:
      "Tom acinzentado inspirado nas sombras do Mundo Invertido. Arte detalhada que evoca o terror sobrenatural da série.",
  },
  {
    id: 3,
    name: "Stranger Things · Retro Edition",
    color: "Marrom Vintage 80s",
    price: 159.9,
    originalPrice: 199.9,
    description:
      "Cor vintage que remete aos anos 80 de Hawkins. Nostalgia e terror em uma peça única para colecionadores.",
  },
];

// ---------------------- PÁGINA HOME ----------------------

export default function EcommHomePage() {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = (product) => {
    setCartItems((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
  };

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
    document.body.style.backgroundColor = "#f5f5f5"; // neutro
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      {/* TOP BAR */}
      <EcommTopBar
        activeNavKey="home"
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

      {/* HERO (1º componente) */}
      <EcommHero
        onBuyHighlight={() => {
          // Compra rápida do primeiro modelo: Stranger Things Shadow Edition
          addToCart(PRODUCTS[0]);
        }}
      />

      {/* CARROSSEL */}
      <Box id="carousel-vibe" sx={{ pb: 8 }}>
        <Container maxWidth="lg">
          <VibeCarousel products={PRODUCTS} onAddToCart={addToCart} />
        </Container>
      </Box>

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
