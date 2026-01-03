import React from "react";
import { Box, Container, Stack, Typography } from "@mui/material";

export default function EcommFooter() {
  return (
    <Box
      component="footer"
      sx={{
        borderTop: "1px solid #e5e7eb",
        mt: 6,
        py: 3,
        backgroundColor: "#f9fafb",
      }}
    >
      <Container maxWidth="lg">
        <Stack
          spacing={0.5}
          alignItems="center"
          textAlign="center"
          sx={{ fontSize: 12 }}
        >
          <Typography
            sx={{
              fontSize: 12,
              color: "#6b7280",
            }}
          >
            Loja oficial <strong>Growfish</strong>
          </Typography>

          <Typography
            sx={{
              fontSize: 11,
              color: "#9ca3af",
            }}
          >
            Tecnologia Whodo Group LTDA · 59.704.711/0001-90
          </Typography>

          <Typography
            sx={{
              fontSize: 11,
              color: "#9ca3af",
            }}
          >
            © 2025 - Todos os direitos reservados.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
