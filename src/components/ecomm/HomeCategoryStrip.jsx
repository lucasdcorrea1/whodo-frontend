import React from 'react';
import { Box, Chip, Typography, Stack } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';

export default function HomeCategoryStrip({ categories = [] }) {
  return (
    <Box>
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        sx={{ mb: 1.5 }}
      >
        <CategoryIcon fontSize="small" color="primary" />
        <Typography variant="subtitle1" fontWeight={600}>
          Explore por categoria
        </Typography>
      </Stack>

      <Stack
        direction="row"
        spacing={1}
        flexWrap="wrap"
        useFlexGap
      >
        {categories.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            variant={cat === 'Todos' ? 'filled' : 'outlined'}
            color={cat === 'Todos' ? 'primary' : 'default'}
            clickable
            sx={{ borderRadius: 999 }}
            onClick={() => console.log('clicou categoria:', cat)}
          />
        ))}
      </Stack>
    </Box>
  );
}
