import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Box,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  InputAdornment,
  Autocomplete,
  Grid,
  TablePagination
} from '@mui/material';
import {
  DeleteOutlined,
  EditOutlined,
  HistoryOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import TableSortLabel from '@mui/material/TableSortLabel';
import PurchaseOrderService from 'services/PurchaseOrderService';
import SupplierService from 'services/SupplierService';
import DialogOrderEdit from './_components/DialogOrderEdit';
import DialogMovementHistoryOrder from './_components/DialogMovementHistoryOrder';
import UnifiedBulkOrderModal from '../../_shared/modal/UnifiedBulkOrderModal';
import { usePermissions } from 'contexts/permissions/PermissionsContext';

const headCells = [
  { id: 'id', align: 'left', label: 'ID' },
  { id: 'stock_groups', align: 'left', label: 'Grupos de Estoque' },
  { id: 'supplier', align: 'left', label: 'Fornecedor' },
  { id: 'total_quantity', align: 'right', label: 'Quantidade Total' },
  { id: 'estimated_delivery', align: 'left', label: 'Data Estimada' },
  { id: 'status', align: 'left', label: 'Status' },
  { id: 'created_at', align: 'left', label: 'Data Criação' },
  { id: 'updated_at', align: 'left', label: 'Última Atualização' },
];

const statusColors = {
  pendente: 'warning',
  aprovado: 'success',
  cancelado: 'error',
  entregue: 'info'
};

const descendingComparator = (a, b, orderBy) => {
  if (b[orderBy] < a[orderBy]) return -1;
  if (b[orderBy] > a[orderBy]) return 1;
  return 0;
};

const getComparator = (order, orderBy) => {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
};

const stableSort = (array, comparator) => {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    return order !== 0 ? order : a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
};

const OrderDetailsModal = ({ open, onClose, order }) => {
  const totalItems = useMemo(() => {
    return order?.stock_groups?.reduce((acc, group) => acc + (group.quantity_ordered || 0), 0) || 0;
  }, [order]);

  const formatDate = useCallback((dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('pt-BR');
  }, []);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Detalhes Completo do Pedido</DialogTitle>
      <DialogContent dividers>
        {order ? (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" gutterBottom>
                <strong>Fornecedor Responsável:</strong> {order.supplier?.name || 'Não informado'}
              </Typography>
              <Typography variant="subtitle1" gutterBottom>
                <strong>Status:</strong> {' '}
                <Chip 
                  label={order.status} 
                  color={statusColors[order.status] || 'default'} 
                  size="small"
                />
              </Typography>
              <Typography variant="subtitle1" gutterBottom>
                <strong>Data de Criação:</strong> {formatDate(order.created_at)}
              </Typography>
              <Typography variant="subtitle1">
                <strong>Data Estimada de Entrega:</strong> {formatDate(order.estimated_delivery)}
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Grupos de Estoque
              </Typography>
              <List dense>
                {order.stock_groups?.map((group, index) => (
                  <ListItem key={index}>
                    <ListItemText 
                      primary={`${group.stock_group?.name || 'Grupo sem nome'}`}
                      secondary={`Quantidade pedida: ${group.quantity_ordered}`}
                    />
                  </ListItem>
                ))}
              </List>
              <Typography variant="body1" sx={{ mt: 2 }}>
                <strong>Total de Itens na Entrega:</strong> {totalItems}
              </Typography>
            </Grid>

            {order.notes && (
              <Grid item xs={12}>
                <Typography variant="body2" color="textSecondary">
                  <strong>Observações:</strong> {order.notes}
                </Typography>
              </Grid>
            )}
          </Grid>
        ) : (
          <Typography>Carregando detalhes...</Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const MemoizedTableRow = React.memo(({ order, onClick, onEdit, onDelete, onHistory }) => {
  const { hasPermission, PERMISSIONS } = usePermissions();

  const formatDate = useCallback((dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? '-' : date.toLocaleDateString('pt-BR');
  }, []);

  // Verificações de permissão específicas
  const canEdit = hasPermission(PERMISSIONS.EDIT_PURCHASE_ORDER);
  const canDelete = hasPermission(PERMISSIONS.EDIT_PURCHASE_ORDER);
  const canHistory = hasPermission(PERMISSIONS.EDIT_PURCHASE_ORDER);

  return (
    <TableRow hover onClick={onClick} sx={{ cursor: 'pointer' }}>
      <TableCell>{order.id}</TableCell>
      <TableCell>
        {order.stock_groups?.map(g => g.stock_group?.name).filter(Boolean).join(', ') || '-'}
      </TableCell>
      <TableCell>{order.supplier?.name || '-'}</TableCell>
      <TableCell align="right">{order.total_quantity}</TableCell>
      <TableCell>{formatDate(order.estimated_delivery)}</TableCell>
      <TableCell>
        <Chip label={order.status} color={statusColors[order.status] || 'default'} />
      </TableCell>
      <TableCell>{formatDate(order.created_at)}</TableCell>
      <TableCell>{formatDate(order.updated_at)}</TableCell>
      <TableCell onClick={(e) => e.stopPropagation()}>
        {canEdit && (
          <IconButton onClick={onEdit}>
            <EditOutlined />
          </IconButton>
        )}
        {canDelete && (
          <IconButton onClick={onDelete}>
            <DeleteOutlined />
          </IconButton>
        )}
        {canHistory && (
          <IconButton onClick={onHistory}>
            <HistoryOutlined />
          </IconButton>
        )}
      </TableCell>
    </TableRow>
  );
});

const PurchaseOrderList = () => {
  const { hasPermission, PERMISSIONS, isLoading: permissionsLoading } = usePermissions();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [openHistoryModal, setOpenHistoryModal] = useState(false);
  const [openDetailsModal, setOpenDetailsModal] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
  const [currentOrder, setCurrentOrder] = useState({});
  const [suppliers, setSuppliers] = useState([]);
  const [error, setError] = useState(null);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('id');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStockGroup, setSelectedStockGroup] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [openBulkModal, setOpenBulkModal] = useState(false);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersResponse, suppliersData] = await Promise.all([
        PurchaseOrderService.getPurchaseOrders({
          page: pagination.page,
          limit: pagination.limit,
          status: debouncedSearchTerm ? undefined : orderBy,
          supplierId: selectedSupplier?.id,
          stockGroupId: selectedStockGroup?.id,
          search: debouncedSearchTerm
        }),
        SupplierService.getSuppliers()
      ]);

      setOrders(ordersResponse.data);
      setPagination(prev => ({
        ...prev,
        total: ordersResponse.pagination.total,
        totalPages: ordersResponse.pagination.totalPages
      }));
      setSuppliers(suppliersData);
      setError(null);
    } catch (error) {
      setError(error.message);
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, selectedSupplier, selectedStockGroup, debouncedSearchTerm, orderBy]);

  useEffect(() => {
    if (!permissionsLoading) {
      fetchData();
    }
  }, [fetchData, permissionsLoading]);

  const stockGroupsOptions = useMemo(() => {
    const groups = (orders ?? []).flatMap(order => 
      order.stock_groups?.map(g => g.stock_group) || []
    );
    return Array.from(new Map(groups.filter(Boolean).map(item => [item.id, item])).values());
  }, [orders]);

  const handleRequestSort = useCallback((_, property) => {
    setOrder(prev => prev === 'asc' && orderBy === property ? 'desc' : 'asc');
    setOrderBy(property);
  }, [orderBy]);

  const handleEdit = useCallback((order) => {
    setCurrentOrder(order);
    setOpenDialog(true);
  }, []);

  const handleDelete = useCallback(async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este pedido?')) {
      try {
        await PurchaseOrderService.deletePurchaseOrder(id);
        setOrders(prev => prev.filter(order => order.id !== id));
        setPagination(prev => ({ ...prev, total: prev.total - 1 }));
      } catch (error) {
        setError('Erro ao deletar pedido');
        console.error(error);
      }
    }
  }, []);

  if (permissionsLoading) {
    return <CircularProgress />;
  }

  return (
    <Box>
      {error && <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>{error}</Alert>}

      <DialogOrderEdit
        open={openDialog}
        currentOrder={currentOrder}
        onClose={() => setOpenDialog(false)}
        suppliers={suppliers}
        refreshData={fetchData}
      />

      <OrderDetailsModal
        open={openDetailsModal}
        onClose={() => setOpenDetailsModal(false)}
        order={selectedOrderDetails}
      />

      {selectedOrderDetails && (
        <DialogMovementHistoryOrder
          open={openHistoryModal}
          onClose={() => setOpenHistoryModal(false)}
          purchaseOrderId={selectedOrderDetails.id}
        />
      )}

      <UnifiedBulkOrderModal
        open={openBulkModal}
        onClose={() => setOpenBulkModal(false)}
        suppliers={suppliers}
        stockGroups={stockGroupsOptions}
        refreshData={fetchData}
      />

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12}>
          {hasPermission(PERMISSIONS.EDIT_PURCHASE_ORDER) && (
            <Button
              variant="contained"
              color="secondary"
              onClick={() => setOpenBulkModal(true)}
              sx={{ minWidth: 200 }}
            >
              Criar Ordem em Lista
            </Button>
          )}
        </Grid>
        
        <Grid item xs={12}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Pesquisar pedidos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlined />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <Autocomplete
                options={stockGroupsOptions}
                getOptionLabel={(option) => option?.name || ''}
                value={selectedStockGroup}
                onChange={(_, newValue) => setSelectedStockGroup(newValue)}
                renderInput={(params) => (
                  <TextField {...params} label="Grupo de Estoque" size="small" />
                )}
                isOptionEqualToValue={(option, value) => option.id === value.id}
              />
            </Grid>

            <Grid item xs={12} md={3}>
              <Autocomplete
                options={suppliers}
                getOptionLabel={(option) => option?.name || ''}
                value={selectedSupplier}
                onChange={(_, newValue) => setSelectedSupplier(newValue)}
                renderInput={(params) => (
                  <TextField {...params} label="Fornecedor" size="small" />
                )}
                isOptionEqualToValue={(option, value) => option.id === value.id}
              />
            </Grid>

            <Grid item xs={12} md={2}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setSelectedStockGroup(null);
                    setSelectedSupplier(null);
                    setSearchTerm('');
                  }}
                  sx={{ flex: 1 }}
                >
                  Limpar
                </Button>
                <IconButton 
                  onClick={fetchData}
                  sx={{ border: '1px solid rgba(25, 118, 210, 0.5)' }}
                >
                  <SyncOutlined />
                </IconButton>
              </Box>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {headCells.map((cell) => (
                <TableCell key={cell.id} align={cell.align}>
                  <TableSortLabel 
                    active={orderBy === cell.id}
                    direction={orderBy === cell.id ? order : 'asc'}
                    onClick={(e) => handleRequestSort(e, cell.id)}
                  >
                    {cell.label}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell>Ações</TableCell>
            </TableRow>
          </TableHead>
          
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={headCells.length + 1} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : (orders?.length ?? 0) === 0 ? (
              <TableRow>
                <TableCell colSpan={headCells.length + 1} align="center">
                  Nenhum pedido encontrado
                </TableCell>
              </TableRow>
              ) : stableSort(orders, getComparator(order, orderBy))
                    .slice((pagination.page - 1) * pagination.limit, pagination.page * pagination.limit)
                    .map((order) => {
                      const onRowClick = () => {
                        setSelectedOrderDetails(order);
                        setOpenDetailsModal(true);
                      };
                      const onRowEdit = () => handleEdit(order);
                      const onRowDelete = () => handleDelete(order.id);
                      const onRowHistory = () => {
                        setSelectedOrderDetails(order);
                        setOpenHistoryModal(true);
                      };

                      const canEdit = hasPermission(PERMISSIONS.EDIT_PURCHASE_ORDER);
                      const canDelete = hasPermission(PERMISSIONS.EDIT_PURCHASE_ORDER);
                      const canHistory = hasPermission(PERMISSIONS.EDIT_PURCHASE_ORDER);

                      return (
                        <MemoizedTableRow
                          key={order.id}
                          order={order}
                          onClick={onRowClick}
                          {...(canEdit    && { onEdit: onRowEdit })}
                          {...(canDelete  && { onDelete: onRowDelete })}
                          {...(canHistory && { onHistory: onRowHistory })}
                        />
                      );
                    })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 20]}
        component="div"
        count={pagination.total}
        page={pagination.page - 1}
        rowsPerPage={pagination.limit}
        onPageChange={(_, newPage) => setPagination(prev => ({
          ...prev,
          page: newPage + 1
        }))}
        onRowsPerPageChange={(e) => {
          const newLimit = parseInt(e.target.value, 10);
          setPagination(prev => ({
            ...prev,
            limit: newLimit,
            page: 1
          }));
        }}
        labelRowsPerPage="Itens por página:"
        labelDisplayedRows={({ from, to, count }) => 
          `${from}-${to} de ${count !== -1 ? count : `mais de ${to}`}`
        }
      />
    </Box>
  );
};

export default PurchaseOrderList;