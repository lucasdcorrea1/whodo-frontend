import React from "react";
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Chip,
  IconButton,
  Button,
  Box,
  Stack,
  Rating,
  Tooltip,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";

import { HERO_VIDEO, PRODUCT_VIDEO } from "../../data/ecommProducts";

const formatBRL = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function ProductCard({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
}) {
  const {
    name,
    category = "Coleção VIBE",
    price,
    originalPrice,
    tag = "Pré-venda",
    rating = 4.5,
    reviews = 128,
    installmentText = "até 10x sem juros",
    freeShipping,
    fastDelivery,
    videoType = "product", // "hero" ou "product"
    color,
  } = product;

  const hasDiscount =
    originalPrice && Number(originalPrice) > Number(price);

  const videoSrc = videoType === "hero" ? HERO_VIDEO : PRODUCT_VIDEO;

  return (
    <Card
      sx={{
        borderRadius: 2.5,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        border: "1px solid",
        borderColor: "divider",
        backgroundColor: "#fff",
        transition:
          "box-shadow 0.18s ease, transform 0.18s ease, border-color 0.18s ease",
        "&:hover": {
          boxShadow: 4,
          transform: "translateY(-2px)",
          borderColor: "rgba(0,0,0,0.08)",
        },
      }}
    >
      {/* Vídeo + favorito + tag */}
      <Box sx={{ position: "relative", overflow: "hidden" }}>
        <Box
          sx={{
            position: "relative",
            aspectRatio: "3 / 4",
            backgroundColor: "#e5e5e5",
          }}
        >
          <video
            src={videoSrc}
            muted
            autoPlay
            loop
            playsInline
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </Box>

        {tag && (
          <Chip
            label={tag}
            size="small"
            color="primary"
            variant="filled"
            sx={{
              position: "absolute",
              top: 10,
              left: 10,
              fontWeight: 500,
              fontSize: 11,
              height: 22,
              borderRadius: 999,
            }}
          />
        )}

        <IconButton
          onClick={onToggleFavorite}
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            backgroundColor: "rgba(255,255,255,0.95)",
            "&:hover": {
              backgroundColor: "#fff",
            },
          }}
        >
          {isFavorite ? (
            <FavoriteIcon color="error" fontSize="small" />
          ) : (
            <FavoriteBorderIcon fontSize="small" />
          )}
        </IconButton>
      </Box>

      {/* Conteúdo */}
      <CardContent sx={{ flexGrow: 1, pb: 1.5 }}>
        {/* Categoria + selos */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 0.5 }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ textTransform: "uppercase", letterSpacing: 0.4 }}
          >
            {category}
          </Typography>

          <Stack direction="row" spacing={0.5}>
            {freeShipping && (
              <Chip
                size="small"
                label="Frete grátis"
                variant="outlined"
                color="success"
                sx={{
                  height: 20,
                  fontSize: 10,
                  borderRadius: 999,
                }}
              />
            )}
            {fastDelivery && (
              <Chip
                size="small"
                label="Entrega rápida"
                variant="outlined"
                color="info"
                sx={{
                  height: 20,
                  fontSize: 10,
                  borderRadius: 999,
                }}
              />
            )}
          </Stack>
        </Stack>

        {/* Nome do produto */}
        <Tooltip title={name} arrow>
          <Typography
            gutterBottom
            variant="subtitle1"
            fontWeight={600}
            sx={{
              lineHeight: 1.3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              mb: 0.25,
            }}
          >
            {name}
          </Typography>
        </Tooltip>

        {color && (
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", mb: 0.75, display: "block" }}
          >
            {color}
          </Typography>
        )}

        {/* Avaliação */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 1 }}
        >
          <Rating value={rating} precision={0.5} size="small" readOnly />
          <Typography variant="caption" color="text.secondary">
            {rating.toFixed(1)} • {reviews} avaliações
          </Typography>
        </Stack>

        {/* Preços */}
        <Box sx={{ mb: 0.5 }}>
          {hasDiscount && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textDecoration: "line-through" }}
            >
              {formatBRL(originalPrice)}
            </Typography>
          )}

          <Typography
            variant="h6"
            color="primary"
            sx={{ fontWeight: 700 }}
          >
            {formatBRL(price)}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 0.25 }}
          >
            {installmentText}
          </Typography>
        </Box>
      </CardContent>

      {/* Botão */}
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<ShoppingCartIcon />}
          onClick={onAddToCart}
          sx={{ borderRadius: 999, fontWeight: 500 }}
        >
          Garantir essa VIBE
        </Button>
      </CardActions>
    </Card>
  );
}
