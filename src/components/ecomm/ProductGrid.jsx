import React from "react";
import { Grid, Box, Paper, Typography } from "@mui/material";
import ProductCard from "./ProductCard";

export default function ProductGrid({
  products,
  favorites,
  onToggleFavorite,
  onAddToCart,
}) {
  if (!products || products.length === 0) {
    return (
      <Box
        component={Paper}
        elevation={0}
        sx={{
          p: 4,
          textAlign: "center",
          borderRadius: 3,
          border: "1px dashed",
          borderColor: "divider",
          backgroundColor: "#fafafa",
        }}
      >
        <Typography variant="subtitle1" fontWeight={500}>
          Nenhum produto encontrado
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={1}>
          Ajuste os filtros ou a busca para encontrar outros itens.
        </Typography>
      </Box>
    );
  }

  return (
    <Grid
      container
      spacing={{ xs: 2, sm: 2.5, md: 3 }}
      sx={{
        maxWidth: "100%",
      }}
    >
      {products.map((product) => (
        <Grid
          item
          key={product.id}
          xs={12}
          sm={6}
          md={4}
        >
          <ProductCard
            product={product}
            isFavorite={favorites?.includes(product.id)}
            onToggleFavorite={() => onToggleFavorite?.(product.id)}
            onAddToCart={() => onAddToCart(product)}
          />
        </Grid>
      ))}
    </Grid>
  );
}
