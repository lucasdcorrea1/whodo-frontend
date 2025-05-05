import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  TextField,
  Snackbar,
  Alert,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Paper,
  Autocomplete,
  Checkbox,
  Box,
  Chip,
  FormGroup,
  FormControlLabel,
  TablePagination
} from '@mui/material';
import { CloseCircleFilled } from '@ant-design/icons';
import SupplierService from 'services/SupplierService';
import PurchaseOrderService from 'services/PurchaseOrderService';
import StockService from 'services/StockService';
import SupplierForm from './SupplierForm';

// Helper functions
const distinctValues = (array, field) => {
  const set = new Set();
  array.forEach((item) => {
    if (item[field]) set.add(item[field]);
  });
  return Array.from(set);
};

const getDefaultDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(12, 0, 0, 0);
  return tomorrow.toISOString().slice(0, 16);
};

const getCriticidade = (group) => {
  const { stock_value, minimum_stock } = group;
  if (stock_value === 0) return { label: 'Sem estoque', color: '#ff0000' };
  
  const ratio = stock_value / minimum_stock;
  if (ratio < 0.5) return { label: 'Muito abaixo', color: '#ff4d4d' };
  if (stock_value < minimum_stock) return { label: 'Abaixo do mínimo', color: '#ff944d' };
  if (stock_value <= minimum_stock * 1.15) return { label: 'Próximo do mínimo', color: '#ffd11a' };
  return { label: 'Acima do mínimo', color: '#66cc66' };
};

const getSupplierId = (supplier) => {
  return supplier?.id || supplier?._id || supplier?.ID;
};

export default function UnifiedBulkOrderModal({ open, onClose }) {
  // State declarations
  const [supplier, setSupplier] = useState(null);
  const [estimatedDate, setEstimatedDate] = useState(getDefaultDate());
  const [supplierList, setSupplierList] = useState([]);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [stockGroups, setStockGroups] = useState([]);
  const [filteredGroups, setFilteredGroups] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [finalGroups, setFinalGroups] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [categoryFilter, setCategoryFilter] = useState('');
  const [colorFilter, setColorFilter] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'success' 
  });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [hideWithPendingOrders, setHideWithPendingOrders] = useState(true);
  const [prioritizeCriticalStock, setPrioritizeCriticalStock] = useState(true);
  const [criticalStockIds, setCriticalStockIds] = useState([]);
  const [pendingOrderStockIds, setPendingOrderStockIds] = useState([]);

  // Data fetching
  const fetchSuppliers = async () => {
    try {
      console.log('[DEBUG] Iniciando busca de fornecedores...');
      const response = await SupplierService.getSuppliers();
      console.log('[DEBUG] Resposta da API:', response);
  
      // Verifica múltiplos formatos de resposta
      let suppliers = [];
      if (Array.isArray(response)) {
        suppliers = response;
      } else if (Array.isArray(response?.data)) {
        suppliers = response.data;
      } else if (Array.isArray(response?.items)) {
        suppliers = response.items;
      } else {
        console.warn('[WARNING] Formato inesperado de resposta:', response);
        suppliers = [];
      }
  
      console.log('[DEBUG] Fornecedores processados:', suppliers);
      setSupplierList(suppliers);
  
      if (suppliers.length === 0) {
        console.warn('[WARNING] Nenhum fornecedor encontrado');
        setSnackbar({
          open: true,
          message: 'Nenhum fornecedor disponível',
          severity: 'warning'
        });
      }
    } catch (error) {
      console.error('[ERROR] Falha ao buscar fornecedores:', {
        error: error.message,
        response: error.response?.data
      });
      setSupplierList([]);
      setSnackbar({
        open: true,
        message: 'Erro ao carregar fornecedores',
        severity: 'error'
      });
    }
  };

  const fetchStockGroups = async () => {
    try {
      console.log('[DEBUG] Fetching stock groups...');
      setLoading(true);
      const stockGroupsRes = await StockService.getStockGroup();
      console.log('[DEBUG] Stock groups received:', stockGroupsRes);

      try {
        console.log('[DEBUG] Fetching pending orders...');
        const pendingOrders = await PurchaseOrderService.getPurchaseOrders({
          status: 'pendente',
          limit: 1000
        });
        
        const pendingData = pendingOrders.data || pendingOrders || [];
        const pendingStockGroupIds = pendingData
          .map(order => order.stock_group_id || order.stockGroupId || order.stockGroup?.id)
          .filter(id => id !== undefined && id !== null)
          .map(Number);

        console.log('[DEBUG] Pending order stock group IDs:', pendingStockGroupIds);
        setPendingOrderStockIds(pendingStockGroupIds);
      } catch (error) {
        console.error('[ERROR] Failed to fetch pending orders:', error);
        setPendingOrderStockIds([]);
      }

      setStockGroups(stockGroupsRes);
      applyFilters(stockGroupsRes);
    } catch (error) {
      console.error('[ERROR] Failed to fetch stock groups:', error);
      setStockGroups([]);
      setFilteredGroups([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCriticalStockIds = async () => {
    try {
      console.log('[DEBUG] Fetching critical stock groups...');
      const res = await StockService.getCriticalStockGroups();
      const criticalIds = (res || [])
        .map(group => group.id || group._id)
        .filter(id => id !== undefined)
        .map(Number);

      console.log('[DEBUG] Critical stock IDs:', criticalIds);
      setCriticalStockIds(criticalIds);
    } catch (error) {
      console.error('[ERROR] Failed to fetch critical stocks, using fallback:', error);
      const fallbackIds = stockGroups
        .filter(group => group.stock_value < group.minimum_stock)
        .map(group => group.id)
        .filter(id => id !== undefined);
      
      console.log('[DEBUG] Fallback critical IDs:', fallbackIds);
      setCriticalStockIds(fallbackIds);
    }
  };

  // Apply all filters
  const applyFilters = (groups) => {
    console.log('[DEBUG] Applying filters with:', {
      categoryFilter,
      colorFilter,
      sizeFilter,
      hideWithPendingOrders,
      prioritizeCriticalStock,
      pendingOrderStockIds,
      criticalStockIds
    });

    let filtered = [...groups];

    // Text filters
    if (categoryFilter) {
      filtered = filtered.filter(sg =>
        String(sg.category || '').toLowerCase().includes(categoryFilter.toLowerCase())
      );
    }
    if (colorFilter) {
      filtered = filtered.filter(sg =>
        String(sg.color || '').toLowerCase().includes(colorFilter.toLowerCase())
      );
    }
    if (sizeFilter) {
      filtered = filtered.filter(sg =>
        String(sg.size || '').toLowerCase().includes(sizeFilter.toLowerCase())
      );
    }

    // Pending orders filter
    if (hideWithPendingOrders && pendingOrderStockIds.length > 0) {
      filtered = filtered.filter(group => 
        !pendingOrderStockIds.includes(group.id)
      );
    }

    // Critical stock prioritization
    if (prioritizeCriticalStock) {
      filtered.sort((a, b) => {
        const aIsCritical = criticalStockIds.includes(a.id) || (a.stock_value < a.minimum_stock);
        const bIsCritical = criticalStockIds.includes(b.id) || (b.stock_value < b.minimum_stock);
        return bIsCritical - aIsCritical;
      });
    }

    console.log('[DEBUG] Filtered groups result:', filtered);
    setFilteredGroups(filtered);
    setPage(0);
  };

  // Effects
  useEffect(() => {
    if (open) {
      console.log('[DEBUG] Modal opened, fetching data...');
      fetchSuppliers();
      fetchStockGroups();
      fetchCriticalStockIds();
      setEstimatedDate(getDefaultDate());
      setSupplier(null);
      setFinalGroups([]);
      setQuantities({});
      setSelectedIds([]);
      setPage(0);
    }
  }, [open]);

  useEffect(() => {
    if (stockGroups.length > 0) {
      console.log('[DEBUG] Stock groups updated, applying filters...');
      applyFilters(stockGroups);
    }
  }, [
    categoryFilter, 
    colorFilter, 
    sizeFilter, 
    hideWithPendingOrders, 
    prioritizeCriticalStock,
    stockGroups,
    pendingOrderStockIds,
    criticalStockIds
  ]);

  // Handlers
  const handleToggleSelect = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleConfirmSelection = () => {
    console.log('[DEBUG] Confirming selection:', selectedIds);
    const selected = stockGroups.filter(sg => selectedIds.includes(sg.id));
    const newQuantities = {};
    selected.forEach(sg => {
      newQuantities[sg.id] = quantities[sg.id] || 1;
    });
    
    setFinalGroups(selected);
    setQuantities(newQuantities);
    setSelectorOpen(false);
  };

  const handleQuantityChange = (id, value) => {
    setQuantities(prev => ({ ...prev, [id]: value }));
  };

  const handleClearFilters = () => {
    setCategoryFilter('');
    setColorFilter('');
    setSizeFilter('');
  };

  const handleCreateOrders = async () => {
    console.log('[DEBUG] Creating unified order with:', {
      supplier,
      finalGroups,
      quantities,
      estimatedDate
    });
  
    if (!supplier) {
      setSnackbar({
        open: true,
        message: 'Selecione um fornecedor antes de continuar',
        severity: 'error'
      });
      return;
    }
  
    const supplierId = getSupplierId(supplier);
    if (!supplierId) {
      setSnackbar({
        open: true,
        message: 'Fornecedor inválido - ID não encontrado',
        severity: 'error'
      });
      return;
    }
  
    // Validação das quantidades
    const invalidGroups = finalGroups.filter(group =>
      !quantities[group.id] || quantities[group.id] <= 0
    );
  
    if (invalidGroups.length > 0) {
      setSnackbar({
        open: true,
        message: `Defina quantidades válidas para: ${invalidGroups.map(g => g.name).join(', ')}`,
        severity: 'error'
      });
      return;
    }
  
    // Aqui começa o novo jeito de montar o JSON
    const payload = {
      supplier_id: supplierId,
      estimated_delivery: new Date(estimatedDate).toISOString(),
      status: 'pendente',
      stock_groups: finalGroups.map(group => ({
        id: group.id,
        quantity_ordered: Number(quantities[group.id])
      }))
    };
  
    console.log('[DEBUG] Sending unified order payload:', payload);
  
    try {
      setLoading(true);
      await PurchaseOrderService.createPurchaseOrder(payload);
      setSnackbar({
        open: true,
        message: 'Pedido criado com sucesso!',
        severity: 'success'
      });
      onClose();
    } catch (error) {
      console.error('[ERROR] Failed to create order:', error);
      setSnackbar({
        open: true,
        message: 'Erro ao criar o pedido',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };
  

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Render
  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <DialogTitle>Criar Lista de Pedidos</DialogTitle>
        {loading && <LinearProgress />}
        
        <DialogContent>
          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <Autocomplete
                sx={{ flex: 1 }}
                options={supplierList}
                getOptionLabel={(option) => option?.name || ''}
                isOptionEqualToValue={(option, value) => 
                  getSupplierId(option) === getSupplierId(value)
                }
                value={supplier}
                onChange={(e, newValue) => setSupplier(newValue || null)}
                renderInput={(params) => (
                  <TextField {...params} label="Fornecedor" required />
                )}
              />
              <Button 
                variant="outlined" 
                onClick={() => setShowSupplierForm(true)}
              >
                Adicionar Fornecedor
              </Button>
              <TextField
                sx={{ flex: 2 }}
                type="datetime-local"
                label="Data Estimada"
                value={estimatedDate}
                onChange={(e) => setEstimatedDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Stack>

            <Button 
              variant="outlined" 
              onClick={() => setSelectorOpen(true)}
            >
              Adicionar Grupos de Estoque
            </Button>

            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Grupo</TableCell>
                    <TableCell>Estoque</TableCell>
                    <TableCell>Mínimo</TableCell>
                    <TableCell>Criticidade</TableCell>
                    <TableCell>Qtd Compra</TableCell>
                    <TableCell>Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {finalGroups.map((group) => {
                    const crit = getCriticidade(group);
                    return (
                      <TableRow key={group.id}>
                        <TableCell>{group.name}</TableCell>
                        <TableCell>{group.stock_value}</TableCell>
                        <TableCell>{group.minimum_stock}</TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              backgroundColor: crit.color,
                              color: '#fff',
                              padding: '4px 8px',
                              borderRadius: '4px',
                              display: 'inline-block',
                            }}
                          >
                            {crit.label}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <TextField
                            type="number"
                            size="small"
                            value={quantities[group.id] || ''}
                            onChange={(e) => handleQuantityChange(group.id, e.target.value)}
                            inputProps={{ min: 1 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Button 
                            color="error" 
                            onClick={() => {
                              setFinalGroups(prev => prev.filter(g => g.id !== group.id));
                              setQuantities(prev => {
                                const q = { ...prev };
                                delete q[group.id];
                                return q;
                              });
                            }}
                          >
                            Remover
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={!supplier || finalGroups.length === 0 || loading}
            onClick={handleCreateOrders}
          >
            Criar Ordens
          </Button>
        </DialogActions>
      </Dialog>

      {/* Stock Group Selector Dialog */}
      <Dialog open={selectorOpen} onClose={() => setSelectorOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Selecionar Grupos de Estoque</DialogTitle>
        <DialogContent>
          <FormGroup row sx={{ mb: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={hideWithPendingOrders}
                  onChange={(e) => setHideWithPendingOrders(e.target.checked)}
                  color="primary"
                />
              }
              label="Ocultar com ordens pendentes"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={prioritizeCriticalStock}
                  onChange={(e) => setPrioritizeCriticalStock(e.target.checked)}
                  color="primary"
                />
              }
              label="Priorizar estoques críticos"
            />
          </FormGroup>

          <Stack spacing={2} direction="row" alignItems="center" sx={{ mb: 2 }}>
            <Autocomplete
              freeSolo
              fullWidth
              options={distinctValues(stockGroups, 'category')}
              value={categoryFilter}
              onInputChange={(event, newValue) => setCategoryFilter(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Filtrar por Categoria" variant="outlined" />
              )}
            />
            <Autocomplete
              freeSolo
              fullWidth
              options={distinctValues(stockGroups, 'color')}
              value={colorFilter}
              onInputChange={(event, newValue) => setColorFilter(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Filtrar por Cor" variant="outlined" />
              )}
            />
            <Autocomplete
              freeSolo
              fullWidth
              options={distinctValues(stockGroups, 'size')}
              value={sizeFilter}
              onInputChange={(event, newValue) => setSizeFilter(newValue)}
              renderInput={(params) => (
                <TextField {...params} label="Filtrar por Tamanho" variant="outlined" />
              )}
            />
            <Button onClick={handleClearFilters} variant="text" color="primary">
              Limpar filtro
            </Button>
            <Box display="flex" alignItems="center" gap={2}>
              <Chip
                label={`Selecionados: ${selectedIds.length}`}
                onDelete={() => setSelectedIds([])}
                deleteIcon={<CloseCircleFilled />}
                color="primary"
                variant="outlined"
              />
            </Box>
          </Stack>

          <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell></TableCell>
                  <TableCell>ID</TableCell>
                  <TableCell>Nome</TableCell>
                  <TableCell>Categoria</TableCell>
                  <TableCell>Cor</TableCell>
                  <TableCell>Tamanho</TableCell>
                  <TableCell>Estoque</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredGroups
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((group) => (
                    <TableRow key={group.id} hover>
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.includes(group.id)}
                          onChange={() => handleToggleSelect(group.id)}
                        />
                      </TableCell>
                      <TableCell>{group.id}</TableCell>
                      <TableCell>{group.name}</TableCell>
                      <TableCell>{group.category}</TableCell>
                      <TableCell>{group.color}</TableCell>
                      <TableCell>{group.size}</TableCell>
                      <TableCell>{group.stock_value}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredGroups.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Itens por página:"
            sx={{ mt: 2 }}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelectorOpen(false)}>Fechar</Button>
          <Button 
            variant="contained" 
            onClick={handleConfirmSelection} 
            disabled={selectedIds.length === 0}
          >
            Continuar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Supplier Form Dialog */}
      {showSupplierForm && (
        <SupplierForm
          open={showSupplierForm}
          onClose={() => setShowSupplierForm(false)}
          onSuccess={() => {
            setShowSupplierForm(false);
            fetchSuppliers();
          }}
        />
      )}

      {/* Snackbar Notification */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} 
          severity={snackbar.severity} 
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}