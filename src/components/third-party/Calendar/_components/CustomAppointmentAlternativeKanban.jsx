import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Chip,
  Typography,
  Box,
  Avatar,
  Tooltip,
  Portal,
} from '@mui/material';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import LinearProgress from '@mui/material/LinearProgress';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import RemoveIcon from '@mui/icons-material/Remove';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import { deepPurple } from '@mui/material/colors';
import { mockUsers } from 'pages/calendar';

const statusColors = {
  todo: '#f44336',
  'in-progress': '#ff9800',
  done: '#4caf50'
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

const calculateTotalTimeConsumed = (workSessions) => {
  if (!workSessions || !Array.isArray(workSessions)) return 0;
  return workSessions.reduce((total, session) => {
    if (session.endTime) {
      const start = new Date(session.startTime);
      const end = new Date(session.endTime);
      return total + Math.round((end - start) / 1000 / 60);
    }
    return total;
  }, 0);
};

const getPriorityIcon = (priority) => {
  switch (priority) {
    case 1:
      return <ArrowUpwardIcon sx={{ color: '#f44336', fontSize: '1rem' }} />;
    case 2:
      return <RemoveIcon sx={{ color: '#ff9800', fontSize: '1rem', transform: 'rotate(90deg)' }} />;
    case 3:
      return <ArrowDownwardIcon sx={{ color: '#4caf50', fontSize: '1rem' }} />;
    default:
      return <RemoveIcon sx={{ color: '#9e9e9e', fontSize: '1rem', transform: 'rotate(90deg)' }} />;
  }
};

const getPriorityLabel = (priority) => {
  switch (priority) {
    case 1:
      return 'Alta Prioridade';
    case 2:
      return 'Média Prioridade';
    case 3:
      return 'Baixa Prioridade';
    default:
      return 'Prioridade não definida';
  }
};

const TimeInfoTooltip = ({ data, isTracking, totalTimeConsumed, elapsedTimeFormatted, isOverTime, anchorEl }) => {
  if (!anchorEl) return null;

  const rect = anchorEl.getBoundingClientRect();

  return (
    <Portal>
      <Box
        sx={{
          position: 'fixed',
          top: rect.bottom + 8,
          left: rect.right - 220,
          width: 220,
          backgroundColor: '#fff',
          borderRadius: 1,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          p: 1.5,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          border: '1px solid rgba(0,0,0,0.1)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -6,
            right: 10,
            width: 12,
            height: 12,
            backgroundColor: '#fff',
            transform: 'rotate(45deg)',
            borderLeft: '1px solid rgba(0,0,0,0.1)',
            borderTop: '1px solid rgba(0,0,0,0.1)'
          }
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={0.5}>
            <AccessTimeIcon sx={{ fontSize: 14, color: '#666' }} />
            <Typography variant="caption" sx={{ color: '#666', fontSize: '0.75rem' }}>
              Estimado:
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.75rem' }}>
            {formatDuration(data.developmentHours)}
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={0.5}>
            <PersonIcon sx={{ fontSize: 14, color: '#666' }} />
            <Typography variant="caption" sx={{ color: '#666', fontSize: '0.75rem' }}>
              Consumido:
            </Typography>
          </Box>
          <Typography 
            variant="caption" 
            sx={{ 
              fontWeight: 500, 
              fontSize: '0.75rem',
              color: isOverTime ? '#f44336' : 'inherit'
            }}
          >
            {formatDuration(totalTimeConsumed / 60)}
          </Typography>
        </Box>
        {isTracking && (
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={0.5}>
              <PlayArrowIcon sx={{ fontSize: 14, color: '#4caf50' }} />
              <Typography variant="caption" sx={{ color: '#666', fontSize: '0.75rem' }}>
                Em andamento:
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.75rem', color: '#4caf50' }}>
              {elapsedTimeFormatted}
            </Typography>
          </Box>
        )}
        {isTracking && (
          <Box sx={{ mt: 0.5 }}>
            <LinearProgress
              variant="determinate"
              value={Math.min((totalTimeConsumed / 60) / (data?.developmentHours || 1) * 100, 100)}
              sx={{
                height: 4,
                borderRadius: 2,
                backgroundColor: '#e0e0e0',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: isOverTime ? '#f44336' : '#4caf50',
                  borderRadius: 2
                }
              }}
            />
          </Box>
        )}
        {Array.isArray(data?.assignedUsers) && data.assignedUsers.length > 0 && (
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" sx={{ color: '#666', fontSize: '0.75rem', mb: 0.5 }}>
              Responsáveis:
            </Typography>
            <Box display="flex" alignItems="center" gap={0.5}>
              {data.assignedUsers.map((au, idx) => (
                <Tooltip key={au.user?.id || idx} title={au.user?.username || 'Usuário'}>
                  <Avatar
                    src={au.user?.profile?.image_profile}
                    sx={{
                      width: 22,
                      height: 22,
                      fontSize: '0.7rem',
                      bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[500],
                      border: '1px solid #fff',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                      ml: idx === 0 ? 0 : -0.7
                    }}
                  >
                    {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                  </Avatar>
                </Tooltip>
              ))}
            </Box>
          </Box>
        )}
      </Box>
    </Portal>
  );
};

const CustomAppointmentAlternativeKanban = ({ data, style, onClick }) => {
  const totalTimeConsumed = calculateTotalTimeConsumed(data?.workSessions);
  const [elapsed, setElapsed] = useState(0);
  const [showTimeInfo, setShowTimeInfo] = useState(false);
  const timeInfoRef = useRef(null);
  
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
  const elapsedTimeFormatted = msToHHMMSS(elapsed);
  const isOverTime = (totalTimeConsumed / 60) > (data?.developmentHours || 0);

  const handleClick = (event) => {
    onClick(data)
  };
  
  const statusText = {
    todo: 'A Fazer',
    'in-progress': 'Em Andamento',
    done: 'Concluído'
  }[data?.status] || '';

  const hasImage = !!data?.imageUrl;

  return (
    <Card
      onClick={handleClick}
      sx={{
        cursor: 'pointer',
        ...style,
        backgroundColor: '#fff',
        borderRadius: 2,
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        position: 'relative',
        '&:hover': {
          boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
          transform: 'translateY(-2px)',
          transition: 'all 0.2s ease-in-out'
        },
        height: hasImage ? '280px' : 'auto',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {isTracking && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, #4caf50 0%, #8bc34a 100%)',
            animation: 'pulse 2s infinite',
            '@keyframes pulse': {
              '0%': { opacity: 1 },
              '50%': { opacity: 0.5 },
              '100%': { opacity: 1 }
            }
          }}
        />
      )}
      
      {hasImage && (
        <Box
          sx={{
            height: '120px',
            width: '100%',
            position: 'relative',
            overflow: 'hidden',
            backgroundImage: `url(${data.imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '40px',
              background: 'linear-gradient(to top, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%)',
              pointerEvents: 'none'
            }
          }}
        />
      )}
      
      <CardHeader
        avatar={
          <Tooltip title={getPriorityLabel(data?.priority)}>
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: 'rgba(0,0,0,0.04)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(0,0,0,0.1)'
              }}
            >
              {getPriorityIcon(data?.priority)}
            </Box>
          </Tooltip>
        }
        title={
          <Typography 
            variant="subtitle2" 
            noWrap 
            sx={{ 
              fontWeight: 600,
              color: '#2c3e50',
              fontSize: '0.9rem'
            }}
          >
            {data?.title || 'Sem título'}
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
              fontSize: '0.7rem',
              height: '20px',
              '& .MuiChip-label': {
                px: 1
              }
            }}
          />
        }
        sx={{ 
          padding: 1,
          '& .MuiCardHeader-content': {
            overflow: 'hidden'
          }
        }}
      />
      
      <CardContent sx={{ padding: 1, flexGrow: 1 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Tooltip title={data?.company?.name || getProjectName(data?.companyId)}>
            <Typography 
              variant="caption" 
              color="text.secondary" 
              noWrap 
              sx={{ 
                maxWidth: '150px',
                fontSize: '0.75rem'
              }}
            >
              {data?.company?.name || getProjectName(data?.companyId)}
            </Typography>
          </Tooltip>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1,
              position: 'relative'
            }}
          >
            {isTracking && (
              <Box
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleTracking(e);
                }}
                sx={{
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#f44336',
                  '&:hover': { opacity: 0.8 }
                }}
              >
                <StopIcon fontSize="small" />
              </Box>
            )}
            <Box
              ref={timeInfoRef}
              onMouseEnter={() => setShowTimeInfo(true)}
              onMouseLeave={() => setShowTimeInfo(false)}
              sx={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                color: isOverTime ? '#f44336' : '#666',
                '&:hover': { opacity: 0.8 }
              }}
            >
              <InfoOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption" sx={{ ml: 0.5, fontSize: '0.75rem' }}>
                {formatDuration(totalTimeConsumed / 60)}
              </Typography>
            </Box>
            {showTimeInfo && (
              <TimeInfoTooltip
                data={data}
                isTracking={isTracking}
                totalTimeConsumed={totalTimeConsumed}
                elapsedTimeFormatted={elapsedTimeFormatted}
                isOverTime={isOverTime}
                anchorEl={timeInfoRef.current}
              />
            )}
          </Box>
        </Box>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          {data?.estimatedDelivery && (
            <Box display="flex" alignItems="center" gap={0.5}>
              <CalendarTodayIcon sx={{ fontSize: 14, color: '#666' }} />
              <Typography variant="caption" sx={{ fontSize: '0.75rem', color: '#666' }}>
                {formatEstimatedDate(data.estimatedDelivery)}
              </Typography>
            </Box>
          )}
          {Array.isArray(data?.assignedUsers) && data.assignedUsers.length > 0 && (
            <Box display="flex" alignItems="center" gap={-0.5}>
              {data.assignedUsers.map((au, idx) => (
                <Tooltip key={au.user?.id || idx} title={au.user?.username || 'Usuário'}>
                  <Avatar
                    src={au.user?.profile?.image_profile}
                    sx={{
                      width: 24,
                      height: 24,
                      fontSize: '0.75rem',
                      bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[500],
                      border: '2px solid #fff',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      ml: idx === 0 ? 0 : -1
                    }}
                  >
                    {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                  </Avatar>
                </Tooltip>
              ))}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default CustomAppointmentAlternativeKanban;
