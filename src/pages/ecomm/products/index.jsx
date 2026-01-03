// src/pages/ecomm/products/index.jsx

import React, { useEffect, useState } from "react";
import { Box, Container, Drawer } from "@mui/material";
import { useNavigate } from "react-router-dom";

import EcommTopBar from "../../../components/ecomm/EcommTopBar";
import CartSidebar from "../../../components/ecomm/CartSidebar";
import EcommFooter from "../../../components/ecomm/EcommFooter";

import { VIBE_PRODUCTS } from "../../../data/ecommProducts";
import ProductsShowcase from "../components/ProductsShowcase";

export default function EcommProductsPage() {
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
    // fundo mais escuro pra ficar com cara de SNKRS
    document.body.style.backgroundColor = "#101016";
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, []);

  return (
<Box
  sx={{
    minHeight: "100vh",
    backgroundColor: "#f5f5f7", // APPLE
    color: "#111",              // APPLE
  }}
>
      {/* TOP BAR */}
      <EcommTopBar
        activeNavKey="categories"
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

      {/* CONTEÚDO – CARROSSEL TIPO SNKRS */}
      <Container maxWidth="lg" sx={{ pt: 6, pb: 10 }}>
        <ProductsShowcase products={VIBE_PRODUCTS} onAddToCart={addToCart} />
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
