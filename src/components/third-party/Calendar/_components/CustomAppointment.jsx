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
import { useWorkspaceStatus } from 'contexts/workspace/WorkspaceStatusContext';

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
  const { getStatusInfo } = useWorkspaceStatus();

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

  const statusInfo = getStatusInfo(data?.status, data?.workspaceId);
  const statusText = statusInfo.label;
  const statusColor = statusInfo.color;

  return (
    <Appointments.Appointment
      {...props}
      onClick={handleClick}
      style={cardStyle}
      ref={appointmentRef}
    >
      <Box display="flex" flexDirection="column" gap={1}>
        {/* Título */}
        {/* <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
          {data?.title}
        </Typography> */}

        {/* Exibe um Chip moderno com o status da tarefa */}
        <Chip
          label={statusText}
          style={{
            backgroundColor: statusColor,
            color: '#fff'
          }}
          sx={{
            fontWeight: 500,
            fontSize: '0.75rem',
            width: 'fit-content',
            mb: 1,
            border: 'none',
            '& .MuiChip-label': {
              color: '#fff !important'
            },
            '&:hover': {
              backgroundColor: `${statusColor} !important`
            },
            '&.MuiChip-root': {
              backgroundColor: `${statusColor} !important`,
              color: '#fff !important'
            }
          }}
        />

        <Box display="flex" alignItems="center" gap={0.5} mb={1}>
          <Typography variant="caption" color="text.secondary">
            {data?.company?.name || getProjectName(data?.companyId)}
          </Typography>
        </Box>

        {data?.estimatedDelivery && (
          <Box display="flex" alignItems="center" gap={0.5} mb={1}>
            <CalendarTodayIcon sx={{ fontSize: 14, color: '#666' }} />
            <Typography variant="caption" sx={{ fontSize: '0.75rem', color: '#666' }}>
              {formatEstimatedDate(data.estimatedDelivery)}
            </Typography>
          </Box>
        )}

        {data?.developmentHours && (
          <Box display="flex" alignItems="center" gap={0.5} mb={1}>
            <AccessTimeIcon sx={{ fontSize: 14, color: '#666' }} />
            <Typography variant="caption" sx={{ fontSize: '0.75rem', color: '#666' }}>
              {formatDuration(data.developmentHours)}
            </Typography>
          </Box>
        )}

        {Array.isArray(data?.assignedUsers) && data.assignedUsers.length > 0 && (
          <Box display="flex" alignItems="center" gap={1}>
            <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 24, height: 24, fontSize: '0.75rem' } }}>
              {data.assignedUsers.map((au, idx) => (
                <Avatar
                  key={au.user?.id || idx}
                  src={au.user?.profile?.image_profile}
                  sx={{
                    bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[500]
                  }}
                >
                  {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                </Avatar>
              ))}
            </AvatarGroup>
          </Box>
        )}

        <Box display="flex" alignItems="center" justifyContent="space-between" mt={1}>
          {/* <Box display="flex" alignItems="center" gap={1}>
            <IconButton
              size="small"
              onClick={handleToggleTracking}
              sx={{
                color: isTracking ? '#f44336' : '#4caf50',
                '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' }
              }}
            >
              {isTracking ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
            </IconButton>
            {isTracking && (
              <Typography variant="caption" sx={{ color: '#4caf50', fontWeight: 500 }}>
                {elapsedTime}
              </Typography>
            )}
          </Box> */}
          
          {/* Prioridade */}
          <Chip
            label={priorityLabels[data?.priority] || 'Normal'}
            size="small"
            sx={{
              backgroundColor: priorityColors[data?.priority] || '#ccc',
              color: '#fff',
              fontSize: '0.7rem',
              height: '20px'
            }}
          />
        </Box>
      </Box>
    </Appointments.Appointment>
  );
};

export default CustomAppointment;
