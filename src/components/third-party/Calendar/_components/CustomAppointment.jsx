import { Appointments } from '@devexpress/dx-react-scheduler-material-ui';
import {
  Typography,
  Box,
  Avatar,
  AvatarGroup,
  IconButton,
  Chip
} from '@mui/material';

import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

import { deepPurple } from '@mui/material/colors';
import React, { useState, useEffect, useRef } from 'react';
import { mockUsers } from 'pages/calendar';

// Cores para status
const statusColors = {
  todo: '#f44336',
  'in-progress': '#ff9800',
  done: '#4caf50'
};

// Cores para prioridade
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

const CustomAppointment = (props) => {
  const { style, data, onStopTracking, onStartTracking, onAppointmentClick } = props;
  const appointmentRef = useRef(null);

  // A barra lateral agora reflete a prioridade da tarefa
  const borderColor = priorityColors[data?.priority] || '#000';

  const cardStyle = {
    ...style,
    borderLeft: `6px solid ${borderColor}`,
    backgroundColor: '#fff',
    color: '#000',
    borderRadius: 8,
    padding: '12px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    position: 'relative'
  };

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
    e.stopPropagation(); // Evita que o tooltip seja aberto
    if (data?.tracking?.trackingStartedAt) {
      onStopTracking(data.id);
    } else {
      onStartTracking(data.id);
    }
  };

  const isTracking = !!data?.tracking?.trackingStartedAt;
  const elapsedTime = msToHHMMSS(elapsed);

  // Para garantir que obtemos o container principal acima do Appointment,
  // usamos closest() para buscar um wrapper com uma classe identificadora.
  const handleClick = (event) => {
    // Supondo que o Appointment possui a classe 'Appointment-appointment'
    // e queremos o pai imediato dele.
    const appointmentElem = event.target.closest('.Appointment-appointment');
    const parentDiv = appointmentElem ? appointmentElem.parentElement : null;

    if (onAppointmentClick) {
      onAppointmentClick(data, parentDiv);
    }
  };

  useEffect(() => {
    let interval;
    if (isTracking) {
      interval = setInterval(() => {
        const startTime = new Date(data.trackingStartedAt);
        const now = new Date();
        const diff = now - startTime;

        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);

        setElapsedTime(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isTracking, data.trackingStartedAt]);

  // Mapeamento de status para textos modernos
  const statusText = {
    todo: 'A Fazer',
    'in-progress': 'Em Andamento',
    done: 'Concluído'
  }[data?.status] || '';

  return (
    <Appointments.Appointment
      {...props}
      onClick={handleClick}
      style={cardStyle}
      ref={appointmentRef}
    >
      <Box display="flex" flexDirection="column" gap={1}>
        {/* Título */}
        <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
          {data?.title}
        </Typography>

        {/* Exibe um Chip moderno com o status da tarefa */}
        <Chip
          label={statusText}
          sx={{
            backgroundColor: statusColors[data?.status] || '#ccc',
            color: '#fff',
            fontWeight: 500,
            fontSize: '0.75rem',
            width: 'fit-content',
            mb: 1
          }}
        />

        {isTracking && (
          <Typography variant="caption" color="error" sx={{ fontStyle: 'italic' }}>
            Tempo decorrido: {elapsedTime}
          </Typography>
        )}

        <Box display="flex" alignItems="center" gap={1}>
          <IconButton
            onClick={handleToggleTracking}
            size="small"
            sx={{
              animation: isTracking ? 'pulse 1.5s infinite' : 'none',
              '@keyframes pulse': {
                '0%': { transform: 'scale(1)' },
                '50%': { transform: 'scale(1.2)' },
                '100%': { transform: 'scale(1)' },
              },
              color: '#000',
              border: '1px solid #000',
              width: 28,
              height: 28
            }}
          >
            {isTracking ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
          </IconButton>
        </Box>

        <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
          {getProjectName(data?.companyId)}
        </Typography>

        {data?.estimatedDelivery && (
          <Box display="flex" alignItems="center" gap={0.5}>
            <CalendarTodayIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption">
              {formatEstimatedDate(data.estimatedDelivery)}
            </Typography>
          </Box>
        )}

        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            {/* Removemos a exibição antiga de prioridade */}
            {data?.developmentHours !== undefined && (
              <Box display="flex" alignItems="center" gap={0.5}>
                <AccessTimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                <Typography variant="caption">
                  {formatDuration(data.developmentHours)}
                </Typography>
              </Box>
            )}
          </Box>

          {data?.assignment?.assignedUsers &&
            data.assignment.assignedUsers.length > 0 && (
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
      </Box>
    </Appointments.Appointment>
  );
};

export default CustomAppointment;
