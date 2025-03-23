import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Link,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Checkbox,
  TablePagination,
  Paper,
  TableSortLabel,
  Chip,
} from '@mui/material';
import { CloseCircleFilled } from '@ant-design/icons';

import OrderService from 'services/OrderService';

const headCells = [
  { id: 'number', align: 'left', disablePadding: false, label: 'Número' },
  { id: 'customer', align: 'left', disablePadding: false, label: 'Cliente' },
  { id: 'status', align: 'center', disablePadding: false, label: 'Status' },
  { id: 'value_total', align: 'right', disablePadding: false, label: 'Valor Total' },
  { id: 'created_at', align: 'left', disablePadding: false, label: 'Data do Pedido' },
  { id: 'tracking', align: 'left', disablePadding: false, label: 'Rastreamento' },
];

function TabelaCabecalho({ order, orderBy, numSelected, rowCount, onSelectAllClick, onRequestSort, allSelected }) {
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={allSelected}
            onChange={onSelectAllClick}
            inputProps={{ 'aria-label': 'selecionar todos os pedidos' }}
          />
        </TableCell>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            align={headCell.align}
            padding={headCell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === headCell.id ? order : false}
          >
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : 'asc'}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
            </TableSortLabel>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

TabelaCabecalho.propTypes = {
  numSelected: PropTypes.number.isRequired,
  rowCount: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(['asc', 'desc']).isRequired,
  orderBy: PropTypes.string.isRequired,
  onRequestSort: PropTypes.func.isRequired,
  allSelected: PropTypes.bool.isRequired,
};

export default function OrderList() {
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('number');
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Busca os pedidos (supondo que OrderService.getOrders retorne um array de pedidos)
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await OrderService.getOrders();
      setOrders(res);
      setTotalCount(res.length); // Caso a API não retorne o totalCount separadamente
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [page, rowsPerPage]);

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];
    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const isSelected = (id) => selected.indexOf(id) !== -1;

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  // Ordena os pedidos conforme a coluna selecionada
  const sortedOrders = useMemo(() => {
    return orders.slice().sort((a, b) => {
      let aValue = a[orderBy];
      let bValue = b[orderBy];

      // Tratamento para campos aninhados
      if (orderBy === 'customer') {
        aValue = a.customer?.name || '';
        bValue = b.customer?.name || '';
      }
      if (orderBy === 'status') {
        aValue = a.status?.name || '';
        bValue = b.status?.name || '';
      }
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();

      if (aValue < bValue) return order === 'asc' ? -1 : 1;
      if (aValue > bValue) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [orders, order, orderBy]);

  const paginatedOrders = useMemo(() => {
    return sortedOrders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [sortedOrders, page, rowsPerPage]);

  const allSelectedCurrentPage =
    paginatedOrders.length > 0 &&
    paginatedOrders.every((orderItem) => selected.indexOf(orderItem.id) !== -1);

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = paginatedOrders.map((orderItem) => orderItem.id);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
    }
  };

  // Funções utilitárias para formatação
  const formatCurrency = (value) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatDate = (dateStr) => new Date(dateStr).toLocaleString('pt-BR');

  return (
    <Box>
      <TableContainer component={Paper}>
        <Table aria-labelledby="OrderList">
          <TabelaCabecalho
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            rowCount={paginatedOrders.length}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            allSelected={allSelectedCurrentPage}
          />
          <TableBody>
            {paginatedOrders.map((orderItem, index) => {
              const isItemSelected = isSelected(orderItem.id);
              const labelId = `checkbox-${index}`;
              return (
                <TableRow
                  hover
                  onClick={(event) => handleClick(event, orderItem.id)}
                  role="checkbox"
                  aria-checked={isItemSelected}
                  tabIndex={-1}
                  key={orderItem.id}
                  selected={isItemSelected}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      inputProps={{ 'aria-labelledby': labelId }}
                      onClick={(event) => {
                        event.stopPropagation();
                        handleClick(event, orderItem.id);
                      }}
                    />
                  </TableCell>
                  <TableCell component="th" id={labelId} scope="row">
                    <Typography>#{orderItem.number}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography>{orderItem.customer?.name || 'N/D'}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={orderItem.status?.name || 'N/D'} variant="outlined" />
                  </TableCell>
                  <TableCell align="right">
                    <Typography>{formatCurrency(orderItem.value_total)}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography>{formatDate(orderItem.created_at)}</Typography>
                  </TableCell>
                  <TableCell>
                    {orderItem.track_url ? (
                      <Link href={orderItem.track_url} target="_blank" rel="noopener noreferrer">
                        {orderItem.track_code}
                      </Link>
                    ) : (
                      <Typography>N/D</Typography>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 20, 50, 100]}
      />
    </Box>
  );
}

OrderList.propTypes = {};

export { OrderList };
