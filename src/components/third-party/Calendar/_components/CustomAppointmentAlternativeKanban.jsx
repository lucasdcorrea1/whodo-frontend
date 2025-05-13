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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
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
import Timer from '@mui/icons-material/Timer';

import { deepPurple } from '@mui/material/colors';
import { mockUsers } from 'pages/calendar';
import { useAuth } from 'contexts/auth-reducer/auth';
import TrackingService from 'services/TrackingService';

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

const calculateTotalTimeConsumed = (timeTracking) => {
  if (!timeTracking || !Array.isArray(timeTracking)) return 0;
  
  const now = Date.now();
  return timeTracking.reduce((total, session) => {
    // Se já temos o totalTimeMinutes, usamos ele diretamente
    if (session.totalTimeMinutes) {
      return total + session.totalTimeMinutes;
    }
    
    // Se não temos totalTimeMinutes, calculamos a partir das datas
    const start = new Date(session.startTime).getTime();
    const end = session.endTime ? new Date(session.endTime).getTime() : now;
    
    // Validação para garantir que o tempo é positivo
    if (end < start) return total;
    
    // Calcula o tempo em minutos
    const sessionTime = Math.round((end - start) / 1000 / 60);
    
    // Validação para garantir que o tempo não é negativo
    return total + (sessionTime > 0 ? sessionTime : 0);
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

function formatDateTime(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatDurationFromMinutes(minutes) {
  if (!minutes && minutes !== 0) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.floor(minutes % 60);
  return `${hours.toString().padStart(2, '0')}:${remainingMinutes.toString().padStart(2, '0')}`;
}

const UsersTooltip = ({ users, anchorEl }) => {
  if (!anchorEl) return null;

  const rect = anchorEl.getBoundingClientRect();

  return (
    <Portal>
      <Box
        sx={{
          position: 'fixed',
          top: rect.bottom + 8,
          left: rect.left,
          width: 280,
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
            left: 20,
            width: 12,
            height: 12,
            backgroundColor: '#fff',
            transform: 'rotate(45deg)',
            borderLeft: '1px solid rgba(0,0,0,0.1)',
            borderTop: '1px solid rgba(0,0,0,0.1)'
          }
        }}
      >
        <Typography variant="subtitle2" sx={{ mb: 1, color: '#666' }}>
          Responsáveis
        </Typography>
        <List dense sx={{ p: 0 }}>
          {users.map((au) => (
            <ListItem key={au.user?.id} sx={{ px: 1, py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Avatar
                  src={au.user?.profile?.image_profile}
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: '0.8rem',
                    bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[500]
                  }}
                >
                  {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                </Avatar>
              </ListItemIcon>
              <ListItemText
                primary={au.user?.username}
                secondary={au.user?.email}
                primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: 500 }}
                secondaryTypographyProps={{ fontSize: '0.75rem' }}
              />
            </ListItem>
          ))}
        </List>
      </Box>
    </Portal>
  );
};

const TimeInfoTooltip = ({ data, isTracking, totalTimeConsumed, elapsedTimeFormatted, isOverTime, anchorEl }) => {
  if (!anchorEl) return null;

  const rect = anchorEl.getBoundingClientRect();
  const estimatedHours = data?.developmentHours || 0;
  const consumedHours = totalTimeConsumed / 60;
  const remainingHours = Math.max(0, estimatedHours - consumedHours);
  const progressPercentage = Math.min((consumedHours / estimatedHours) * 100, 100);

  return (
    <Portal>
      <Box
        sx={{
          position: 'fixed',
          top: rect.bottom + 8,
          left: rect.right - 280,
          width: 280,
          backgroundColor: '#fff',
          borderRadius: 1,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          p: 1.5,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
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
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1, color: '#666' }}>
            Tempo Estimado
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <AccessTimeIcon sx={{ fontSize: 16, color: '#666' }} />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {formatDuration(estimatedHours)}
            </Typography>
          </Box>
        </Box>

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1, color: '#666' }}>
            Tempo Consumido
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <PersonIcon sx={{ fontSize: 16, color: '#666' }} />
            <Typography 
              variant="body2" 
              sx={{ 
                fontWeight: 500,
                color: isOverTime ? '#f44336' : 'inherit'
              }}
            >
              {formatDurationFromMinutes(totalTimeConsumed)}
            </Typography>
          </Box>
        </Box>

        {isTracking && (
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, color: '#666' }}>
              Em Andamento
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <PlayArrowIcon sx={{ fontSize: 16, color: '#4caf50' }} />
              <Typography variant="body2" sx={{ fontWeight: 500, color: '#4caf50' }}>
                {elapsedTimeFormatted}
              </Typography>
            </Box>
          </Box>
        )}

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1, color: '#666' }}>
            Tempo Restante
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <Timer sx={{ fontSize: 16, color: '#666' }} />
            <Typography 
              variant="body2" 
              sx={{ 
                fontWeight: 500,
                color: isOverTime ? '#f44336' : 'inherit'
              }}
            >
              {formatDurationFromMinutes(Math.max(0, (estimatedHours * 60) - totalTimeConsumed))}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mt: 0.5 }}>
          <LinearProgress
            variant="determinate"
            value={progressPercentage}
            sx={{
              height: 6,
              borderRadius: 3,
              backgroundColor: '#e0e0e0',
              '& .MuiLinearProgress-bar': {
                backgroundColor: isOverTime ? '#f44336' : '#4caf50',
                borderRadius: 3
              }
            }}
          />
          <Typography variant="caption" sx={{ mt: 0.5, display: 'block', textAlign: 'right', color: '#666' }}>
            {Math.round(progressPercentage)}% concluído
          </Typography>
        </Box>
      </Box>
    </Portal>
  );
};

const CustomAppointmentAlternativeKanban = ({ data, style, onClick, onTrackingUpdate }) => {
  const totalTimeConsumed = calculateTotalTimeConsumed(data?.timeTracking);
  const [elapsed, setElapsed] = useState(0);
  const [showTimeInfo, setShowTimeInfo] = useState(false);
  const [showUsersInfo, setShowUsersInfo] = useState(false);
  const [loading, setLoading] = useState(false);
  const timeInfoRef = useRef(null);
  const usersInfoRef = useRef(null);
  const { state } = useAuth();
  const currentUserId = state.user?.id;
  
  useEffect(() => {
    let intervalId;
    const activeTracking = data?.timeTracking?.find(t => t.status === 'active');
    if (activeTracking?.startTime) {
      const start = new Date(activeTracking.startTime).getTime();
      intervalId = setInterval(() => {
        setElapsed(Date.now() - start);
      }, 1000);
    } else {
      setElapsed(0);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [data?.timeTracking]);
  
  const handleToggleTracking = async (e) => {
    e.stopPropagation();
    try {
      setLoading(true);
      const activeTracking = data?.timeTracking?.find(t => t.status === 'active' && t.userId === currentUserId);
      
      if (activeTracking) {
        await TrackingService.stopTracking(data.id, currentUserId);
      } else {
        await TrackingService.startTracking(data.id, currentUserId);
      }
      
      if (onTrackingUpdate) {
        onTrackingUpdate(data.id);
      }
    } catch (error) {
      console.error('Erro ao atualizar tracking:', error);
      // Aqui você pode adicionar uma notificação de erro se desejar
    } finally {
      setLoading(false);
    }
  };
  
  const canTrack = data?.assignedUsers?.some(au => au.user_id === currentUserId);
  const isTracking = !!data?.timeTracking?.find(t => t.status === 'active' && t.userId === currentUserId);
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
            {canTrack && (
              <Box
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleTracking(e);
                }}
                sx={{
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: isTracking ? '#f44336' : '#4caf50',
                  opacity: loading ? 0.7 : 1,
                  '&:hover': { opacity: loading ? 0.7 : 0.8 }
                }}
              >
                {loading ? (
                  <CircularProgress size={20} color="inherit" />
                ) : isTracking ? (
                  <StopIcon fontSize="small" />
                ) : (
                  <PlayArrowIcon fontSize="small" />
                )}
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
            <Box 
              ref={usersInfoRef}
              onMouseEnter={() => setShowUsersInfo(true)}
              onMouseLeave={() => setShowUsersInfo(false)}
              display="flex" 
              alignItems="center" 
              gap={-0.5}
              sx={{ cursor: 'pointer' }}
            >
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
              {showUsersInfo && (
                <UsersTooltip
                  users={data.assignedUsers}
                  anchorEl={usersInfoRef.current}
                />
              )}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default CustomAppointmentAlternativeKanban;
