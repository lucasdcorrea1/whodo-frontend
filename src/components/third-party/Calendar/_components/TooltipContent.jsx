import React, { useState, useEffect } from 'react';
import {
  Button,
  Box,
  Typography,
  Chip,
  Stack,
  TextField,
  Tooltip,
} from '@mui/material';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import DateRangeIcon from '@mui/icons-material/DateRange';

// Função simples para formatação de datas
const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString();
};

const TooltipContent = ({ 
  appointmentData,
  closeTooltip,
  duplicateEvent,
  openEditModal,
  schedulePartialEvent
}) => {

  const { priority, cardInfo, startDate, endDate, dateInfo, tracking } = appointmentData || {};

  const priorityText =
    priority === 1 ? 'Alta Prioridade' : priority === 2 ? 'Média Prioridade' : 'Baixa Prioridade';
  const priorityColor =
    priority === 1 ? '#f44336' : priority === 2 ? '#ff9800' : '#4caf50';

  const formattedStart = formatDateTime(startDate);
  const formattedEnd = formatDateTime(endDate);

  const totalTracked = tracking?.trackingSummary?.totalTrackedTime;
  const formattedTracked = totalTracked ? new Date(totalTracked).toISOString() : '';

  const handleEditClick = () => {
    closeTooltip();
    openEditModal(appointmentData);
  };

  const handleDuplicate = () => {
    closeTooltip();
    duplicateEvent(appointmentData);
  };

  const handlePartialSchedule = () => {
    // Chama a função de agendamento parcial, passada pelo componente pai.
    closeTooltip();
    schedulePartialEvent(appointmentData);
  };

  return (
    <Box p={2} width={340}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography variant="h6" noWrap>
          {cardInfo?.title || 'Sem Título'}
        </Typography>
        <Chip
          icon={<PriorityHighIcon sx={{ fontSize: 16, color: '#fff' }} />}
          label={priorityText}
          size="small"
          sx={{ backgroundColor: priorityColor, color: '#fff' }}
        />
      </Stack>

      {cardInfo?.customData && (
        <Typography variant="body2" color="text.secondary" mt={1}>
          {cardInfo.customData}
        </Typography>
      )}

      <Box mt={1}>
        <Typography variant="body2">
          <strong>Início:</strong> {formattedStart}
        </Typography>
        <Typography variant="body2">
          <strong>Fim:</strong> {formattedEnd}
        </Typography>
      </Box>

      {formattedTracked && (
        <Typography variant="body2" mt={1}>
          <strong>Tracking:</strong> {formattedTracked}
        </Typography>
      )}

      {cardInfo?.comments && (
        <Typography variant="body2" mt={1}>
          <strong>Comentários:</strong> {cardInfo.comments}
        </Typography>
      )}

      {/* Botões de ação */}
      <Stack direction="row" spacing={1} mt={2}>
        <Button variant="contained" color="primary" size="small" onClick={handleEditClick}>
          Editar
        </Button>
        <Button variant="outlined" color="primary" size="small" onClick={handleDuplicate}>
          Duplicar
        </Button>
        <Button variant="outlined" color="secondary" size="small" onClick={handlePartialSchedule}>
          Agendar Parcial
        </Button>
      </Stack>
    </Box>
  );
};

export default TooltipContent;
