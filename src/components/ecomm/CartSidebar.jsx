// src/components/ecomm/CartSidebar.jsx

import React from "react";
import {
  Box,
  Paper,
  Typography,
  Stack,
  Button,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import CartItemRow from "./CartItemRow";

export default function CartSidebar({
  items,
  total,
  onChangeQuantity,
  onClearCart,
  onClose,
  onCheckout, // ação opcional para finalizar pedido
}) {
  const hasItems = items.length > 0;
  const totalItems = items.reduce((acc, item) => acc + (item.quantity || 0), 0);

  const navigate = useNavigate();

  const handleCheckoutClick = () => {
    if (!hasItems) return;

    // Monta um "plano" baseado no carrinho
    const selectedPlan = {
      tag: "Pedido Growfish",
      description: `${totalItems} ${totalItems === 1 ? "item" : "itens"} no carrinho`,
      price: `R$ ${total}`, // no formato que o checkout já espera
      period: null,
      features: items.map((item) => {
        const name = item.name || item.title || "Item";
        const qty = item.quantity || 1;
        return `${qty}x ${name}`;
      }),
    };

    // Salva no localStorage para o CheckoutPage consumir
    localStorage.setItem("selectedPlan", JSON.stringify(selectedPlan));

    // Se o pai quiser fazer algo extra (ex: fechar drawer, track, etc.)
    if (onCheckout) {
      onCheckout(selectedPlan);
    }

    // Navega para a página de checkout
    navigate("/checkout");
  };

  return (
    <Paper
      elevation={0}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 0,
        boxShadow: "none",
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1.5,
          borderBottom: "1px solid #eee",
          mb: 1.5,
        }}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={600}>
            Seu carrinho
          </Typography>
          {hasItems && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 0.25, display: "block" }}
            >
              Revise os itens antes de finalizar o pedido.
            </Typography>
          )}
        </Box>

        {onClose && (
          <IconButton
            size="small"
            onClick={onClose}
            sx={{
              color: "#6b7280",
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* LISTA DE ITENS – SCROLLÁVEL */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          pr: 0.5,
        }}
      >
        {!hasItems ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontStyle: "italic" }}
          >
            Seu carrinho está vazio. Adicione uma VIBE pra começar.
          </Typography>
        ) : (
          <Stack spacing={1.5} mb={2}>
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onChangeQuantity={onChangeQuantity}
              />
            ))}
          </Stack>
        )}
      </Box>

      {/* FOOTER / RESUMO DO PEDIDO */}
      {hasItems && (
        <Box
          sx={{
            pt: 1.5,
            borderTop: "1px solid #eee",
            mt: 1,
          }}
        >
          <Stack spacing={1.5}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Total ({totalItems} {totalItems === 1 ? "item" : "itens"})
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 0.25, display: "block" }}
                >
                  Frete e pagamento são definidos na próxima etapa.
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                R$ {total}
              </Typography>
            </Stack>

            <Button
              fullWidth
              variant="contained"
              onClick={handleCheckoutClick}
              sx={{
                mb: 0.5,
                backgroundColor: "#111",
                color: "#fff",
                borderRadius: 999,
                textTransform: "none",
                fontWeight: 600,
                py: 1.1,
                fontSize: 14,
                "&:hover": {
                  backgroundColor: "#000",
                },
              }}
            >
              Finalizar pedido
            </Button>

            <Stack
              direction="row"
              justifyContent="space-between"
              spacing={1}
            >
              <Button
                variant="text"
                onClick={onClose}
                sx={{
                  flex: 1,
                  textTransform: "none",
                  fontSize: 13,
                  color: "#6b7280",
                  justifyContent: "flex-start",
                  px: 0,
                  "&:hover": {
                    backgroundColor: "transparent",
                    textDecoration: "underline",
                  },
                }}
              >
                Continuar comprando
              </Button>

              <Button
                variant="text"
                onClick={onClearCart}
                sx={{
                  flex: 1,
                  textTransform: "none",
                  fontSize: 13,
                  color: "#b91c1c",
                  justifyContent: "flex-end",
                  px: 0,
                  "&:hover": {
                    backgroundColor: "transparent",
                    textDecoration: "underline",
                  },
                }}
              >
                Limpar carrinho
              </Button>
            </Stack>
          </Stack>
        </Box>
      )}
    </Paper>
  );
}
