import React, { useState, useEffect, useRef } from 'react';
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
  InputAdornment,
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
  Chip
} from '@mui/material';
import {
  AccessTime,
  Login,
  Logout,
  CalendarToday,
  Search,
  Refresh,
  PlayArrow,
  Stop,
  Person,
  DateRange,
  Edit,
  Add,
  Close,
  Save,
  Delete
} from '@mui/icons-material';
import { useAuth } from 'contexts/auth-reducer/auth';
import useTimeClock from 'hooks/useTimeClock';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import UserService from 'services/UserService';
import TrackingService from 'services/TrackingService';
import TimeClockService from 'services/TimeClockService';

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

const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `${hours}h ${mins}m`;
};

const WORK_DAY_MINUTES = 8 * 60;

const useNow = (interval = 1000) => {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
};

const TimeClockPage = () => {
  const navigate = useNavigate();
  const { state } = useAuth();
  const { user } = state;

  // Detectar perfil do usuário
  const isAdmin = user?.roles?.some(r => r.name === 'admin' || r.name === 'super.admin' || r.name === 'super_admin');
  const isUser = user?.roles?.some(r => r.name === 'user');
  const [selectedUserId, setSelectedUserId] = useState(isAdmin ? 0 : user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const now = useNow(1000);

  useEffect(() => {
    if (!user?.id) {
      toast.error('Usuário não encontrado. Redirecionando...');
      navigate('/console');
      return;
    }
  }, [user, navigate]);

  // Buscar usuários para filtro (apenas admin/super admin)
  useEffect(() => {
    if (isAdmin) {
      setUsersLoading(true);
      UserService.getUsers()
        .then(setUsers)
        .catch(() => toast.error('Erro ao carregar usuários'))
        .finally(() => setUsersLoading(false));
    }
  }, [isAdmin]);

  if (!user?.id) {
    return null;
  }

  // Corrigir: não enviar id se for todos (admin)
  const userIdForHook = isAdmin && (selectedUserId === 0 || selectedUserId === '0') ? null : selectedUserId;

  const {
    isClockedIn,
    lastClockIn,
    history,
    error,
    loading,
    clockIn,
    clockOut,
    loadHistory,
    workId,
    userRole
  } = useTimeClock(userIdForHook);

  // Filtrar histórico apenas do dia atual (workId)
  const filteredHistory = history.filter(record => {
    const searchLower = searchTerm.toLowerCase();
    const dateStr = formatDateTime(record.startTime);
    return (
      (!userIdForHook || record.userId === Number(userIdForHook)) &&
      record.entityId === workId &&
      dateStr.toLowerCase().includes(searchLower)
    );
  });

  // Resumo para admin: status e tempo
  const usersOfDay = users.filter(u => filteredHistory.some(r => r.userId === u.id));
  const working = usersOfDay.filter(u => filteredHistory.some(r => r.userId === u.id && r.status === 'active'));
  const finished = usersOfDay.filter(u => filteredHistory.some(r => r.userId === u.id && r.status === 'completed'));
  const totalMinutes = usersOfDay.reduce((acc, u) => {
    const userRecords = filteredHistory.filter(r => r.userId === u.id);
    return acc + userRecords.reduce((sum, r) => sum + (r.totalTimeMinutes || 0), 0);
  }, 0);
  const avgMinutes = usersOfDay.length ? Math.round(totalMinutes / usersOfDay.length) : 0;

  // Verificar se existe registro ativo para o dia (apenas para o usuário selecionado ou logado)
  const activeRecord = filteredHistory.find(r => r.status === 'active' && (userIdForHook ? r.userId === Number(userIdForHook) : r.userId === user.id));

  const handleClockInOut = async () => {
    try {
      if (activeRecord) {
        await clockOut();
        toast.success('Ponto de saída registrado com sucesso!');
      } else {
        await clockIn();
        toast.success('Ponto de entrada registrado com sucesso!');
      }
    } catch (error) {
      toast.error(error.message || 'Erro ao registrar ponto');
    }
  };

  // Estado para relatório de cards
  const [cardsTracking, setCardsTracking] = useState([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [errorCards, setErrorCards] = useState(null);

  // Buscar dados de cards (apenas admin/super admin)
  useEffect(() => {
    if (!isAdmin) return;
    const fetchCardsTracking = async () => {
      setLoadingCards(true);
      setErrorCards(null);
      try {
        const today = new Date();
        const startDate = today.toISOString().slice(0, 10);
        // Corrigir: garantir que endDate seja o dia seguinte em UTC
        const endDateObj = new Date(startDate + 'T00:00:00Z');
        endDateObj.setUTCDate(endDateObj.getUTCDate() + 1);
        const endDate = endDateObj.toISOString().slice(0, 10);
        const params = { startDate, endDate };
        if (userIdForHook) params.userId = userIdForHook;
        const data = await TrackingService.getCardUsersTracking(params);
        console.log('data', data.user);
        setCardsTracking(data.user);
      } catch (err) {
        setErrorCards('Erro ao carregar dados de cards');
      } finally {
        setLoadingCards(false);
      }
    };
    fetchCardsTracking();
  }, [isAdmin, userIdForHook]);

  // Relatório visual de horas em cards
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

  // Relatório por usuário para admin
  const renderUserReport = () => (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 900, color: '#6c48e6', mb: 2 }}>
        Relatório dos Usuários
      </Typography>
      <Grid container spacing={2}>
        {users.map(u => {
          const userRecords = filteredHistory.filter(r => r.userId === u.id);
          const pontuouHoje = userRecords.length > 0;
          let total = userRecords.reduce((sum, r) => sum + (r.totalTimeMinutes || 0), 0);
          const activeRecord = userRecords.find(r => r.status === 'active');
          if (activeRecord) {
            const start = new Date(activeRecord.startTime).getTime();
            total += (now - start) / 60000; // minutos em andamento
          }
          const percent = Math.min(100, Math.round((total / WORK_DAY_MINUTES) * 100));
          const isActive = !!activeRecord;
          return (
            <Grid item xs={12} md={6} lg={4} key={u.id}>
              <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2, border: isActive ? '2px solid #43a047' : '2px solid #6c48e6', background: '#fff' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar src={u.profile?.image_profile} sx={{ width: 48, height: 48, mr: 2 }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>{u.username || u.profile?.full_name}</Typography>
                    <Typography variant="body2" color={pontuouHoje ? (isActive ? 'success.main' : 'primary.main') : 'error.main'} sx={{ fontWeight: 700 }}>
                      {pontuouHoje ? (isActive ? 'Trabalhando' : 'Finalizado') : 'Não pontuou hoje'}
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Horas trabalhadas: {formatDuration(total)} / 8h
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={percent}
                  sx={{
                    height: 16,
                    borderRadius: 8,
                    background: '#e9e4f0',
                    transition: 'all 0.7s cubic-bezier(.4,0,.2,1)',
                    '& .MuiLinearProgress-bar': {
                      background: percent >= 100 ? '#43a047' : '#6c48e6',
                      transition: 'width 1s cubic-bezier(.4,0,.2,1)',
                      animation: isActive ? 'progressBarAnim 2s linear infinite' : 'none'
                    }
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="caption" color={percent >= 100 ? 'success.main' : 'text.secondary'}>
                    {percent}%
                  </Typography>
                  <Typography variant="caption" color={percent < 100 ? 'warning.main' : 'success.main'}>
                    {percent < 100 ? `${formatDuration(WORK_DAY_MINUTES - total)} restantes` : 'Meta atingida'}
                  </Typography>
                </Box>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );

  // Barra de progresso para usuário comum
  const renderUserProgress = () => {
    const userRecords = filteredHistory.filter(r => r.userId === user.id);
    let total = userRecords.reduce((sum, r) => sum + (r.totalTimeMinutes || 0), 0);
    const activeRecord = userRecords.find(r => r.status === 'active');
    if (activeRecord) {
      const start = new Date(activeRecord.startTime).getTime();
      total += (now - start) / 60000;
    }
    const percent = Math.min(100, Math.round((total / WORK_DAY_MINUTES) * 100));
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
              <Typography variant="body2" color="text.secondary">{percent < 100 ? 'Em andamento' : 'Meta atingida'}</Typography>
            </Box>
          </Box>
          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              Tempo total: {formatDuration(total)} / 8h
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={percent}
            sx={{
              height: 18,
              borderRadius: 9,
              background: '#e9e4f0',
              transition: 'all 0.7s cubic-bezier(.4,0,.2,1)',
              '& .MuiLinearProgress-bar': {
                background: percent >= 100 ? '#43a047' : '#6c48e6',
                transition: 'width 1s cubic-bezier(.4,0,.2,1)',
                animation: activeRecord ? 'progressBarAnim 2s linear infinite' : 'none'
              }
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Typography variant="caption" color={percent >= 100 ? 'success.main' : 'text.secondary'}>
              {percent}%
            </Typography>
            <Typography variant="caption" color={percent < 100 ? 'warning.main' : 'success.main'}>
              {percent < 100 ? `${formatDuration(WORK_DAY_MINUTES - total)} restantes` : 'Meta atingida'}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  };

  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    return firstDayOfWeek.toISOString().split('T')[0];
  });
  
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    const lastDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + 6));
    return lastDayOfWeek.toISOString().split('T')[0];
  });
  
  const [periodHistory, setPeriodHistory] = useState([]);
  const [loadingPeriod, setLoadingPeriod] = useState(false);

  const loadPeriodHistory = async () => {
    setLoadingPeriod(true);
    try {
      const userId = isAdmin ? (selectedUserId || null) : user.id;
      const response = await TimeClockService.getWorkHistoryByPeriod(
        startDate,
        endDate,
        userId
      );
      setPeriodHistory(response.user || []);
    } catch (error) {
      toast.error('Erro ao carregar histórico por período');
    } finally {
      setLoadingPeriod(false);
    }
  };

  useEffect(() => {
    loadPeriodHistory();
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
      <TextField
        label="Data Final"
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        InputLabelProps={{ shrink: true }}
        inputProps={{ min: startDate }}
        sx={{ width: 200 }}
      />
      <Button
        variant="outlined"
        startIcon={<Refresh />}
        onClick={loadPeriodHistory}
        disabled={loadingPeriod}
      >
        Atualizar
      </Button>
    </Box>
  );

  const [adjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [newTimeRecord, setNewTimeRecord] = useState({
    startTime: '',
    endTime: '',
    notes: ''
  });
  const [loadingAdjustment, setLoadingAdjustment] = useState(false);

  const handleOpenAdjustmentModal = (record) => {
    setSelectedRecord(record);
    setNewTimeRecord({
      startTime: record.startTime ? new Date(record.startTime).toISOString().slice(0, 16) : '',
      endTime: record.endTime ? new Date(record.endTime).toISOString().slice(0, 16) : '',
      notes: ''
    });
    setAdjustmentModalOpen(true);
  };

  const handleCloseAdjustmentModal = () => {
    setAdjustmentModalOpen(false);
    setSelectedRecord(null);
    setNewTimeRecord({
      startTime: '',
      endTime: '',
      notes: ''
    });
  };

  const handleSaveAdjustment = async () => {
    if (!selectedRecord) return;

    setLoadingAdjustment(true);
    try {
      if (isAdmin) {
        await TimeClockService.adjustTimeRecord(selectedRecord.id, {
          startTime: newTimeRecord.startTime,
          endTime: newTimeRecord.endTime,
          notes: newTimeRecord.notes
        });
        toast.success('Ponto ajustado com sucesso!');
      } else {
        await TimeClockService.requestTimeAdjustment(selectedRecord.id, {
          startTime: newTimeRecord.startTime,
          endTime: newTimeRecord.endTime,
          notes: newTimeRecord.notes
        });
        toast.success('Solicitação de ajuste enviada com sucesso!');
      }
      handleCloseAdjustmentModal();
      loadPeriodHistory();
    } catch (error) {
      toast.error(error.message || 'Erro ao ajustar ponto');
    } finally {
      setLoadingAdjustment(false);
    }
  };

  const handleAddNewRecord = async () => {
    if (!isAdmin) return;

    setLoadingAdjustment(true);
    try {
      await TimeClockService.addTimeRecord({
        userId: selectedUserId,
        startTime: newTimeRecord.startTime,
        endTime: newTimeRecord.endTime,
        notes: newTimeRecord.notes
      });
      toast.success('Novo registro adicionado com sucesso!');
      handleCloseAdjustmentModal();
      loadPeriodHistory();
    } catch (error) {
      toast.error(error.message || 'Erro ao adicionar registro');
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
        {isAdmin ? 'Ajustar Registro de Ponto' : 'Solicitar Ajuste de Ponto'}
        <IconButton onClick={handleCloseAdjustmentModal} sx={{ color: 'white' }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <Stack spacing={3}>
          <TextField
            label="Horário de Entrada"
            type="datetime-local"
            value={newTimeRecord.startTime}
            onChange={(e) => setNewTimeRecord(prev => ({ ...prev, startTime: e.target.value }))}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Horário de Saída"
            type="datetime-local"
            value={newTimeRecord.endTime}
            onChange={(e) => setNewTimeRecord(prev => ({ ...prev, endTime: e.target.value }))}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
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
                  label={`Entrada: ${formatDateTime(selectedRecord.startTime)}`}
                  color="primary"
                  variant="outlined"
                />
                {selectedRecord.endTime && (
                  <Chip 
                    label={`Saída: ${formatDateTime(selectedRecord.endTime)}`}
                    color="primary"
                    variant="outlined"
                  />
                )}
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
          onClick={selectedRecord ? handleSaveAdjustment : handleAddNewRecord}
          variant="contained"
          color="primary"
          disabled={loadingAdjustment}
          startIcon={loadingAdjustment ? <CircularProgress size={20} /> : <Save />}
        >
          {loadingAdjustment ? 'Salvando...' : 'Salvar'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderPeriodHistory = () => (
    <Box sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 900, color: '#6c48e6' }}>
          {isAdmin ? 'Histórico por Período' : 'Meu Histórico de Pontos'}
        </Typography>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              setSelectedRecord(null);
              setNewTimeRecord({
                startTime: '',
                endTime: '',
                notes: ''
              });
              setAdjustmentModalOpen(true);
            }}
          >
            Adicionar Registro
          </Button>
        )}
      </Box>
      {loadingPeriod ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80px">
          <CircularProgress />
        </Box>
      ) : (
        <Paper sx={{ maxHeight: 420, overflow: 'auto', borderRadius: 4, background: '#f7f8fa' }}>
          <List>
            {periodHistory.length === 0 ? (
              <ListItem>
                <ListItemText 
                  primary={
                    <Typography variant="body1" color="text.secondary" align="center">
                      Nenhum registro encontrado para o período selecionado
                    </Typography>
                  }
                />
              </ListItem>
            ) : (
              periodHistory.map((record, index) => (
                <React.Fragment key={record.id}>
                  <ListItem 
                    alignItems="flex-start"
                    secondaryAction={
                      <IconButton 
                        edge="end" 
                        onClick={() => handleOpenAdjustmentModal(record)}
                        color="primary"
                        title={isAdmin ? "Ajustar registro" : "Solicitar ajuste"}
                      >
                        <Edit />
                      </IconButton>
                    }
                  >
                    <ListItemAvatar>
                      <Tooltip
                        title={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Avatar src={record.user?.profile?.image_profile} sx={{ width: 32, height: 32, mr: 1 }} />{record.user?.profile?.full_name || record.user?.username}</Box>}
                        arrow
                        placement="right"
                        componentsProps={{ tooltip: { sx: { bgcolor: '#fff', color: '#6c48e6', fontWeight: 700, boxShadow: 3, p: 1.5, borderRadius: 2, fontSize: 16 } } }}
                      >
                        <Avatar sx={{ bgcolor: record.status === 'completed' ? 'success.main' : 'error.main', width: 40, height: 40 }} src={record.user?.profile?.image_profile}>
                          {record.status === 'completed' ? <Login /> : <Logout />}
                        </Avatar>
                      </Tooltip>
                    </ListItemAvatar>
                    <ListItemText
                      primary={<>
                        <Typography variant="h6" sx={{ fontWeight: 700, color: '#6c48e6' }}>
                          {formatDateTime(record.startTime)}{record.endTime ? ' - ' + formatDateTime(record.endTime) : ' - Em andamento'}
                        </Typography>
                      </>}
                      secondary={
                        <>
                          <Typography component="span" variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
                            Duração: {formatDuration(record.totalTimeMinutes)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                            Status: {record.status === 'completed' ? 'Concluído' : 'Em andamento'}
                          </Typography>
                          {isAdmin && record.user && (
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                              Usuário: {record.user.profile?.full_name || record.user.username}
                            </Typography>
                          )}
                        </>
                      }
                    />
                  </ListItem>
                  {index < periodHistory.length - 1 && <Divider />}
                </React.Fragment>
              ))
            )}
          </List>
        </Paper>
      )}
    </Box>
  );

  return (
    <Box sx={{ p: 3, background: 'linear-gradient(120deg, #f7f8fa 60%, #e9e4f0 100%)', minHeight: '100vh' }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%', boxShadow: 4, borderRadius: 5, p: 2, border: '2px solid #6c48e6' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <CalendarToday sx={{ fontSize: 40, color: '#6c48e6' }} />
                <Typography variant="h4" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1, flex: 1 }}>
                  {isAdmin ? 'Histórico do Dia' : 'Meus Registros de Ponto'}
                </Typography>
                {isAdmin && (
                  <FormControl sx={{ minWidth: 220 }} size="small" disabled={usersLoading}>
                    <InputLabel id="user-select-label">Filtrar usuário</InputLabel>
                    <Select
                      labelId="user-select-label"
                      value={selectedUserId}
                      label="Filtrar usuário"
                      onChange={e => setSelectedUserId(e.target.value)}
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
              </Box>

              {renderDateFilters()}

              {/* Relatório por usuário para admin */}
              {isAdmin ? renderUserReport() : renderUserProgress()}

              {isAdmin && renderCardsReport()}

              <Box sx={{ mb: 3 }}>
                <TextField
                  fullWidth
                  label="Buscar"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={loadHistory}
                  disabled={loading}
                  sx={{ fontWeight: 700 }}
                >
                  Atualizar
                </Button>
              </Box>

              {renderPeriodHistory()}
            </CardContent>
          </Card>
        </Grid>

        {/* Card de Ponto em destaque */}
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
                  color={activeRecord ? 'success.main' : 'error.main'}
                  gutterBottom
                  sx={{ fontWeight: 900, letterSpacing: 1 }}
                >
                  {activeRecord ? 'Em andamento' : 'Ativo'}
                </Typography>
                {lastClockIn && (
                  <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Último registro: {formatDateTime(lastClockIn)}
                  </Typography>
                )}
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                color={activeRecord ? 'error' : 'success'}
                startIcon={activeRecord ? <Stop /> : <PlayArrow />}
                onClick={handleClockInOut}
                disabled={loading}
                sx={{ mb: 2, fontWeight: 900, fontSize: 22, py: 2.5, borderRadius: 4, letterSpacing: 1 }}
              >
                {activeRecord ? 'Registrar Saída' : 'Registrar Entrada'}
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
      {renderAdjustmentModal()}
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