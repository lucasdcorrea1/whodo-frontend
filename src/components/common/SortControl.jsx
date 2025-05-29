import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  IconButton,
  Tooltip,
  Typography
} from '@mui/material';
import {
  SwapVert as SwapVertIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon
} from '@mui/icons-material';

// Opções de ordenação disponíveis para cada tipo de visualização
const sortOptionsMap = {
  taskList: [
    { value: 'estimatedDelivery', label: 'Data de Entrega', icon: '📅' },
    { value: 'priority', label: 'Prioridade', icon: '⚡' },
    { value: 'title', label: 'Título', icon: '📝' },
    { value: 'totalTrackedTime', label: 'Tempo Rastreado', icon: '⏱️' },
    { value: 'startDate', label: 'Data de Início', icon: '🚀' },
    { value: 'status', label: 'Status', icon: '📊' },
    { value: 'createdAt', label: 'Data de Criação', icon: '🆕' },
  ],
  kanbanWeekly: [
    { value: 'kanbanWeekly', label: 'Padrão (Prioridade + Data)', icon: '📋' },
    { value: 'priority', label: 'Prioridade', icon: '⚡' },
    { value: 'estimatedDelivery', label: 'Data de Entrega', icon: '📅' },
    { value: 'title', label: 'Título', icon: '📝' },
  ],
  kanbanStatus: [
    { value: 'kanbanStatus', label: 'Padrão (Prioridade + Criação)', icon: '📋' },
    { value: 'priority', label: 'Prioridade', icon: '⚡' },
    { value: 'createdAt', label: 'Data de Criação', icon: '🆕' },
    { value: 'title', label: 'Título', icon: '📝' },
  ],
  calendar: [
    { value: 'startDate', label: 'Data de Início', icon: '🚀' },
    { value: 'estimatedDelivery', label: 'Data de Entrega', icon: '📅' },
    { value: 'priority', label: 'Prioridade', icon: '⚡' },
    { value: 'title', label: 'Título', icon: '📝' },
  ]
};

const SortControl = ({
  viewType = 'taskList',
  sortBy = 'estimatedDelivery',
  sortOrder = 'asc',
  onSortChange,
  onOrderChange,
  size = 'medium',
  variant = 'outlined',
  showOrderToggle = true,
  showLabel = true,
  customOptions = null,
  disabled = false,
  sx = {}
}) => {
  const sortOptions = customOptions || sortOptionsMap[viewType] || sortOptionsMap.taskList;

  const handleSortChange = (event) => {
    if (onSortChange) {
      onSortChange(event.target.value);
    }
  };

  const handleOrderToggle = () => {
    if (onOrderChange) {
      onOrderChange(sortOrder === 'asc' ? 'desc' : 'asc');
    }
  };

  const getSortLabel = () => {
    const option = sortOptions.find(opt => opt.value === sortBy);
    return option ? option.label : 'Ordenação';
  };

  const getSortIcon = () => {
    const option = sortOptions.find(opt => opt.value === sortBy);
    return option?.icon || '📋';
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ...sx }}>
      <FormControl 
        size={size} 
        variant={variant}
        disabled={disabled}
        sx={{ minWidth: 180 }}
      >
        {showLabel && (
          <InputLabel>
            {getSortIcon()} Ordenar por
          </InputLabel>
        )}
        <Select
          value={sortBy}
          onChange={handleSortChange}
          label={showLabel ? `${getSortIcon()} Ordenar por` : undefined}
        >
          {sortOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography component="span" sx={{ fontSize: '1rem' }}>
                  {option.icon}
                </Typography>
                {option.label}
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {showOrderToggle && (
        <Tooltip 
          title={`Ordenação ${sortOrder === 'asc' ? 'Crescente' : 'Decrescente'}`}
        >
          <IconButton 
            onClick={handleOrderToggle}
            disabled={disabled}
            sx={{ 
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.paper',
              '&:hover': {
                backgroundColor: 'action.hover'
              }
            }}
          >
            {sortOrder === 'asc' ? (
              <ArrowUpwardIcon color="primary" />
            ) : (
              <ArrowDownwardIcon color="secondary" />
            )}
          </IconButton>
        </Tooltip>
      )}

      {!showOrderToggle && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
          <Typography variant="caption">
            {sortOrder === 'asc' ? '↑ Crescente' : '↓ Decrescente'}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default SortControl; 