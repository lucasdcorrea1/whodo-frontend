import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Paper,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  Stack,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';

import {
  AccessTime,
  Login,
  Logout,
  CalendarToday,
  PlayArrow,
  Stop,
  Person,
  Edit,
  Add,
  Close,
  Save,
  Delete,
  ExpandMore,
  TrendingUp,
  Work,
  Timer
} from '@mui/icons-material';

import { useAuth } from 'contexts/auth-reducer/auth';
import useTimeClock from 'hooks/useTimeClock';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import UserService from 'services/UserService';
import TrackingService from 'services/TrackingService';
import TimeClockService from 'services/TimeClockService';
import KanbanService from 'services/KanbanService';


const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const WORK_DAY_MINUTES = 8 * 60;

function formatDatePtBr(dateStr) {
  const [year, month, day] = dateStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
  });
}

function getDayLabel(dateStr) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const [year, month, day] = dateStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  today.setHours(0,0,0,0);
  yesterday.setHours(0,0,0,0);
  date.setHours(0,0,0,0);

  if (date.getTime() === today.getTime()) return `Hoje (${formatDatePtBr(dateStr)})`;
  if (date.getTime() === yesterday.getTime()) return `Ontem (${formatDatePtBr(dateStr)})`;
  return formatDatePtBr(dateStr);
}

const FilterBar = ({ startDate, endDate, onStartDateChange, onEndDateChange, selectedUserId, onUserChange, users, usersLoading, isAdmin, timeFormat, onTimeFormatChange }) => {
  return (
    <Card sx={{ mb: 4, boxShadow: 4, borderRadius: 5, p: 2, border: '2px solid #6c48e6' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
            <CalendarToday sx={{ fontSize: 40, color: '#6c48e6' }} />
            <Typography variant="h4" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1 }}>
              Filtros
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              label="Data Inicial"
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ max: endDate }}
              sx={{ width: 200 }}
            />
            <TextField
              label="Data Final"
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: startDate }}
              sx={{ width: 200 }}
            />

            {isAdmin && (
              <FormControl sx={{ minWidth: 220 }} size="small" disabled={usersLoading}>
                <InputLabel id="user-select-label">Filtrar usuário</InputLabel>
                <Select
                  labelId="user-select-label"
                  value={selectedUserId}
                  label="Filtrar usuário"
                  onChange={e => onUserChange(e.target.value)}
                  displayEmpty
                  renderValue={selected => {
                    if (!selected || selected === 0) return <span style={{ color: '#aaa' }}>Todos os usuários</span>;
                    const u = users.find(u => u.id === Number(selected));
                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar src={u?.profile?.image_profile} sx={{ width: 24, height: 24 }} />
                        <span>{u?.username || u?.profile?.full_name}</span>
                      </Box>
                    );
                  }}
                >
                  <MenuItem value={0}><Person sx={{ mr: 1 }} /> Todos os usuários</MenuItem>
                  {users.map(u => (
                    <MenuItem key={u.id} value={u.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar src={u.profile?.image_profile} sx={{ width: 24, height: 24 }} />
                        <span>{u.username || u.profile?.full_name}</span>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            <FormControl sx={{ minWidth: 200 }} size="small">
              <InputLabel id="time-format-label">Formato de Tempo</InputLabel>
              <Select
                labelId="time-format-label"
                value={timeFormat}
                label="Formato de Tempo"
                onChange={e => onTimeFormatChange(e.target.value)}
              >
                <MenuItem value="hours">Horas (ex: 8.5h)</MenuItem>
                <MenuItem value="detailed">Detalhado (ex: 8h 30m)</MenuItem>
                <MenuItem value="days">Dias e Horas (ex: 1d 8h)</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const formatDuration = (minutes, format = 'hours') => {
  const hours = minutes / 60;
  
  switch (format) {
    case 'hours':
      return `${hours.toFixed(1)}h`;
    case 'detailed':
      const wholeHours = Math.floor(hours);
      const remainingMinutes = Math.round((hours - wholeHours) * 60);
      return `${wholeHours}h ${remainingMinutes}m`;
    case 'days':
      const days = Math.floor(hours / 24);
      const remainingHours = Math.floor(hours % 24);
      const mins = Math.round((hours - Math.floor(hours)) * 60);
      if (days > 0) {
        return `${days}d ${remainingHours}h ${mins}m`;
      }
      return `${remainingHours}h ${mins}m`;
    default:
      return `${hours.toFixed(1)}h`;
  }
};

const UserStatsAccordion = ({ users, history, timeFormat }) => {
  const calculateUserStats = (userId) => {
    const userEvents = history.flatMap(day => 
      day.events.filter(event => event.userId === userId)
    );

    const totalWorkedMinutes = userEvents.reduce((total, event, index, array) => {
      if (event.details === 'Saída' && index > 0) {
        const previousEvent = array[index - 1];
        if (previousEvent.details === 'Entrada') {
          const startTime = new Date(previousEvent.eventTimestamp);
          const endTime = new Date(event.eventTimestamp);
          const diffMinutes = (endTime - startTime) / (1000 * 60);
          return total + diffMinutes;
        }
      }
      return total;
    }, 0);

    const completedDays = userEvents.reduce((days, event) => {
      if (event.details === 'Saída') {
        const date = new Date(event.eventTimestamp).toISOString().split('T')[0];
        if (!days.includes(date)) {
          days.push(date);
        }
      }
      return days;
    }, []).length;

    const averageMinutes = completedDays > 0 ? totalWorkedMinutes / completedDays : 0;

    return {
      totalWorkedMinutes,
      completedDays,
      averageMinutes
    };
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#6c48e6' }}>
        Estatísticas por Usuário
      </Typography>
      {users.map((user) => {
        const stats = calculateUserStats(user.id);
        return (
          <Accordion 
            key={user.id} 
            sx={{ 
              mb: 1,
              borderRadius: '8px !important',
              '&:before': { display: 'none' },
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
              border: '1px solid #e0e0e0'
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMore />}
              sx={{
                '&:hover': {
                  backgroundColor: 'rgba(108, 72, 230, 0.04)'
                },
                borderRadius: '8px'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                <Avatar
                  alt={user.username}
                  src={user.profile?.image_profile}
                  sx={{ 
                    width: 40, 
                    height: 40,
                    bgcolor: '#6c48e6',
                    color: '#fff'
                  }}
                >
                  {user.username.charAt(0)}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" fontWeight={600} color="#6c48e6">
                    {user.username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Chip
                    icon={<Work />}
                    label={`${stats.completedDays} dias trabalhados`}
                    color="primary"
                    variant="outlined"
                    size="small"
                    sx={{ 
                      borderColor: '#6c48e6',
                      color: '#6c48e6',
                      '& .MuiChip-icon': { color: '#6c48e6' }
                    }}
                  />
                </Stack>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Card sx={{ 
                    height: '100%',
                    borderRadius: 4,
                    background: '#f7f8fa',
                    border: '1px solid #e0e0e0'
                  }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <AccessTime />
                        <Typography variant="subtitle2" color="#6c48e6">Tempo Total</Typography>
                      </Box>
                      <Typography variant="h6" color="#6c48e6" fontWeight="bold">
                        {formatDuration(stats.totalWorkedMinutes, timeFormat)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card sx={{ 
                    height: '100%',
                    borderRadius: 4,
                    background: '#f7f8fa',
                    border: '1px solid #e0e0e0'
                  }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <TrendingUp />
                        <Typography variant="subtitle2" color="#6c48e6">Média por Dia</Typography>
                      </Box>
                      <Typography variant="h6" color="#6c48e6" fontWeight="bold">
                        {formatDuration(stats.averageMinutes, timeFormat)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card sx={{ 
                    height: '100%',
                    borderRadius: 4,
                    background: '#f7f8fa',
                    border: '1px solid #e0e0e0'
                  }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <CalendarToday />
                        <Typography variant="subtitle2" color="#6c48e6">Dias Trabalhados</Typography>
                      </Box>
                      <Typography variant="h6" color="#6c48e6" fontWeight="bold">
                        {stats.completedDays}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Box>
  );
};

const CardStats = ({ cards, timeFormat, history, startDate, endDate }) => {
  const calculateCardStats = (card) => {
    const totalTrackedMinutes = card.timeTracking?.reduce((total, tracking) => {
      if (tracking.status === 'completed') {
        return total + tracking.totalTimeMinutes;
      }
      return total;
    }, 0) || 0;

    const estimatedMinutes = card.developmentHours * 60;
    const progress = estimatedMinutes > 0 ? (totalTrackedMinutes / estimatedMinutes) * 100 : 0;

    return {
      totalTrackedMinutes,
      estimatedMinutes,
      progress,
      status: card.status,
      priority: card.priority
    };
  };

  const calculatePeriodStats = () => {
    // Cálculo de horas estimadas nos cards
    const totalEstimated = cards.reduce((total, card) => total + (card.developmentHours * 60), 0);
    
    // Cálculo de horas registradas nos cards
    const totalTracked = cards.reduce((total, card) => {
      return total + (card.timeTracking?.reduce((trackingTotal, tracking) => {
        return trackingTotal + (tracking.status === 'completed' ? tracking.totalTimeMinutes : 0);
      }, 0) || 0);
    }, 0);

    // Cálculo de horas batidas de ponto
    const totalPunchedMinutes = history.reduce((total, day) => {
      return total + day.events.reduce((dayTotal, event, index, array) => {
        if (event.details === 'Saída' && index > 0) {
          const previousEvent = array[index - 1];
          if (previousEvent.details === 'Entrada') {
            const startTime = new Date(previousEvent.eventTimestamp);
            const endTime = new Date(event.eventTimestamp);
            const diffMinutes = (endTime - startTime) / (1000 * 60);
            return dayTotal + diffMinutes;
          }
        }
        return dayTotal;
      }, 0);
    }, 0);

    const cardsByStatus = cards.reduce((acc, card) => {
      acc[card.status] = (acc[card.status] || 0) + 1;
      return acc;
    }, {});

    // Cálculo de métricas semanais
    const weeklyStats = history.reduce((acc, day) => {
      // Só considera dias que têm eventos
      if (day.events.length === 0) return acc;

      const weekNumber = getWeekNumber(new Date(day.date));
      if (!acc[weekNumber]) {
        acc[weekNumber] = {
          punchedMinutes: 0,
          trackedMinutes: 0,
          estimatedMinutes: 0,
          days: new Set(),
          startDate: day.date,
          endDate: day.date
        };
      }
      
      // Atualiza as datas de início e fim da semana
      if (new Date(day.date) < new Date(acc[weekNumber].startDate)) {
        acc[weekNumber].startDate = day.date;
      }
      if (new Date(day.date) > new Date(acc[weekNumber].endDate)) {
        acc[weekNumber].endDate = day.date;
      }
      
      // Adiciona horas batidas de ponto
      const dayPunchedMinutes = day.events.reduce((total, event, index, array) => {
        if (event.details === 'Saída' && index > 0) {
          const previousEvent = array[index - 1];
          if (previousEvent.details === 'Entrada') {
            const startTime = new Date(previousEvent.eventTimestamp);
            const endTime = new Date(event.eventTimestamp);
            return total + (endTime - startTime) / (1000 * 60);
          }
        }
        return total;
      }, 0);
      
      acc[weekNumber].punchedMinutes += dayPunchedMinutes;
      acc[weekNumber].days.add(day.date);
      
      return acc;
    }, {});

    // Adiciona horas registradas nos cards por semana
    cards.forEach(card => {
      card.timeTracking?.forEach(tracking => {
        if (tracking.status === 'completed') {
          const trackingDate = new Date(tracking.startTime);
          const weekNumber = getWeekNumber(trackingDate);
          if (weeklyStats[weekNumber]) {
            weeklyStats[weekNumber].trackedMinutes += tracking.totalTimeMinutes;
            weeklyStats[weekNumber].estimatedMinutes += card.developmentHours * 60;
          }
        }
      });
    });

    return {
      totalEstimated,
      totalTracked,
      totalPunchedMinutes,
      progress: totalEstimated > 0 ? (totalTracked / totalEstimated) * 100 : 0,
      cardsByStatus,
      weeklyStats
    };
  };

  const getWeekNumber = (date) => {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  const formatDateRange = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return `${startDate.toLocaleDateString('pt-BR')} - ${endDate.toLocaleDateString('pt-BR')}`;
  };

  const periodStats = calculatePeriodStats();

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={3}>
        {/* Resumo do Período */}
        <Grid item xs={12}>
          <Card sx={{ 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #6c48e6 0%, #8a6de6 100%)',
            color: 'white',
            p: 3
          }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Período Selecionado
              </Typography>
              <Typography variant="h5" fontWeight="bold">
                {formatDateRange(startDate, endDate)}
              </Typography>
            </Box>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Typography variant="h6" gutterBottom>Estimativa Total</Typography>
                <Typography variant="h4" fontWeight="bold">
                  {formatDuration(periodStats.totalEstimated, timeFormat)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="h6" gutterBottom>Tempo em Cards</Typography>
                <Typography variant="h4" fontWeight="bold">
                  {formatDuration(periodStats.totalTracked, timeFormat)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="h6" gutterBottom>Tempo Batido</Typography>
                <Typography variant="h4" fontWeight="bold">
                  {formatDuration(periodStats.totalPunchedMinutes, timeFormat)}
                </Typography>
              </Grid>
              <Grid item xs={12} md={3}>
                <Typography variant="h6" gutterBottom>Progresso Geral</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={periodStats.progress}
                      sx={{
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: 'white'
                        }
                      }}
                    />
                  </Box>
                  <Typography variant="h6" fontWeight="bold">
                    {Math.round(periodStats.progress)}%
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        {/* Estatísticas Semanais */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 4, p: 3 }}>
            <Typography variant="h6" gutterBottom color="#6c48e6">
              Estatísticas Semanais
            </Typography>
            <Grid container spacing={2}>
              {Object.entries(periodStats.weeklyStats).map(([week, stats]) => (
                <Grid item xs={12} md={6} lg={4} key={week}>
                  <Card sx={{ 
                    borderRadius: 3,
                    background: '#f7f8fa',
                    border: '1px solid #e0e0e0'
                  }}>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={600} color="#6c48e6" gutterBottom>
                        Semana {week}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {formatDateRange(stats.startDate, stats.endDate)}
                      </Typography>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Dias trabalhados: {stats.days.size}
                        </Typography>
                      </Box>
                      <Stack spacing={1}>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Tempo Batido
                          </Typography>
                          <Typography variant="h6" color="#6c48e6">
                            {formatDuration(stats.punchedMinutes, timeFormat)}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Tempo em Cards
                          </Typography>
                          <Typography variant="h6" color="#6c48e6">
                            {formatDuration(stats.trackedMinutes, timeFormat)}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Estimativa
                          </Typography>
                          <Typography variant="h6" color="#6c48e6">
                            {formatDuration(stats.estimatedMinutes, timeFormat)}
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Card>
        </Grid>

        {/* Status dos Cards */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 4, p: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Chip
                label={`Todo: ${periodStats.cardsByStatus.todo || 0}`}
                color="info"
                sx={{ px: 2 }}
              />
              <Chip
                label={`Em Progresso: ${periodStats.cardsByStatus['in-progress'] || 0}`}
                color="warning"
                sx={{ px: 2 }}
              />
              <Chip
                label={`Concluído: ${periodStats.cardsByStatus.done || 0}`}
                color="success"
                sx={{ px: 2 }}
              />
            </Box>
          </Card>
        </Grid>

        {/* Lista de Cards */}
        {cards.map((card) => {
          const stats = calculateCardStats(card);
          return (
            <Grid item xs={12} key={card.id}>
              <Card sx={{ 
                borderRadius: 4,
                background: '#f7f8fa',
                border: '1px solid #e0e0e0',
                transition: 'all 0.3s',
                '&:hover': {
                  boxShadow: 4,
                  transform: 'translateY(-2px)'
                }
              }}>
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={8}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Avatar 
                          sx={{ 
                            bgcolor: card.status === 'done' ? 'success.main' : 
                                   card.status === 'in-progress' ? 'warning.main' : 
                                   'info.main' 
                          }}
                        >
                          {card.title.charAt(0)}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" fontWeight={600} color="#6c48e6">
                            {card.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {card.description?.replace(/<[^>]*>/g, '').substring(0, 100)}...
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Progresso
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {Math.round(stats.progress)}%
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={stats.progress}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            mb: 1,
                            '& .MuiLinearProgress-bar': {
                              background: stats.progress >= 100 ? '#43a047' : '#6c48e6'
                            }
                          }}
                        />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="caption" color="text.secondary">
                            Registrado: {formatDuration(stats.totalTrackedMinutes, timeFormat)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Estimado: {formatDuration(stats.estimatedMinutes, timeFormat)}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Status
                          </Typography>
                          <Chip 
                            label={card.status}
                            color={card.status === 'done' ? 'success' : 
                                  card.status === 'in-progress' ? 'warning' : 
                                  'info'}
                            size="small"
                          />
                        </Box>
                        <Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Prioridade
                          </Typography>
                          <Chip 
                            label={`Prioridade ${card.priority}`}
                            color={card.priority === 1 ? 'error' : 'warning'}
                            size="small"
                          />
                        </Box>
                        <Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Atribuídos
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            {card.assignedUsers?.map(user => (
                              <Chip
                                key={user.user_id}
                                avatar={<Avatar src={user.user?.profile?.image_profile}>{user.user?.username?.charAt(0)}</Avatar>}
                                label={user.user?.username}
                                size="small"
                                variant="outlined"
                              />
                            ))}
                          </Box>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

const TimeClockPage = () => {
  const navigate = useNavigate();
  const { state } = useAuth();
  const { user } = state;

  const isAdmin = user?.roles?.some(r => r.name === 'admin' || r.name === 'super.admin' || r.name === 'super_admin');
  const [selectedUserId, setSelectedUserId] = useState(isAdmin ? 0 : user?.id);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [timeFormat, setTimeFormat] = useState('hours');
  const [cards, setCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(false);

  useEffect(() => {
    if (!user?.id) {
      toast.error('Usuário não encontrado. Redirecionando...');
      navigate('/console');
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    if (isAdmin) {
      setUsersLoading(true);
      UserService.getUsers()
        .then(setUsers)
        .catch(() => toast.error('Erro ao carregar usuários'))
        .finally(() => setUsersLoading(false));
    }
  }, [isAdmin]);

  // useEffect(() => {
  //   const fetchCards = async () => {
  //     if (!isAdmin) return;
  //     setLoadingCards(true);
  //     try {
  //       const data = await KanbanService.getCards();
  //       setCards(data);
  //     } catch (error) {
  //       toast.error('Erro ao carregar cards');
  //     } finally {
  //       setLoadingCards(false);
  //     }
  //   };
  //   fetchCards();
  // }, [isAdmin]);

  if (!user?.id) {
    return null;
  }

  const userIdForHook = isAdmin && (selectedUserId === 0 || selectedUserId === '0') ? null : selectedUserId;

  const {
    isClockedIn,
    lastPoint,
    history,
    error,
    loading,
    registerPoint,
    loadHistory,
  } = useTimeClock(userIdForHook);

  const handlePoint = async () => {
    try {
      await registerPoint();
      toast.success('Ponto registrado com sucesso!');
    } catch (error) {
      toast.error(error.message || 'Erro ao registrar ponto');
    }
  };

  const [cardsTracking, setCardsTracking] = useState([]);
  const [errorCards, setErrorCards] = useState(null);

  const cardsGrouped = (cardsTracking || []).reduce((acc, tracking) => {
    const cardId = tracking.entityId;
    if (!acc[cardId]) {
      acc[cardId] = {
        cardId,
        cardTitle: `Card #${cardId}`,
        users: []
      };
    }
    acc[cardId].users.push({
      userId: tracking.userId,
      username: tracking.user?.username,
      profile: tracking.user?.profile,
      trackedMinutes: tracking.totalTimeMinutes
    });
    return acc;
  }, {});
  const cardsArray = Object.values(cardsGrouped);

  const renderCardsReport = () => (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 900, color: '#6c48e6', mb: 2 }}>
        Relatório de Horas em Cards (Kanban)
      </Typography>
      {loadingCards ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80px">
          <CircularProgress />
        </Box>
      ) : errorCards ? (
        <Alert severity="error">{errorCards}</Alert>
      ) : (
        <Grid container spacing={2}>
          {cardsArray.length === 0 && (
            <Typography color="text.secondary" sx={{ ml: 2 }}>Nenhum dado encontrado para hoje.</Typography>
          )}
          {cardsArray.map(card => (
            <Grid item xs={12} md={6} lg={4} key={card.cardId}>
              <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  {card.cardTitle}
                </Typography>
                <List>
                  {card.users && card.users.length > 0 ? card.users.map(u => (
                    <ListItem key={u.userId}>
                      <ListItemAvatar>
                        <Avatar src={u.profile?.image_profile} />
                      </ListItemAvatar>
                      <ListItemText
                        primary={<>
                          <span style={{ fontWeight: 700 }}>{u.username}</span>
                          {u.trackedMinutes > 0 ? (
                            <span style={{ color: '#43a047', marginLeft: 8 }}>
                              {Math.floor(u.trackedMinutes / 60)}h {Math.round(u.trackedMinutes % 60)}m
                            </span>
                          ) : (
                            <span style={{ color: '#e65100', marginLeft: 8 }}>Não pontuou</span>
                          )}
                        </>}
                      />
                    </ListItem>
                  )) : (
                    <Typography color="text.secondary">Nenhum usuário pontuou neste card.</Typography>
                  )}
                </List>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  const calculateWorkedTime = (events, isClockedIn = false) => {
    if (!events || events.length === 0) return 0;
    
    let totalMinutes = 0;
    const sortedEvents = [...events].sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp));
    
    const hasOddRecords = sortedEvents.length % 2 !== 0;
    const lastEvent = sortedEvents[sortedEvents.length - 1];
    
    for (let i = 0; i < sortedEvents.length - 1; i += 2) {
      const entry = new Date(sortedEvents[i].eventTimestamp);
      const exit = new Date(sortedEvents[i + 1].eventTimestamp);
      const diffMinutes = (exit - entry) / (1000 * 60);
      totalMinutes += diffMinutes;
    }
    
    if (hasOddRecords && isClockedIn) {
      const lastEntry = new Date(lastEvent.eventTimestamp);
      const now = new Date();
      const diffMinutes = (now - lastEntry) / (1000 * 60);
      totalMinutes += diffMinutes;
    }
    
    return totalMinutes;
  };

  const getDayStatus = (events, isClockedIn) => {
    if (!events || events.length === 0) return { type: 'empty', label: 'Sem registros' };
    
    const hasOddRecords = events.length % 2 !== 0;
    const workedTime = calculateWorkedTime(events, isClockedIn);
    const isOvertime = workedTime > WORK_DAY_MINUTES;
    
    if (hasOddRecords) {
      return { 
        type: 'warning', 
        label: isClockedIn ? 'Em andamento' : 'Registro incompleto',
        color: 'warning'
      };
    }
    
    if (isOvertime) {
      return { 
        type: 'overtime', 
        label: 'Hora extra',
        color: 'error'
      };
    }
    
    return { 
      type: 'normal', 
      label: 'Registro completo',
      color: 'success'
    };
  };

  const formatWorkedTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const renderUserProgress = () => {
    if (!history || !Array.isArray(history)) return null;
    

    const today = new Date().toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).split('/').reverse().join('-');
    
    const todayData = history.filter(day => day.date === today);
    const todayEvents = todayData[0]?.events || [];
    const workedTime = calculateWorkedTime(todayEvents, isClockedIn);
    const percent = Math.min(100, Math.round((workedTime / WORK_DAY_MINUTES) * 100));
    const isOvertime = workedTime > WORK_DAY_MINUTES;
    const dayStatus = getDayStatus(todayEvents, isClockedIn);
    
    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 900, color: '#6c48e6', mb: 2 }}>
          Seu Progresso do Dia
        </Typography>
        <Card sx={{ p: 3, borderRadius: 4, boxShadow: 2, background: '#fff', border: '2px solid #6c48e6' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar src={user.profile?.image_profile} sx={{ width: 48, height: 48, mr: 2 }} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{user.username || user.profile?.full_name}</Typography>
              <Typography variant="body2" color={dayStatus.color}>
                {dayStatus.label}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              Tempo total: {formatWorkedTime(workedTime)} / 8h
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(100, percent)}
            sx={{
              height: 18,
              borderRadius: 9,
              background: '#e9e4f0',
              transition: 'all 0.7s cubic-bezier(.4,0,.2,1)',
              '& .MuiLinearProgress-bar': {
                background: isOvertime ? '#f44336' : (percent >= 100 ? '#43a047' : '#6c48e6'),
                transition: 'width 1s cubic-bezier(.4,0,.2,1)',
                animation: isClockedIn ? 'progressBarAnim 2s linear infinite' : 'none'
              }
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Typography variant="caption" color={isOvertime ? 'error' : (percent >= 100 ? 'success.main' : 'text.secondary')}>
              {percent}%
            </Typography>
            <Typography variant="caption" color={isOvertime ? 'error' : (percent < 100 ? 'warning.main' : 'success.main')}>
              {isOvertime 
                ? `${formatWorkedTime(workedTime - WORK_DAY_MINUTES)} de hora extra`
                : (percent < 100 ? `${formatWorkedTime(WORK_DAY_MINUTES - workedTime)} restantes` : 'Meta atingida')}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  };

  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    const lasWeek = new Date(today.setDate(today.getDate() - today.getDay() - 6));
    return lasWeek.toISOString().split('T')[0];
  });
  
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  useEffect(() => {
    loadHistory(selectedUserId, startDate, endDate);
  }, [startDate, endDate, selectedUserId, user.id]);

  const renderDateFilters = () => (
    <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
      <TextField
        label="Data Inicial"
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        InputLabelProps={{ shrink: true }}
        inputProps={{ max: endDate }}
        sx={{ width: 200 }}
      />
      {isAdmin && (
        <TextField
          label="Data Final"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ min: startDate }}
          sx={{ width: 200 }}
        /> 
      )}
    </Box>
  );

  const [adjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [newTimeRecord, setNewTimeRecord] = useState({
    eventTimestamp: '',
    details: '',
    notes: ''
  });
  const [loadingAdjustment, setLoadingAdjustment] = useState(false);


  const handleCloseAdjustmentModal = () => {
    setAdjustmentModalOpen(false);
    setSelectedRecord(null);
    setNewTimeRecord({
      eventTimestamp: '',
      details: '',
      notes: ''
    });
  };

  const handleSaveAdjustment = async () => {
    if (!selectedRecord) return;

    setLoadingAdjustment(true);
    try {
      await TimeClockService.requestTimeAdjustment(selectedRecord.id, {
        eventTimestamp: newTimeRecord.eventTimestamp,
        details: newTimeRecord.details,
        notes: newTimeRecord.notes
      });
      toast.success('Solicitação de ajuste enviada com sucesso!');
      handleCloseAdjustmentModal();
      loadHistory();
    } catch (error) {
      toast.error(error.message || 'Erro ao solicitar ajuste');
    } finally {
      setLoadingAdjustment(false);
    }
  };

  const renderAdjustmentModal = () => (
    <Dialog 
      open={adjustmentModalOpen} 
      onClose={handleCloseAdjustmentModal}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ 
        bgcolor: '#6c48e6', 
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        Solicitar Ajuste de Ponto
        <IconButton onClick={handleCloseAdjustmentModal} sx={{ color: 'white' }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <Stack spacing={3}>
          <TextField
            label="Horário do Ponto"
            type="datetime-local"
            value={newTimeRecord.eventTimestamp}
            onChange={(e) => setNewTimeRecord(prev => ({ ...prev, eventTimestamp: e.target.value }))}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel>Tipo de Ponto</InputLabel>
            <Select
              value={newTimeRecord.details}
              label="Tipo de Ponto"
              onChange={(e) => setNewTimeRecord(prev => ({ ...prev, details: e.target.value }))}
            >
              <MenuItem value="Entrada">Entrada</MenuItem>
              <MenuItem value="Saída">Saída</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Observações"
            multiline
            rows={4}
            value={newTimeRecord.notes}
            onChange={(e) => setNewTimeRecord(prev => ({ ...prev, notes: e.target.value }))}
            fullWidth
          />
          {selectedRecord && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Registro Original:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip 
                  label={`Horário: ${formatDateTime(selectedRecord.eventTimestamp)}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip 
                  label={`Tipo: ${selectedRecord.details}`}
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: '#f5f5f5' }}>
        <Button 
          onClick={handleCloseAdjustmentModal}
          variant="outlined"
          color="inherit"
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSaveAdjustment}
          variant="contained"
          color="primary"
          disabled={loadingAdjustment}
          startIcon={loadingAdjustment ? <CircularProgress size={20} /> : <Save />}
        >
          {loadingAdjustment ? 'Enviando...' : 'Solicitar Ajuste'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const [editDayModalOpen, setEditDayModalOpen] = useState(false);
  const [editingDayRecords, setEditingDayRecords] = useState([]);
  const [editingDay, setEditingDay] = useState('');
  const [editingNotes, setEditingNotes] = useState('');

  const handleOpenEditDayModal = (date, records) => {
    setEditingDay(date);
    setEditingDayRecords(records.map(r => ({ 
      id: r.id,
      eventTimestamp: r.eventTimestamp
    })).sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp)));
    setEditingNotes('');
    setEditDayModalOpen(true);
  };

  const handleCloseEditDayModal = () => {
    setEditDayModalOpen(false);
    setEditingDay('');
    setEditingDayRecords([]);
    setEditingNotes('');
  };

  const handleAddRecord = (position = null) => {
    if (position === null) {
      const newRecord = {
        id: `temp_${Date.now()}`,
        eventTimestamp: new Date().toISOString().slice(0, 16)
      };
      setEditingDayRecords(prev => [...prev, newRecord].sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp)));
    } else {
      const prevRecord = editingDayRecords[position];
      const nextRecord = editingDayRecords[position + 1];
      
      if (prevRecord && nextRecord) {
        const prevTime = new Date(prevRecord.eventTimestamp).getTime();
        const nextTime = new Date(nextRecord.eventTimestamp).getTime();
        const avgTime = new Date((prevTime + nextTime) / 2);
        
        const newRecord = {
          id: `temp_${Date.now()}`,
          eventTimestamp: avgTime.toISOString().slice(0, 16)
        };
        
        setEditingDayRecords(prev => {
          const newRecords = [...prev];
          newRecords.splice(position + 1, 0, newRecord);
          return newRecords;
        });
      } else {
        const newRecord = {
          id: `temp_${Date.now()}`,
          eventTimestamp: new Date().toISOString().slice(0, 16)
        };
        setEditingDayRecords(prev => [...prev, newRecord].sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp)));
      }
    }
  };

  const handleEditDayRecordChange = (idx, value) => {
    setEditingDayRecords(prev => {
      const newRecords = [...prev];
      newRecords[idx] = { ...newRecords[idx], eventTimestamp: value };
      return newRecords.sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp));
    });
  };

  const handleRemoveRecord = (id) => {
    setEditingDayRecords(prev => prev.filter(r => r.id !== id));
  };

  const handleSaveEditDay = async () => {
    try {
      setLoadingAdjustment(true);
      for (const rec of editingDayRecords.filter(r => !r.id.startsWith('temp_'))) {
        await TimeClockService.deleteTimeRecord(rec.id);
      }
      for (const rec of editingDayRecords) {
        await TimeClockService.requestTimeAdjustment(null, {
          eventTimestamp: rec.eventTimestamp,
          notes: editingNotes
        });
      }
      toast.success('Ajustes salvos com sucesso!');
      handleCloseEditDayModal();
      loadHistory();
    } catch (error) {
      toast.error(error.message || 'Erro ao salvar ajustes');
    } finally {
      setLoadingAdjustment(false);
    }
  };

  const renderEditDayModal = () => (
    <Dialog 
      open={editDayModalOpen} 
      onClose={handleCloseEditDayModal}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ bgcolor: '#6c48e6', color: 'white' }}>
        Editar registros do dia {editingDay && new Date(editingDay).toLocaleDateString('pt-BR', {
          weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
        })}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Horários do dia
            </Typography>
            <Button
              startIcon={<Add />}
              onClick={() => handleAddRecord()}
              variant="outlined"
              color="primary"
            >
              Adicionar Horário
            </Button>
          </Box>
          
          {editingDayRecords.map((rec, idx) => (
            <React.Fragment key={rec.id}>
              <Box sx={{ 
                display: 'flex', 
                gap: 2, 
                alignItems: 'center',
                border: '1px solid #eee',
                borderRadius: 2,
                p: 2
              }}>
                <TextField
                  label="Horário"
                  type="datetime-local"
                  value={rec.eventTimestamp ? new Date(rec.eventTimestamp).toISOString().slice(0, 16) : ''}
                  onChange={e => handleEditDayRecordChange(idx, e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                <IconButton 
                  color="error" 
                  onClick={() => handleRemoveRecord(rec.id)}
                  sx={{ ml: 1 }}
                >
                  <Delete />
                </IconButton>
              </Box>
              
              {/* Botão para adicionar entre registros */}
              {idx < editingDayRecords.length - 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
                  <Tooltip title="Adiciona um horário na média entre os registros adjacentes">
                    <Button
                      size="small"
                      startIcon={<Add />}
                      onClick={() => handleAddRecord(idx)}
                      variant="text"
                      color="primary"
                    >
                      Adicionar horário entre estes
                    </Button>
                  </Tooltip>
                </Box>
              )}
            </React.Fragment>
          ))}

          <TextField
            label="Observações Gerais"
            multiline
            rows={4}
            value={editingNotes}
            onChange={(e) => setEditingNotes(e.target.value)}
            fullWidth
            placeholder="Adicione observações gerais para esta solicitação de ajuste..."
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: '#f5f5f5' }}>
        <Button onClick={handleCloseEditDayModal} variant="outlined" color="inherit">
          Cancelar
        </Button>
        <Button
          onClick={handleSaveEditDay}
          variant="contained"
          color="primary"
          disabled={loadingAdjustment || editingDayRecords.length === 0}
          startIcon={loadingAdjustment ? <CircularProgress size={20} /> : <Save />}
        >
          {loadingAdjustment ? 'Salvando...' : 'Salvar Ajustes'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderHistoryByDay = () => {
    if (!history || !Array.isArray(history)) return null;
    return history.map((dayData) => {
      const { date, events } = dayData;
      if (!events || events.length === 0) return null;
      
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().split('T')[0];
      const currentHistoryIsToday = date === today;
      const dayStatus = getDayStatus(events, currentHistoryIsToday && isClockedIn);
      const workedTime = calculateWorkedTime(events, currentHistoryIsToday && isClockedIn);
      const isOvertime = workedTime > WORK_DAY_MINUTES;
      
      if (!events.length) return null;
      return (
        <Box key={date} sx={{ mb: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            mb: 2, 
            pl: 2,
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#6c48e6' }}>
                {getDayLabel(date)}
              </Typography>
              {!currentHistoryIsToday ? (
                <Stack direction="row" spacing={1}>
                  <Chip 
                    label={`Tempo: ${formatWorkedTime(workedTime)}`}
                    color={isOvertime ? 'error' : 'primary'}
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip 
                    label={dayStatus.label}
                    color={dayStatus.color}
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                  {isOvertime && (
                    <Chip 
                      label={`+${formatWorkedTime(workedTime - WORK_DAY_MINUTES)} extra`}
                      color="error"
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  )}
                </Stack>
              ) : (
                <Chip 
                  label={`Expediente em andamento`}
                  color="primary"
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Box>
            {!currentHistoryIsToday && (
              <Tooltip title="Editar todos os horários do dia">
                <IconButton 
                  color="primary" 
                  onClick={() => handleOpenEditDayModal(date, events)}
                  disabled={events.length % 2 !== 0}
                >
                  <Edit />
                </IconButton>
              </Tooltip>
            )}
          </Box>
          <Paper sx={{ borderRadius: 4, background: '#f7f8fa', overflow: 'hidden' }}>
            {events.map((event, index) => (
              <React.Fragment key={event.id}>
                <ListItem 
                  alignItems="flex-start"
                  sx={{
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: 'rgba(108, 72, 230, 0.04)',
                      cursor: 'pointer'
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: event.details === 'Entrada' ? 'success.main' : 'error.main' }}>
                      {event.details === 'Entrada' ? <Login /> : <Logout />}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="h6" sx={{ fontWeight: 700, color: '#6c48e6' }}>
                        {new Date(event.eventTimestamp).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    }
                    secondary={
                      <>
                        <Typography component="span" variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
                          {event.details}
                        </Typography>
                        {isAdmin && event.user && (
                          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                            Usuário: {event.user.profile?.full_name || event.user.username}
                          </Typography>
                        )}
                      </>
                    }
                  />
                </ListItem>
                {index < events.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </Paper>
        </Box>
      );
    }).filter(Boolean);
  };

  return (
    <Box sx={{ p: 3, background: 'linear-gradient(120deg, #f7f8fa 60%, #e9e4f0 100%)', minHeight: '100vh' }}>
      {isAdmin ? (
        <>
          <FilterBar 
            startDate={startDate}
            endDate={endDate}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            selectedUserId={selectedUserId}
            onUserChange={setSelectedUserId}
            users={users}
            usersLoading={usersLoading}
            isAdmin={isAdmin}
            timeFormat={timeFormat}
            onTimeFormatChange={setTimeFormat}
          />

          <Card sx={{ mb: 4, boxShadow: 4, borderRadius: 5, p: 2, border: '2px solid #6c48e6' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <TrendingUp sx={{ fontSize: 40, color: '#6c48e6' }} />
                <Typography variant="h4" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1, flex: 1 }}>
                  Estatísticas dos Usuários
                </Typography>
              </Box>
              {selectedUserId === 0 ? (
                <UserStatsAccordion users={users} history={history} timeFormat={timeFormat} />
              ) : (
                <Box>
                  {loadingCards ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                      <CircularProgress />
                    </Box>
                  ) : (
                    <CardStats 
                      cards={cards.filter(card => 
                        card.assignedUsers?.some(au => au.user_id === Number(selectedUserId))
                      )} 
                      timeFormat={timeFormat}
                      history={history}
                      startDate={startDate}
                      endDate={endDate}
                    />
                  )}
                </Box>
              )}
            </CardContent>
          </Card>

          <Card sx={{ boxShadow: 4, borderRadius: 5, p: 2, border: '2px solid #6c48e6' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <CalendarToday sx={{ fontSize: 40, color: '#6c48e6' }} />
                <Typography variant="h4" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1, flex: 1 }}>
                  Histórico do Dia
                </Typography>
              </Box>

              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                  <CircularProgress />
                </Box>
              ) : history.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    Nenhum registro encontrado para o período selecionado
                  </Typography>
                </Box>
              ) : (
                renderHistoryByDay()
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <Grid container spacing={4}>
          <Grid item xs={12} md={7}>
            <Card sx={{ height: '100%', boxShadow: 4, borderRadius: 5, p: 2, border: '2px solid #6c48e6' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                  <CalendarToday sx={{ fontSize: 40, color: '#6c48e6' }} />
                  <Typography variant="h4" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1, flex: 1 }}>
                    Meus Registros de Ponto
                  </Typography>
                </Box>

                {renderDateFilters()}
                {renderUserProgress()}

                {loading ? (
                  <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                    <CircularProgress />
                  </Box>
                ) : history.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      Nenhum registro encontrado para o período selecionado
                    </Typography>
                  </Box>
                ) : (
                  renderHistoryByDay()
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={5}>
            <Card sx={{
              height: '100%',
              boxShadow: 8,
              borderRadius: 5,
              background: 'linear-gradient(135deg, #e9e4f0 0%, #d3cce3 100%)',
              p: 2,
              border: '2px solid #6c48e6'
            }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'center' }}>
                  <AccessTime sx={{ fontSize: 56, mr: 2, color: '#6c48e6' }} />
                  <Typography variant="h3" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1 }}>
                    Ponto Diário
                  </Typography>
                </Box>

                {error && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                  </Alert>
                )}

                <Box sx={{ textAlign: 'center', mb: 4 }}>
                  <Typography variant="h6" gutterBottom sx={{ color: '#6c48e6', fontWeight: 700, letterSpacing: 0.5 }}>
                    Status Atual
                  </Typography>
                  <Typography
                    variant="h3"
                    color={isClockedIn ? 'success.main' : 'error.main'}
                    gutterBottom
                    sx={{ fontWeight: 900, letterSpacing: 1 }}
                  >
                    {isClockedIn ? 'Em andamento' : 'Ativo'}
                  </Typography>
                  {lastPoint && (
                    <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
                      Último registro: {formatDateTime(lastPoint.eventTimestamp)}
                    </Typography>
                  )}
                </Box>

                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  color={isClockedIn ? 'error' : 'success'}
                  startIcon={isClockedIn ? <Stop /> : <PlayArrow />}
                  onClick={handlePoint}
                  disabled={loading}
                  sx={{ mb: 2, fontWeight: 900, fontSize: 22, py: 2.5, borderRadius: 4, letterSpacing: 1 }}
                >
                  {isClockedIn ? 'Registrar Saída' : 'Registrar Entrada'}
                </Button>

                {loading && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                    <CircularProgress />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
      {renderAdjustmentModal()}
      {renderEditDayModal()}
    </Box>
  );
};

// Estilo global para animação da barra
const style = document.createElement('style');
style.innerHTML = `
@keyframes progressBarAnim {
  0% { filter: brightness(1); }
  50% { filter: brightness(1.2); }
  100% { filter: brightness(1); }
}`;
document.head.appendChild(style);

export default TimeClockPage; 