import React from 'react';
import {
  Box,
  Paper,
  Stack,
  Typography,
  TextField,
  Chip,
  Slider,
  Divider,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';

export default function FilterSidebar({
  search,
  onSearchChange,
  category,
  categories,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  onlyPromo,
  onOnlyPromoChange,
}) {
  return (
    <Box component={Paper} elevation={2} sx={{ p: 2, borderRadius: 2 }}>
      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
        <FilterListIcon fontSize="small" />
        <Typography variant="subtitle1" fontWeight={600}>
          Filtros
        </Typography>
      </Stack>

      <TextField
        fullWidth
        size="small"
        label="Buscar produto"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        sx={{ mb: 2 }}
      />

      <Typography variant="subtitle2" gutterBottom>
        Categoria
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={1} mb={2}>
        {categories.map((cat) => (
          <Chip
            key={cat}
            label={cat}
            size="small"
            clickable
            color={category === cat ? 'primary' : 'default'}
            variant={category === cat ? 'filled' : 'outlined'}
            onClick={() => onCategoryChange(cat)}
          />
        ))}
      </Stack>

      <Typography variant="subtitle2" gutterBottom>
        Faixa de preço
      </Typography>
      <Slider
        value={priceRange}
        onChange={(_, value) => onPriceRangeChange(value)}
        valueLabelDisplay="auto"
        min={0}
        max={3000}
        sx={{ mb: 1 }}
      />
      <Typography variant="caption" color="text.secondary">
        R$ {priceRange[0]} até R$ {priceRange[1]}
      </Typography>

      <Divider sx={{ my: 2 }} />

      <FormControlLabel
        control={
          <Checkbox
            checked={onlyPromo}
            onChange={(e) => onOnlyPromoChange(e.target.checked)}
          />
        }
        label="Mostrar apenas promoções"
      />
    </Box>
  );
}
