import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Alert,
  Button,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  PlayArrow,
  Stop,
  Pause,
  Download,
  AccessTime,
  Timer,
  CalendarToday,
  TrendingUp,
  People,
  Work,
  Person,
} from '@mui/icons-material';
import TrackingService from 'services/TrackingService';
import UserService from 'services/UserService';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import TimeClockService from 'services/TimeClockService';
import { useAuth } from 'contexts/auth-reducer/auth';

const formatTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const TrackingDashboard = () => {
  const { state } = useAuth();
  const user = state.user;
  const isAdmin = state.isAdmin || state.isSuperAdmin;
  const isUser = state.isUser;

  const [timeSummary, setTimeSummary] = useState(null);
  const [userHistory, setUserHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState('day');
  const [stats, setStats] = useState({
    daily: null,
    weekly: null,
    monthly: null,
    productivity: null,
    breaks: null,
    overtime: null,
  });
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(isAdmin ? 0 : user?.id);
  const [users, setUsers] = useState([]);
  const [cardsTracking, setCardsTracking] = useState([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [errorCards, setErrorCards] = useState(null);
  const [pointVsCard, setPointVsCard] = useState([]);
  const [loadingPointVsCard, setLoadingPointVsCard] = useState(false);
  const [errorPointVsCard, setErrorPointVsCard] = useState(null);

  const userId = isAdmin
    ? (selectedUserId && selectedUserId !== 0 ? selectedUserId : null)
    : user?.id;

  useEffect(() => {
    loadData();
  }, [userId, period]);

  // Buscar usuários para filtro (apenas admin/super admin)
  useEffect(() => {
    if (isAdmin) {
      const fetchUsers = async () => {
        try {
          const data = await UserService.getUsers();
          setUsers(data);
        } catch (err) {
          // ignora erro
        }
      };
      fetchUsers();
    }
  }, [isAdmin]);

  // Buscar tracking por card e usuário
  const loadCardsTracking = async () => {
    setLoadingCards(true);
    setErrorCards(null);
    try {
      const params = {
        startDate,
        endDate,
      };
      if (isAdmin && userId) params.userId = userId;
      if (isUser) params.userId = user?.id;
      const data = await TrackingService.getCardUsersTracking(params);
      setCardsTracking(data);
    } catch (err) {
      setErrorCards(err.message);
    } finally {
      setLoadingCards(false);
    }
  };

  useEffect(() => {
    if (startDate && endDate) {
      loadCardsTracking();
    }
  }, [startDate, endDate, selectedUserId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summary, history, dailyStats, weeklyStats, monthlyStats, productivity, breaks, overtime] = await Promise.all([
        TrackingService.getTimeSummary(userId, period),
        TrackingService.getUserHistory(userId),
        TrackingService.getDailyStats(userId, new Date()),
        TrackingService.getWeeklyStats(userId, new Date()),
        TrackingService.getMonthlyStats(userId, new Date()),
        TrackingService.getProductivityMetrics(userId, period),
        TrackingService.getBreaks(userId, period),
        TrackingService.getOvertime(userId, period),
      ]);

      setTimeSummary(summary);
      setUserHistory(history);
      setStats({
        daily: dailyStats,
        weekly: weeklyStats,
        monthly: monthlyStats,
        productivity,
        breaks,
        overtime,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = async () => {
    try {
      await TrackingService.exportReport(userId, new Date(), new Date(), 'pdf');
    } catch (err) {
      setError(err.message);
    }
  };

  // Função para buscar e processar o comparativo ponto x cards
  const loadPointVsCard = async () => {
    if (!startDate || !endDate) return;
    setLoadingPointVsCard(true);
    setErrorPointVsCard(null);
    try {
      const params = { startDate, endDate };
      if (isAdmin && userId) params.userId = userId;
      if (isUser) params.userId = user?.id;
      const cardsData = await TrackingService.getCardUsersTracking(params);
      const cardMinutesByUser = {};
      (cardsData.user || []).forEach(item => {
        const uid = item.userId;
        if (!cardMinutesByUser[uid]) cardMinutesByUser[uid] = 0;
        cardMinutesByUser[uid] += item.totalTimeMinutes || 0;
      });
      const usersToCheck = isAdmin
        ? (userId ? users.filter(u => u.id === userId) : users)
        : [user];
      const pointResults = await Promise.all(usersToCheck.map(async u => {
        const history = await TrackingService.getUserHistory(u.id, startDate, endDate);
        let totalPoint = 0;
        (history || []).forEach(r => {
          if (r.entityType === 'work') {
            totalPoint += r.totalTimeMinutes || 0;
          }
        });
        return { user: u, totalPoint };
      }));
      const comparativo = pointResults.map(({ user, totalPoint }) => {
        const totalCards = cardMinutesByUser[user.id] || 0;
        const percent = totalPoint > 0 ? Math.round((totalCards / totalPoint) * 100) : 0;
        const diff = totalPoint - totalCards;
        return {
          user,
          totalPoint,
          totalCards,
          percent,
          diff
        };
      });
      setPointVsCard(comparativo);
    } catch (err) {
      setErrorPointVsCard(err.message);
    } finally {
      setLoadingPointVsCard(false);
    }
  };

  // Buscar comparativo sempre que datas ou usuário mudarem
  useEffect(() => {
    if (startDate && endDate && (users.length > 0)) {
      loadPointVsCard();
    }
    // eslint-disable-next-line
  }, [startDate, endDate, selectedUserId, users]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      {/* Filtro de período e usuário */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          type="date"
          label="Data Inicial"
          value={startDate}
          onChange={e => setStartDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          type="date"
          label="Data Final"
          value={endDate}
          onChange={e => setEndDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        {isAdmin && (
          <FormControl sx={{ minWidth: 220 }} size="small">
            <InputLabel id="user-select-label">Usuário</InputLabel>
            <Select
              labelId="user-select-label"
              value={selectedUserId}
              label="Usuário"
              onChange={e => setSelectedUserId(Number(e.target.value))}
              displayEmpty
              renderValue={selected => {
                if (!selected || selected === 0) return <span style={{ color: '#aaa' }}>Todos os usuários</span>;
                const u = users.find(u => u.id === selected);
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
        <Button variant="contained" onClick={loadCardsTracking} disabled={loadingCards || !startDate || !endDate}>
          Buscar
        </Button>
      </Box>

      {/* Relatório de consumo de horas por card e usuário */}
      {loadingCards ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      ) : errorCards ? (
        <Alert severity="error">{errorCards}</Alert>
      ) : (
        <Box>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Consumo de Horas por Card</Typography>
          {cardsTracking.length === 0 ? (
            <Typography color="text.secondary">Nenhum dado encontrado para o período.</Typography>
          ) : (
            <Grid container spacing={2}>
              {cardsTracking.map(card => (
                <Grid item xs={12} md={6} lg={4} key={card.cardId}>
                  <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                      {card.cardTitle || `Card #${card.cardId}`}
                    </Typography>
                    <List>
                      {card.users && card.users.length > 0 ? card.users.map(u => (
                        <ListItem key={u.userId}>
                          <ListItemAvatar>
                            <Avatar src={u.profile?.image_profile} />
                          </ListItemAvatar>
                          <ListItemText
                            primary={<>
                              <span style={{ fontWeight: 700 }}>{u.username || u.profile?.full_name}</span>
                              {u.trackedMinutes > 0 ? (
                                <span style={{ color: '#43a047', marginLeft: 8 }}>
                                  {Math.floor(u.trackedMinutes / 60)}h {u.trackedMinutes % 60}m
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
      )}

      {/* Novo comparativo ponto x cards para admin/super admin */}
      {(users.length > 0 && (pointVsCard.length > 0 || loadingPointVsCard || errorPointVsCard) && (selectedUserId === 0)) && (
        <Box sx={{ mt: 4, mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
            Comparativo: Horas de Ponto vs. Horas em Cards (Todos os Usuários)
          </Typography>
          {loadingPointVsCard ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="120px">
              <CircularProgress />
            </Box>
          ) : errorPointVsCard ? (
            <Alert severity="error">{errorPointVsCard}</Alert>
          ) : (
            <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2 }}>
              <List>
                {pointVsCard.map(({ user, totalPoint, totalCards, percent, diff }) => (
                  <ListItem key={user.id} alignItems="flex-start" sx={{ mb: 2 }}>
                    <ListItemAvatar>
                      <Tooltip title={user.username || user.profile?.full_name || ''}>
                        <Avatar src={user.profile?.image_profile} />
                      </Tooltip>
                    </ListItemAvatar>
                    <ListItemText
                      primary={<>
                        <span style={{ fontWeight: 700 }}>{user.username || user.profile?.full_name}</span>
                        <span style={{ color: '#6c48e6', marginLeft: 12 }}>
                          Ponto: <b>{Math.floor(totalPoint / 60)}h {Math.round(totalPoint % 60)}m</b>
                        </span>
                        <span style={{ color: '#43a047', marginLeft: 12 }}>
                          Cards: <b>{Math.floor(totalCards / 60)}h {Math.round(totalCards % 60)}m</b>
                        </span>
                        <span style={{ color: diff > 0 ? '#e65100' : '#43a047', marginLeft: 12 }}>
                          Diferença: <b>{Math.floor(diff / 60)}h {Math.round(diff % 60)}m</b>
                        </span>
                        <span style={{ color: percent < 80 ? '#e65100' : '#43a047', marginLeft: 12, fontWeight: 700 }}>
                          {percent}%
                        </span>
                      </>}
                      secondary={<Box sx={{ mt: 1, width: 220 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ flex: 1 }}>
                            <Box sx={{ height: 10, borderRadius: 5, background: '#e0e0e0', overflow: 'hidden' }}>
                              <Box sx={{
                                width: `${percent}%`,
                                height: '100%',
                                background: percent < 80 ? '#e65100' : '#43a047',
                                transition: 'width 0.7s cubic-bezier(.4,0,.2,1)'
                              }} />
                            </Box>
                          </Box>
                          {percent < 80 && (
                            <Chip label="Abaixo do esperado" color="warning" size="small" sx={{ ml: 1 }} />
                          )}
                        </Box>
                      </Box>}
                    />
                  </ListItem>
                ))}
              </List>
            </Card>
          )}
        </Box>
      )}

      <Grid container spacing={3}>
        {/* Resumo do Dia */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Resumo do Dia
              </Typography>
              <Box display="flex" alignItems="center" mb={2}>
                <AccessTime sx={{ mr: 1 }} />
                <Typography variant="h4">
                  {formatTime(timeSummary?.totalTime || 0)}
                </Typography>
              </Box>
              <Typography color="textSecondary">
                {timeSummary?.sessions || 0} sessões hoje
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Métricas de Produtividade */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Produtividade
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" alignItems="center">
                  <TrendingUp sx={{ mr: 1 }} />
                  <Typography>
                    Eficiência: {stats.productivity?.efficiency || 0}%
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <Work sx={{ mr: 1 }} />
                  <Typography>
                    Tarefas Concluídas: {stats.productivity?.completedTasks || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Pausas e Horas Extras */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Pausas e Horas Extras
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" alignItems="center">
                  <Timer sx={{ mr: 1 }} />
                  <Typography>
                    Pausas: {formatTime(stats.breaks?.totalTime || 0)}
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center">
                  <AccessTime sx={{ mr: 1 }} />
                  <Typography>
                    Horas Extras: {formatTime(stats.overtime?.totalTime || 0)}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Histórico Recente */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Histórico Recente</Typography>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  onClick={handleExportReport}
                >
                  Exportar Relatório
                </Button>
              </Box>
              <List>
                {userHistory.slice(0, 5).map((session) => (
                  <ListItem key={session.id}>
                    <ListItemAvatar>
                      <Avatar>
                        <CalendarToday />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={session.cardTitle}
                      secondary={`${formatTime(session.duration)} - ${formatDistanceToNow(new Date(session.startTime), { locale: ptBR, addSuffix: true })}`}
                    />
                    <Chip
                      label={session.status}
                      color={session.status === 'completed' ? 'success' : 'warning'}
                      size="small"
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TrackingDashboard; 