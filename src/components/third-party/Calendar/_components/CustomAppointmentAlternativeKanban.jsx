import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Typography,
  Box,
  Avatar,
  AvatarGroup,
} from '@mui/material';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

import { deepPurple } from '@mui/material/colors';
import { mockUsers } from 'pages/dashboard';

// Cores para status e prioridade
const statusColors = {
  todo: '#f44336',
  'in-progress': '#ff9800',
  done: '#4caf50'
};

const priorityColors = {
  1: '#f44336',
  2: '#ff9800',
  3: '#4caf50'
};

const priorityLabels = {
  1: 'Alta',
  2: 'Média',
  3: 'Baixa'
};

function getProjectName(projectId) {
  if (projectId === 1) return 'Costtano';
  if (projectId === 2) return 'House of Caju';
  if (projectId === 3) return 'Cirsence';
  return 'Sem Projeto';
}

function formatEstimatedDate(date) {
  const d = new Date(date);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/);
  return parts.map((p) => p[0]?.toUpperCase() || '').join('');
}

function getUserNameById(id) {
  const user = mockUsers.find((u) => u.id === id);
  return user ? user.name : `User ${id}`;
}

function formatDuration(decimalHours) {
  if (!decimalHours && decimalHours !== 0) return '';
  const hours = Math.floor(decimalHours);
  const minutes = Math.round((decimalHours - hours) * 60);
  return `${hours}h${minutes ? ` ${minutes}m` : ''}`;
}

function msToHHMMSS(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const hh = hours.toString().padStart(2, '0');
  const mm = minutes.toString().padStart(2, '0');
  const ss = seconds.toString().padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

const CustomAppointmentAlternativeKanban = (props) => {
  const { data, onStopTracking, onStartTracking, onClick, style } = props;
  
  // Estado para tracking (tempo decorrido)
  const [elapsed, setElapsed] = useState(0);
  
  useEffect(() => {
    let intervalId;
    if (data?.tracking?.trackingStartedAt) {
      const start = new Date(data.tracking.trackingStartedAt).getTime();
      intervalId = setInterval(() => {
        setElapsed(Date.now() - start);
      }, 1000);
    } else {
      setElapsed(0);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [data?.tracking?.trackingStartedAt]);
  
  const handleToggleTracking = (e) => {
    e.stopPropagation();
    if (data?.tracking?.trackingStartedAt) {
      onStopTracking(data.id);
    } else {
      onStartTracking(data.id);
    }
  };
  
  const isTracking = !!data?.tracking?.trackingStartedAt;
  const elapsedTime = msToHHMMSS(elapsed);
  
  const handleClick = (event) => {
    // Para o Kanban, utilizamos event.currentTarget que representa o card
    onClick(data)
  };
  
  // Texto do status (para exibir no Chip)
  const statusText = {
    todo: 'A Fazer',
    'in-progress': 'Em Andamento',
    done: 'Concluído'
  }[data?.status] || '';
  
  return (
    <Card
      onClick={handleClick}
      sx={{
        ...style,
        border: '1px solid #ddd',
        borderRadius: 2,
        boxShadow: 2,
        backgroundColor: '#fff',
        cursor: 'pointer',
        margin: 1,
        maxWidth: 300
      }}
    >
      <CardHeader
        title={
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
            {data?.title}
          </Typography>
        }
        subheader={
          <Chip
            label={statusText}
            size="small"
            sx={{
              backgroundColor: statusColors[data?.status] || '#ccc',
              color: '#fff',
              fontWeight: 500,
              fontSize: '0.75rem'
            }}
          />
        }
        sx={{ padding: 1 }}
      />
      <CardContent sx={{ padding: 1 }}>
        {isTracking && (
          <Typography variant="caption" color="error" sx={{ fontStyle: 'italic', mb: 1, display: 'block' }}>
            Tempo decorrido: {elapsedTime}
          </Typography>
        )}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Typography variant="caption" color="text.secondary">
            {getProjectName(data?.assignment?.project)}
          </Typography>
          {data?.estimatedDelivery && (
            <Box display="flex" alignItems="center" gap={0.5}>
              <CalendarTodayIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption">
                {formatEstimatedDate(data.estimatedDelivery)}
              </Typography>
            </Box>
          )}
        </Box>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={0.5}>
            <AccessTimeIcon sx={{ fontSize: 14 }} />
            <Typography variant="caption">
              {formatDuration(data.developmentHours)}
            </Typography>
          </Box>
          {data?.assignment?.assignedUsers && (
            <AvatarGroup max={3} spacing="small">
              {data.assignment.assignedUsers.map((userId) => {
                const userName = getUserNameById(userId);
                const initials = getInitials(userName);
                return (
                  <Avatar
                    key={userId}
                    sx={{
                      width: 24,
                      height: 24,
                      fontSize: '0.75rem',
                      bgcolor: deepPurple[500]
                    }}
                  >
                    {initials}
                  </Avatar>
                );
              })}
            </AvatarGroup>
          )}
        </Box>
        {/* <Box display="flex" justifyContent="center" mt={1}>
          <IconButton
            onClick={handleToggleTracking}
            size="small"
            sx={{
              animation: isTracking ? 'pulse 1.5s infinite' : 'none',
              '@keyframes pulse': {
                '0%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.2)' },
                '100%': { transform: 'scale(1)' }
              },
              color: '#000',
              border: '1px solid #000',
              width: 28,
              height: 28
            }}
          >
            {isTracking ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
          </IconButton>
        </Box> */}
      </CardContent>
    </Card>
  );
};

export default CustomAppointmentAlternativeKanban;
