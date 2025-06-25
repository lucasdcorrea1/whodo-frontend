import { Appointments } from '@devexpress/dx-react-scheduler-material-ui';
import {
  Typography,
  Box,
  Avatar,
  AvatarGroup,
  IconButton,
} from '@mui/material';

import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

import { deepPurple } from '@mui/material/colors';
import React, { useState, useEffect, useRef } from 'react';
import { getInitials } from '../utils/profileUtils';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useWorkspaceStatus } from 'contexts/workspace/WorkspaceStatusContext';

function getProjectName(workspace) {
  return workspace?.workspace?.name || 'Sem Workspace';
}

function formatEstimatedDate(date) {
  const d = new Date(date);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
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

const CustomAppointmentAlternative = (props) => {
  const {
    style,
    data,
    onStopTracking,
    onStartTracking,
    onAppointmentClick
  } = props;

  const { state } = useAuth();
  const { getStatusInfo, workspaces } = useWorkspaceStatus();
  const userId = state.user?.id;
  const appointmentRef = useRef(null);
  const statusInfo = data?.taskWorkspace && data?.taskWorkspace.length > 0 ? getStatusInfo(data?.status, data?.taskWorkspace[0]?.workspaceId) : '#000';
  const borderColor = statusInfo.color;

  const cardStyle = {
    ...style,
    borderLeft: `4px solid ${borderColor}`,
    backgroundColor: '#ffffff',
    color: '#000',
    borderRadius: 8,
    padding: '8px',
    position: 'relative',
    boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)',
    borderRight: '1px solid #e0e0e0',
    borderBottom: '1px solid #e0e0e0',
    borderTop: '1px solid #e0e0e0'
  };

  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let intervalId;
    if (data?.tracking?.trackingStartedAt) {
      const start = new Date(data.tracking.trackingStartedAt).getTime();
      intervalId = setInterval(() => {
        const now = Date.now();
        setElapsed(now - start);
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

  const isCurrentUserTracking = data?.tracking?.trackingStartedAt && data?.tracking?.userId === userId;
  const isTracking = data?.tracking?.trackingStartedAt;
  const [elapsedTime, setElapsedTime] = useState(msToHHMMSS(elapsed))

  const handleClick = (event) => {
    const appointmentElem = event.target.closest('.Appointment-appointment').closest('div');
    const parentDiv = appointmentElem ? appointmentElem.parentElement : null;

    if (onAppointmentClick) {
      onAppointmentClick(data, parentDiv);
    }
  };

  useEffect(() => {
    let interval;
    if (isTracking) {
      interval = setInterval(() => {
        const startTime = new Date(data.tracking.trackingStartedAt);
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
  }, [isTracking, data.tracking?.trackingStartedAt]);

  return (
    
    <Appointments.Appointment
        {...props}
        onClick={handleClick}
        style={cardStyle}
        ref={appointmentRef}

      >
      <Box display="flex" flexDirection="column" gap={0.5}>
        <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
          {data?.title}
        </Typography>

        {isCurrentUserTracking && (
          <Typography variant="caption" color="error" sx={{ fontStyle: 'italic' }}>
            Tempo decorrido: {elapsedTime}
          </Typography>
        )}

        <Box display="flex" alignItems="center" gap={1}>
          {/* Mostra o botão de tracking apenas para o usuário que está trabalhando no card */}
          {isCurrentUserTracking && (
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
          )}
        </Box>

        <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
          {getProjectName(data?.taskWorkspace[0])}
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

export default CustomAppointmentAlternative;
