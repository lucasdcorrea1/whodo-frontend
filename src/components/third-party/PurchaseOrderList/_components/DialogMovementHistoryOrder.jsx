import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Box,
  Typography,
  Paper,
  TableContainer,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import { CloseCircleFilled } from '@ant-design/icons';
import PurchaseOrderService from 'services/PurchaseOrderService';

const DialogMovementHistoryOrder = ({ open, onClose, purchaseOrderId }) => {
  const [statusHistory, setStatusHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStatusHistory = async () => {
    if (!purchaseOrderId) {
      setError('ID do pedido não informado');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const history = await PurchaseOrderService.getStatusHistory(purchaseOrderId);
      setStatusHistory(Array.isArray(history) ? history : []);
    } catch (err) {
      console.error('Detalhes do erro ao carregar histórico:', err);
      setError(`Erro ao carregar histórico: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchStatusHistory();
    } else {
      setStatusHistory([]);
      setError(null);
    }
  }, [open, purchaseOrderId]);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      const options = {
        timeZone: 'America/Sao_Paulo',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      };
      return new Intl.DateTimeFormat('pt-BR', options).format(date);
    } catch {
      return '-';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pendente': return 'warning';
      case 'aprovado': return 'info';
      case 'cancelado': return 'error';
      case 'entregue': return 'success';
      case 'em_transito': return 'default';
      default: return 'default';
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
        Histórico de Status - Ordem #{purchaseOrderId}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8, color: '#000' }}
        >
          <CloseCircleFilled />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box display="flex" justifyContent="center" p={3}>
            <CircularProgress />
          </Box>
        ) : statusHistory.length > 0 ? (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Status</TableCell>
                  <TableCell>Data da Alteração</TableCell>
                  <TableCell>Responsável</TableCell>
                  <TableCell>Observações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {statusHistory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Chip 
                        label={item.status || 'N/A'} 
                        color={getStatusColor(item.status)}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{formatDate(item.created_at)}</TableCell>
                    <TableCell>{item.created_by || 'Sistema'}</TableCell>
                    <TableCell>{item.notes || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Typography align="center" sx={{ p: 2 }}>
            {loading ? 'Carregando...' : 'Nenhum histórico de status encontrado'}
          </Typography>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained">
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

DialogMovementHistoryOrder.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  purchaseOrderId: PropTypes.number,
};

export default DialogMovementHistoryOrder;
