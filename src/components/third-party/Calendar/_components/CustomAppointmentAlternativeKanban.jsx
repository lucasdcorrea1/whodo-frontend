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
  Popper,
  Paper,
} from '@mui/material';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import RemoveIcon from '@mui/icons-material/Remove';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Timer from '@mui/icons-material/Timer';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';

import { deepPurple } from '@mui/material/colors';

import { useAuth } from 'contexts/auth-reducer/auth';
import { useOptimizedStatusInfo, useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import TrackingService from 'services/TrackingService';
import { toast } from 'react-toastify';
import useTracking from 'hooks/useTracking';
import { useCards } from 'contexts/card/cards';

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
    if (session.duration_minutes) {
      return total + session.duration_minutes;
    }
    
    const start = new Date(session.startTime).getTime();
    const end = session.endTime ? new Date(session.endTime).getTime() : now;
    
    if (end < start) return total;
    
    const sessionTime = Math.round((end - start) / 1000 / 60);
    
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
    case 0:
      return 'Urgente';
    case 1:
      return 'Crítica';
    case 2:
      return 'Alta';
    case 3:
      return 'Média';
    case 4:
      return 'Baixa';
    case 5:
      return 'Muito Baixa';
    default:
      return 'Sem prioridade';
  }
};

const getPriorityColor = (priority) => {
  switch (priority) {
    case 0:
      return '#ff1744'; // Vermelho mais vibrante para urgente
    case 1:
      return '#f44336';
    case 2:
      return '#ff9800';
    case 3:
      return '#4caf50';
    case 4:
      return '#2196f3';
    case 5:
      return '#9c27b0';
    default:
      return '#9e9e9e';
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
                primaryTypographyProps={{ fontSize: '0.85rem' }}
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
  return (
    <Popper
      open={true}
      anchorEl={anchorEl}
      placement="top"
      modifiers={[
        {
          name: 'offset',
          options: {
            offset: [0, 10],
          },
        },
      ]}
      style={{ zIndex: 1300 }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 2,
          maxWidth: 300,
          bgcolor: 'background.paper',
          border: '1px solid #e0e0e0',
          borderRadius: 2,
          boxShadow: 3
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Timer sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="subtitle2" fontWeight="bold">
            Informações de Tempo
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Tempo Total Consumido:
            </Typography>
            <Typography variant="body2" fontWeight="medium" color={isOverTime ? 'error.main' : 'text.primary'}>
              {formatDurationFromMinutes(totalTimeConsumed / 60)}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Tempo Estimado:
            </Typography>
            <Typography variant="body2" fontWeight="medium">
              {formatDuration(data?.developmentHours)}
            </Typography>
          </Box>

          {isTracking && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Sessão Atual:
              </Typography>
              <Typography variant="body2" fontWeight="medium" color="success.main">
                {elapsedTimeFormatted}
              </Typography>
            </Box>
          )}

          {isOverTime && (
            <Box sx={{ 
              mt: 1, 
              p: 1, 
              bgcolor: 'error.light', 
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'error.main'
            }}>
              <Typography variant="caption" color="error.main" fontWeight="medium">
                ⚠️ Tempo estimado ultrapassado
              </Typography>
            </Box>
          )}

          <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid #e0e0e0' }}>
            <Typography variant="caption" color="text.secondary">
              Status: {isTracking ? 'Em andamento' : 'Pausado'}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Popper>
  );
};

const TagsTooltip = ({ tags, anchorEl }) => {
  return (
    <Popper
      open={true}
      anchorEl={anchorEl}
      placement="top"
      modifiers={[
        {
          name: 'offset',
          options: {
            offset: [0, 10],
          },
        },
      ]}
      style={{ zIndex: 1300 }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 2,
          maxWidth: 300,
          bgcolor: 'background.paper',
          border: '1px solid #e0e0e0',
          borderRadius: 2,
          boxShadow: 3
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <LocalOfferIcon sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="subtitle2" fontWeight="bold">
            Tags ({tags.length})
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {tags.map((tag) => (
            <Chip 
              key={tag.tag_id.id} 
              label={tag.tag_id.name} 
              size="small" 
              sx={{
                backgroundColor: tag.tag_id.color,
                color: '#fff',
                fontSize: '0.75rem',
                height: '24px',
                border: 'none',
                '& .MuiChip-label': {
                  px: 1.5,
                  color: '#fff !important',
                  fontWeight: 'medium'
                }
              }} 
            />
          ))}
        </Box>
      </Paper>
    </Popper>
  );
};

const CustomAppointmentAlternativeKanban = ({ data, style, onClick, onTrackingUpdate, showStatus = false, showTracking = false, showCompany = false, showPriority = false  }) => {
  const totalTimeConsumed = calculateTotalTimeConsumed(data?.timeTracking);
  const [elapsed, setElapsed] = useState(0);
  const [showTimeInfo, setShowTimeInfo] = useState(false);
  const [showUsersInfo, setShowUsersInfo] = useState(false);
  const [showTagsInfo, setShowTagsInfo] = useState(false);
  const [loading, setLoading] = useState(false);
  const timeInfoRef = useRef(null);
  const usersInfoRef = useRef(null);
  const tagsInfoRef = useRef(null);
  const { state } = useAuth();
  const { currentWorkspace } = useWorkspaces();
  const effectiveWorkspaceId = data?.workspaceId || currentWorkspace?.id;
  
  // Usa o hook otimizado para buscar informações de status
  const statusInfo = useOptimizedStatusInfo(data?.status, effectiveWorkspaceId);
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
      toast.error(error.response.data.error);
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
  
  const statusText = statusInfo.label;
  const statusColor = statusInfo.color;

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
        height: 'auto',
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
            minHeight: '120px',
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
        // avatar={
        //   <Tooltip title={getPriorityLabel(data?.priority)}>
        //     <Box
        //       sx={{
        //         width: 24,
        //         height: 24,
        //         borderRadius: '50%',
        //         backgroundColor: 'rgba(0,0,0,0.04)',
        //         display: 'flex',
        //         alignItems: 'center',
        //         justifyContent: 'center',
        //         border: '1px solid rgba(0,0,0,0.1)'
        //       }}
        //     >
        //       {getPriorityIcon(data?.priority)}
        //     </Box>
        //   </Tooltip>
        // }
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
          showStatus ? (
            <Chip
              label={statusText || 'Sem status'}
              size="small"
              style={{
              backgroundColor: statusColor,
              color: '#fff'
            }}
            sx={{
              fontWeight: 500,
              fontSize: '0.7rem',
              height: '20px',
              border: 'none',
              '& .MuiChip-label': {
                px: 1,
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
          ) : showPriority ? (
            <Chip
              label={getPriorityLabel(data?.priority) || 'Sem prioridade'}
              size="small"
              style={{
              backgroundColor: getPriorityColor(data?.priority),
              color: '#fff'
            }}
            sx={{
              fontWeight: 500,
              fontSize: '0.7rem',
              height: '20px',
              border: 'none',
              '& .MuiChip-label': {
                px: 1,
                color: '#fff !important'
              },
              '&:hover': {
                backgroundColor: `${getPriorityColor(data?.priority)} !important`
              },
              '&.MuiChip-root': {
                backgroundColor: `${getPriorityColor(data?.priority)} !important`,
                color: '#fff !important'
              },
              ...(data?.priority === 1 && {
                animation: 'urgentPulse 1s infinite',
                '@keyframes urgentPulse': {
                  '0%': { 
                    opacity: 1,
                    transform: 'scale(1)'
                  },
                  '50%': { 
                    opacity: 0.6,
                    transform: 'scale(0.95)'
                  },
                  '100%': { 
                    opacity: 1,
                    transform: 'scale(1)'
                  }
                }
              })
            }}
          />
          ) : (
            <div></div>
          )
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
          {showCompany ? (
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
          ) : (
            <div></div>
          )}
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1,
              position: 'relative'
            }}
          >
            {/* {canTrack && (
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
            )} */}
            { showTracking && (
              <>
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
                </>
              )}
          </Box>
        </Box>

        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Box display="flex" alignItems="center" gap={0.5}>
            <CalendarTodayIcon sx={{ fontSize: 14, color: '#666' }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {formatEstimatedDate(data?.estimatedDelivery)}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={0.5}>
            <AccessTimeIcon sx={{ fontSize: 14, color: '#666' }} />
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
              {formatDuration(data?.developmentHours)}
            </Typography>
          </Box>
        </Box>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
          <Box>
            {data?.taskId && (
              <Chip
                label={data?.taskId}
                size="small"
                style={{
                  backgroundColor: '#acacac',
                  color: '#fff'
                }}
                sx={{
                  fontWeight: 500,
                  fontSize: '0.7rem',
                  height: '20px',
                  border: 'none',
                  color: '#fff !important'
                }}
              />
            )}
          </Box>

          {data?.assignedUsers && data.assignedUsers.length > 0 && (
            <Box 
              display="flex" 
              alignItems="center" 
              justifyContent="space-between"
              sx={{ position: 'relative' }}
            >
              <Box 
                ref={usersInfoRef}
                onMouseEnter={() => setShowUsersInfo(true)}
                onMouseLeave={() => setShowUsersInfo(false)}
                sx={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  cursor: 'pointer'
                }}
              >
                <Box sx={{ display: 'flex', ml: 1 }}>
                  {data.assignedUsers.slice(0, 3).map((au, index) => (
                    <Avatar
                      key={au.user?.id}
                      src={au.user?.profile?.image_profile}
                      sx={{
                        width: 24,
                        height: 24,
                        fontSize: '0.7rem',
                        ml: index > 0 ? -0.5 : 0,
                        border: '2px solid white',
                        bgcolor: au.user?.profile?.image_profile ? 'transparent' : deepPurple[500]
                      }}
                    >
                      {!au.user?.profile?.image_profile && getInitials(au.user?.username)}
                    </Avatar>
                  ))}
                  {data.assignedUsers.length > 3 && (
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        fontSize: '0.6rem',
                        ml: -0.5,
                        border: '2px solid white',
                        bgcolor: '#666'
                      }}
                    >
                      +{data.assignedUsers.length - 3}
                    </Avatar>
                  )}
                </Box>
              </Box>
              {showUsersInfo && (
                <UsersTooltip
                  users={data.assignedUsers}
                  anchorEl={usersInfoRef.current}
                />
              )}
            </Box>
          )}
        </Box>

        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1} gap={2}>
          {data?.taskTags && data?.taskTags.length > 0 && (
            <Box 
              sx={{ 
                display: 'flex', 
                flexWrap: 'wrap', 
                alignItems: 'center', 
                gap: 0.5,
                maxHeight: '48px',
                overflow: 'hidden',
                position: 'relative',
                flex: 1
              }}
            >
              {data.taskTags.slice(0, 4).map((tag) => (
                <Chip 
                  key={tag.tag_id.id} 
                  label={tag.tag_id.name} 
                  size="small" 
                  sx={{
                    backgroundColor: tag.tag_id.color,
                    color: '#fff',
                    fontSize: '0.7rem',
                    height: '20px',
                    border: 'none',
                    maxWidth: '80px',
                    '& .MuiChip-label': {
                      px: 1,
                      color: '#fff !important',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }
                  }} 
                />
              ))}
              
              {data.taskTags.length > 4 && (
                <Box
                  ref={tagsInfoRef}
                  onMouseEnter={() => setShowTagsInfo(true)}
                  onMouseLeave={() => setShowTagsInfo(false)}
                  sx={{
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: '24px',
                    height: '20px',
                    backgroundColor: '#666',
                    color: '#fff',
                    borderRadius: '12px',
                    fontSize: '0.65rem',
                    fontWeight: 'bold',
                    px: 0.5,
                    '&:hover': {
                      backgroundColor: '#555'
                    }
                  }}
                >
                  +{data.taskTags.length - 4}
                </Box>
              )}
              
              {(showTagsInfo || data.taskTags.length <= 4) && data.taskTags.length > 4 && showTagsInfo && (
                <TagsTooltip
                  tags={data.taskTags}
                  anchorEl={tagsInfoRef.current}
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
