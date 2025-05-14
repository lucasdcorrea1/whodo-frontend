import React, { useState, useEffect } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  TextField,
  Grid,
  Typography,
  InputLabel,
  MenuItem,
  Select,
  IconButton,
  Box,
  CircularProgress,
  Alert,
  Paper,
  Chip
} from '@mui/material';
import { RemoveCircleOutline, CheckCircle, Cancel, LocalShipping, HourglassEmpty } from '@mui/icons-material';
import PurchaseOrderService from 'services/PurchaseOrderService';
import StockService from 'services/StockService';

const STATUS_OPTIONS = [
  { value: 'pendente', label: 'Pendente', color: 'warning' },
  { value: 'aprovado', label: 'Aprovado', color: 'success' },
  { value: 'cancelado', label: 'Cancelado', color: 'error' },
  { value: 'entregue', label: 'Entregue', color: 'info' }
];

const statusIcons = {
  pendente: <HourglassEmpty color="warning" />,
  aprovado: <CheckCircle color="success" />,
  cancelado: <Cancel color="error" />,
  entregue: <LocalShipping color="info" />
};

const INITIAL_ITEM = { stock_group_id: '', quantity_ordered: 1, product_name: '' };
const INITIAL_FORM_STATE = {
  supplier_id: '',
  estimated_delivery: '',
  status: 'pendente',
  items: [{ ...INITIAL_ITEM }],
  notes: ''
};

const DialogOrderEdit = ({ 
  open, 
  currentOrder, 
  onClose, 
  suppliers = [], 
  refreshData,
  currentUser
}) => {
  const [stockGroups, setStockGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [originalStatus, setOriginalStatus] = useState('pendente');
  const [apiError, setApiError] = useState(null);

  // Carrega grupos de estoque quando o dialog abre
  useEffect(() => {
    if (!open) return;
    
    const loadStockGroups = async () => {
      try {
        const data = await StockService.getStockGroup();
        setStockGroups(data);
      } catch (err) {
        console.error('Erro ao carregar grupos:', err);
        setApiError('Falha ao carregar produtos');
      }
    };
    
    loadStockGroups();
  }, [open]);

  // Inicializa formulário corrigido
  useEffect(() => {
    if (!open) {
      setFormState(INITIAL_FORM_STATE);
      setErrors({});
      setApiError(null);
      return;
    }

    if (currentOrder) {
      const items = currentOrder.stock_groups.map(entry => ({
        stock_group_id: entry.id, // Alterado para entry.id
        quantity_ordered: entry.quantity_ordered,
        product_name: entry.stock_group?.name || ''
      }));
      
      setFormState({
        supplier_id: currentOrder.supplier.id,
        estimated_delivery: new Date(currentOrder.estimated_delivery)
          .toISOString()
          .slice(0, 16),
        status: currentOrder.status.toLowerCase(),
        items: items.length ? items : [{ ...INITIAL_ITEM }],
        notes: currentOrder.notes || ''
      });
      
      setOriginalStatus(currentOrder.status);
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setFormState({
        ...INITIAL_FORM_STATE,
        estimated_delivery: tomorrow.toISOString().slice(0, 16)
      });
      setOriginalStatus('pendente');
    }
  }, [open, currentOrder]);

  // Manipuladores de estado
  const handleChange = (field, value) => {
    setFormState(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const handleItemChange = (idx, field, value) => {
    const newItems = [...formState.items];
    newItems[idx] = { ...newItems[idx], [field]: value };

    if (field === 'stock_group_id' && value) {
      const selectedGroup = stockGroups.find(g => g.id === value);
      if (selectedGroup) newItems[idx].product_name = selectedGroup.name;
    }

    setFormState(prev => ({ ...prev, items: newItems }));
    if (errors[`item_${idx}_${field}`]) {
      setErrors(prev => ({ ...prev, [`item_${idx}_${field}`]: undefined }));
    }
  };

  // Ações de itens com verificação de duplicatas
  const addItem = () => {
    const availableGroups = stockGroups.filter(g => 
      !formState.items.some(item => item.stock_group_id === g.id)
    );

    if (availableGroups.length === 0) {
      setErrors(prev => ({ ...prev, items: 'Todos os produtos já foram adicionados' }));
      return;
    }

    setFormState(prev => ({ 
      ...prev, 
      items: [...prev.items, { ...INITIAL_ITEM }] 
    }));
  };

  const removeItem = idx => {
    if (formState.items.length <= 1) {
      setErrors(prev => ({ ...prev, items: 'Mínimo um item requerido' }));
      return;
    }
    setFormState(prev => ({ 
      ...prev, 
      items: prev.items.filter((_, i) => i !== idx) 
    }));
    setErrors(prev => ({ ...prev, items: undefined }));
  };

  // Validação com verificação de duplicatas
  const validate = () => {
    const newErrors = {};
    const uniqueIds = new Set();

    // Verificação de campos obrigatórios
    if (!formState.supplier_id) newErrors.supplier_id = 'Selecione fornecedor';
    if (!formState.estimated_delivery) newErrors.estimated_delivery = 'Informe data estimada';

    // Verificação de itens
    formState.items.forEach((item, idx) => {
      // Verifica seleção do produto
      if (!item.stock_group_id) {
        newErrors[`item_${idx}_group`] = 'Selecione produto';
      }
      // Verifica quantidade
      if (!item.quantity_ordered || item.quantity_ordered < 1) {
        newErrors[`item_${idx}_quantity`] = 'Quantidade inválida';
      }
      // Verifica duplicatas
      if (item.stock_group_id) {
        if (uniqueIds.has(item.stock_group_id)) {
          newErrors[`item_${idx}_group`] = 'Produto já adicionado';
          newErrors.items = 'Não é permitido adicionar produtos duplicados';
        } else {
          uniqueIds.add(item.stock_group_id);
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Envio do formulário
  const handleSubmit = async () => {
    if (!validate()) return;
    
    setLoading(true);
    setApiError(null);
  
    try {
      // Formatação da data com offset
      const localDate = new Date(formState.estimated_delivery);
      const timezoneOffset = localDate.getTimezoneOffset();
      const offsetHours = Math.abs(Math.floor(timezoneOffset / 60)).toString().padStart(2, '0');
      const offsetMinutes = (Math.abs(timezoneOffset) % 60).toString().padStart(2, '0');
      const offsetSign = timezoneOffset > 0 ? '-' : '+';
  
      const formattedDate = 
        `${localDate.getFullYear()}-${(localDate.getMonth()+1).toString().padStart(2,'0')}-` +
        `${localDate.getDate().toString().padStart(2,'0')}T` +
        `${localDate.getHours().toString().padStart(2,'0')}:` +
        `${localDate.getMinutes().toString().padStart(2,'0')}:00` +
        `${offsetSign}${offsetHours}:${offsetMinutes}`;
  
      // Payload principal
      const payload = {
        supplier_id: Number(formState.supplier_id),
        estimated_delivery: formattedDate,
        status: formState.status,
        notes: formState.notes,
        stock_groups: formState.items.map(item => ({
          id: Number(item.stock_group_id),
          quantity_ordered: Number(item.quantity_ordered)
        }))
      };
  
      let response;
      if (currentOrder?.id) {
        // Atualização do pedido principal
        response = await PurchaseOrderService.updatePurchaseOrder(currentOrder.id, payload);
        
        // Atualização do status se necessário
        if (originalStatus !== formState.status) {
          // Payload específico para atualização de status
          const statusPayload = {
            status: formState.status,
                deliveryDate: formattedDate,
                notes: formState.notes || `Status alterado de ${originalStatus} para ${formState.status}`,
             };
  
          console.log('Enviando atualização de status:', statusPayload);
          
          // Chamada específica para atualização de status
          await PurchaseOrderService.updateOrderStatus(
            currentOrder.id, // Usamos o ID existente do pedido
            statusPayload
          );
        }
      } else {
        // Criação de novo pedido
        response = await PurchaseOrderService.createPurchaseOrder(payload);
      }
  
      // Atualização da lista e fechamento
      refreshData(prev => 
        currentOrder?.id 
          ? prev.map(order => order.id === currentOrder.id ? response : order)
          : [response, ...prev]
      );
      onClose();
  
    } catch (error) {
      console.error('Erro detalhado:', {
        code: error.code,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
  
      // Tratamento de mensagens de erro
      let errorMessage = 'Erro ao salvar pedido';
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Sem conexão com o servidor';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
  
      setApiError(errorMessage);
  
      // Tratamento de erros de validação
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {currentOrder ? `Pedido #${currentOrder.id}` : 'Novo Pedido'}
          </Typography>
          {currentOrder && (
            <Chip
              icon={statusIcons[formState.status]}
              label={STATUS_OPTIONS.find(s => s.value === formState.status).label}
              color={STATUS_OPTIONS.find(s => s.value === formState.status).color}
            />
          )}
        </Box>
      </DialogTitle>
      
      <DialogContent dividers>
        {apiError && <Alert severity="error" sx={{ mb: 2 }}>{apiError}</Alert>}
        {errors.items && <Alert severity="error" sx={{ mb: 2 }}>{errors.items}</Alert>}

        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth error={!!errors.supplier_id}>
                <InputLabel>Fornecedor *</InputLabel>
                <Select
                  value={formState.supplier_id}
                  onChange={e => handleChange('supplier_id', e.target.value)}
                  label="Fornecedor *"
                >
                  {suppliers.map(s => (
                    <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                  ))}
                </Select>
                {errors.supplier_id && (
                  <Typography variant="caption" color="error">{errors.supplier_id}</Typography>
                )}
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                label="Data Estimada *"
                type="datetime-local"
                value={formState.estimated_delivery}
                onChange={e => handleChange('estimated_delivery', e.target.value)}
                InputLabelProps={{ shrink: true }}
                fullWidth
                error={!!errors.estimated_delivery}
                helperText={errors.estimated_delivery}
              />
            </Grid>
          </Grid>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Itens do Pedido *
          </Typography>
          
          {formState.items.map((item, idx) => (
            <Grid container spacing={2} key={idx} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={5}>
                <FormControl fullWidth error={!!errors[`item_${idx}_group`]}>
                  <InputLabel>Produto *</InputLabel>
                  <Select
                    value={item.stock_group_id || ''}
                    onChange={e => handleItemChange(idx, 'stock_group_id', e.target.value)}
                    label="Produto *"
                  >
                    {stockGroups.map(g => (
                      <MenuItem 
                        key={g.id} 
                        value={g.id}
                        disabled={formState.items.some((item, otherIdx) => 
                          item.stock_group_id === g.id && otherIdx !== idx
                        )}
                      >
                        {g.name}
                        {formState.items.some((item, otherIdx) => 
                          item.stock_group_id === g.id && otherIdx !== idx
                        ) && ' (já adicionado)'}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors[`item_${idx}_group`] && (
                    <Typography variant="caption" color="error">
                      {errors[`item_${idx}_group`]}
                    </Typography>
                  )}
                </FormControl>
              </Grid>
              
              <Grid item xs={6} sm={5}>
                <TextField
                  label="Quantidade *"
                  type="number"
                  inputProps={{ min: 1 }}
                  value={item.quantity_ordered}
                  onChange={e => handleItemChange(idx, 'quantity_ordered', e.target.value)}
                  fullWidth
                  error={!!errors[`item_${idx}_quantity`]}
                  helperText={errors[`item_${idx}_quantity`]}
                />
              </Grid>
              
              <Grid item xs={6} sm={2} textAlign="center">
                <IconButton
                  onClick={() => removeItem(idx)}
                  color="error"
                  disabled={formState.items.length === 1}
                >
                  <RemoveCircleOutline />
                </IconButton>
              </Grid>
            </Grid>
          ))}
          
          <Button 
            onClick={addItem} 
            variant="outlined" 
            fullWidth
            disabled={stockGroups.length === formState.items.length}
          >
            Adicionar Item
          </Button>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={formState.status}
              onChange={e => handleChange('status', e.target.value)}
              label="Status"
            >
              {STATUS_OPTIONS.map(o => (
                <MenuItem key={o.value} value={o.value}>
                  <Box display="flex" alignItems="center" gap={1}>
                    {statusIcons[o.value]}
                    {o.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <TextField
            label="Observações"
            value={formState.notes}
            onChange={e => handleChange('notes', e.target.value)}
            multiline
            rows={3}
            fullWidth
          />
        </Paper>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button 
          onClick={onClose} 
          disabled={loading} 
          variant="outlined"
          sx={{ minWidth: 120 }}
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading}
          variant="contained"
          color="primary"
          sx={{ minWidth: 120 }}
        >
          {loading ? <CircularProgress size={24} /> : 'Salvar Pedido'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogOrderEdit;