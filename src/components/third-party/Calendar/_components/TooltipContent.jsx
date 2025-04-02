import React from 'react';
import {
  Button,
  Box,
  Typography,
  Chip,
  Stack,
  Avatar,
  Grid,
  Paper,
  IconButton,
} from '@mui/material';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import CloseIcon from '@mui/icons-material/Close';

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString();
};

const TooltipContent = ({
  appointmentData,
  closeTooltip,
  duplicateEvent,
  openEditModal,
  schedulePartialEvent,
}) => {
  if (!appointmentData) return null;

  const {
    title,
    customData,
    comments,
    status,
    priority,
    estimatedDelivery,
    developmentHours,
    startDate,
    endDate,
    createdAt,
    updatedAt,
    tracking,
    company,
  } = appointmentData;

  // Define textos e cores para prioridade
  const priorityText =
    priority === 1 ? 'Alta' : priority === 2 ? 'Média' : 'Baixa';
  const priorityColor =
    priority === 1 ? '#f44336' : priority === 2 ? '#ff9800' : '#4caf50';

  // Formata datas
  const formattedStart = formatDateTime(startDate);
  const formattedEnd = formatDateTime(endDate);
  const formattedEstimated = formatDateTime(estimatedDelivery);
  const formattedCreatedAt = formatDateTime(createdAt);
  const formattedUpdatedAt = formatDateTime(updatedAt);

  const formattedTracked =
    tracking && tracking.trackingSummary && tracking.trackingSummary.totalTrackedTime
      ? `${tracking.trackingSummary.totalTrackedTime}h`
      : 'N/A';

  // Handlers de ações
  const handleEditClick = () => {
    closeTooltip();
    openEditModal(appointmentData);
  };

  const handleDuplicate = () => {
    closeTooltip();
    duplicateEvent(appointmentData);
  };

  const handlePartialSchedule = () => {
    closeTooltip();
    schedulePartialEvent(appointmentData);
  };

  return (
    <Box>
      {/* Cabeçalho com Título e Botão de Fechar */}
      {/* <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1,
          bgcolor: 'primary.main',
          color: '#fff',
        }}
      >
        <Typography variant="h6" noWrap>
          {title || 'Sem Título'}
        </Typography>
        <IconButton onClick={closeTooltip} sx={{ color: '#fff' }}>
          <CloseIcon />
        </IconButton>
      </Box> */}

      {/* Conteúdo do Tooltip */}
      <Box sx={{ p: 2 }}>
        {/* Status e Prioridade (minimalistas) */}
        <Stack direction="row" alignItems="center" spacing={1} mb={1}>
          <Chip
            icon={<PriorityHighIcon sx={{ fontSize: 16, color: '#fff' }} />}
            label={priorityText}
            size="small"
            sx={{ backgroundColor: priorityColor, color: '#fff' }}
          />
          <Chip
            label={status ? status.toUpperCase() : 'N/A'}
            size="small"
            variant="outlined"
            sx={{
              borderColor: status === 'done' ? '#4caf50' : '#2196f3',
              color: 'text.secondary',
            }}
          />
        </Stack>

        {/* Dados da Empresa */}
        {company && (
          <Stack direction="row" alignItems="center" spacing={1} mb={1}>
            {company.logoUrl && (
              <Avatar
                src={company.logoUrl}
                alt={company.name}
                sx={{ width: 24, height: 24 }}
              />
            )}
            <Typography variant="subtitle2">{company.name}</Typography>
          </Stack>
        )}

        {/* Datas e Outras Informações */}
        <Grid container spacing={1} mb={1}>
          <Grid item xs={6}>
            <Typography variant="body2">
              <strong>Início:</strong> {formattedStart}
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2">
              <strong>Fim:</strong> {formattedEnd}
            </Typography>
          </Grid>
          {estimatedDelivery && (
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Entrega:</strong> {formattedEstimated}
              </Typography>
            </Grid>
          )}
          {developmentHours > 0 && (
            <Grid item xs={6}>
              <Typography variant="body2">
                <strong>Horas:</strong> {developmentHours}
              </Typography>
            </Grid>
          )}
        </Grid>

        <Typography variant="body2" mb={1}>
          <strong>Tracking:</strong> {formattedTracked}
        </Typography>

        {customData && customData.trim() !== '' && (
          <Typography variant="body2" mb={1}>
            <strong>Dados:</strong> {customData}
          </Typography>
        )}
        {comments && comments.trim() !== '' && (
          <Typography variant="body2" mb={1}>
            <strong>Comentários:</strong> {comments}
          </Typography>
        )}

        {/* Informações de Criação/Atualização em linhas separadas e discretas */}
        <Box mb={1}>
          <Typography variant="caption" color="text.secondary">
            Criado: {formattedCreatedAt}
          </Typography>
          <br />
          <Typography variant="caption" color="text.secondary">
            Atualizado: {formattedUpdatedAt}
          </Typography>
        </Box>
      </Box>

      {/* Botões de Ação */}
      <Box sx={{ display: 'flex', justifyContent: 'space-around', p: 1 }}>
        <Button variant="contained" color="primary" size="small" onClick={handleEditClick}>
          Editar
        </Button>
        <Button variant="outlined" color="primary" size="small" onClick={handleDuplicate}>
          Duplicar
        </Button>
        <Button variant="outlined" color="secondary" size="small" onClick={handlePartialSchedule}>
          Agendar Parcial
        </Button>
      </Box>
    </Box>
  );
};

export default TooltipContent;
