import React from "react";
import { Box, Typography, Chip, Stack } from "@mui/material";

export default function ProductListHeader({ total }) {
  return (
    <Box
      sx={{
        mb: 3.5,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 2,
      }}
    >
      <Box>
        <Typography
          sx={{
            fontSize: 11,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#999",
          }}
        >
          Coleção · VIBE
        </Typography>

        <Typography
          sx={{
            fontSize: { xs: 22, md: 26 },
            fontWeight: 800,
            color: "#111",
            lineHeight: 1.1,
            mt: 0.5,
          }}
        >
          Todas as VIBES em um só lugar.
        </Typography>

        <Typography
          sx={{
            fontSize: 13,
            color: "#666",
            mt: 1,
            maxWidth: 420,
          }}
        >
          Escolha a cor que mais combina com o seu rolê. Malha premium, caimento
          atual e estampa Growfish em destaque.
        </Typography>
      </Box>

      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{ mb: 0.5 }}
      >
        <Chip
          label={`${total} modelo(s)`}
          size="small"
          sx={{
            borderRadius: 999,
            fontSize: 11,
            backgroundColor: "#111",
            color: "#fff",
          }}
        />
      </Stack>
    </Box>
  );
}
