// src/components/third-party/Calendar/CalendarScheduler.jsx

import React from "react";
import { Box, Typography } from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

export default function CalendarScheduler({ data }) {
  // Placeholder simples para não depender do DevExpress Scheduler
  return (
    <Box
      sx={{
        height: 400,
        borderRadius: 2,
        border: "1px dashed #e0e0e0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        color: "text.secondary",
        textAlign: "center",
        px: 2,
      }}
    >
      <CalendarTodayIcon sx={{ fontSize: 40, mb: 1, color: "text.disabled" }} />
      <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
        Visualização em calendário em breve
      </Typography>
      <Typography variant="body2">
        A integração com calendário avançado está temporariamente desativada.
      </Typography>
    </Box>
  );
}
