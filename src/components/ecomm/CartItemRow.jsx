// src/components/ecomm/CartItemRow.jsx

import React from "react";
import { Box, Typography, TextField } from "@mui/material";

const FALLBACK_IMAGE =
  "https://via.placeholder.com/96x96.png?text=VIBE"; // opcional, pode trocar

export default function CartItemRow({ item, onChangeQuantity }) {
  const handleChange = (e) => {
    const value = Number(e.target.value);
    onChangeQuantity(item.id, Number.isNaN(value) ? 1 : value);
  };

  return (
    <Box
      sx={{
        display: "flex",
        gap: 1.5,
        alignItems: "center",
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: 1,
          overflow: "hidden",
          flexShrink: 0,
          backgroundColor: "#f3f4f6",
        }}
      >
        <img
          src={item.image || FALLBACK_IMAGE}
          alt={item.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          fontWeight={500}
          noWrap
          sx={{ maxWidth: "100%" }}
        >
          {item.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          R$ {item.price.toFixed(2)} / un
        </Typography>
      </Box>

      <TextField
        type="number"
        size="small"
        value={item.quantity}
        onChange={handleChange}
        inputProps={{
          min: 1,
          style: { width: 52, textAlign: "center" },
        }}
      />
    </Box>
  );
}
