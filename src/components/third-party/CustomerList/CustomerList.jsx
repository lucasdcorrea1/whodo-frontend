import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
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
  Button,
} from '@mui/material';
import CustomerService from 'services/CustomerService';

const headCells = [
  // { id: 'id', align: 'left', disablePadding: false, label: 'ID' },
  { id: 'name', align: 'left', disablePadding: false, label: 'Nome' },
  { id: 'email', align: 'left', disablePadding: false, label: 'Email' },
  { id: 'type', align: 'center', disablePadding: false, label: 'Tipo' },
  { id: 'cpfCnpj', align: 'center', disablePadding: false, label: 'CPF/CNPJ' },
  { id: 'phone_number', align: 'center', disablePadding: false, label: 'Telefone' },
  { id: 'created_at', align: 'left', disablePadding: false, label: 'Data de Cadastro' },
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
            inputProps={{ 'aria-label': 'selecionar todos os clientes' }}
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

export default function CustomerList() {
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('id');
  const [customers, setCustomers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await CustomerService.getCustomer();
      setCustomers(res);
      setTotalCount(res.length); // Caso a API não retorne o totalCount separadamente
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCustomers();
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

  const sortedCustomers = useMemo(() => {
    return customers.slice().sort((a, b) => {
      let aValue, bValue;
      switch (orderBy) {
        case 'id':
          aValue = a.id;
          bValue = b.id;
          break;
        case 'name':
          aValue = a.name || '';
          bValue = b.name || '';
          break;
        case 'email':
          aValue = a.email || '';
          bValue = b.email || '';
          break;
        case 'type':
          aValue = a.type || '';
          bValue = b.type || '';
          break;
        case 'cpfCnpj':
          aValue = a.type === 'f' ? a.cpf : a.cnpj;
          bValue = b.type === 'f' ? b.cpf : b.cnpj;
          break;
        case 'created_at':
          aValue = new Date(a.created_at);
          bValue = new Date(b.created_at);
          break;
        default:
          aValue = a[orderBy];
          bValue = b[orderBy];
      }
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();
      if (aValue < bValue) return order === 'asc' ? -1 : 1;
      if (aValue > bValue) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [customers, order, orderBy]);

  const paginatedCustomers = useMemo(() => {
    return sortedCustomers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [sortedCustomers, page, rowsPerPage]);

  const allSelectedCurrentPage =
    paginatedCustomers.length > 0 &&
    paginatedCustomers.every((customer) => selected.indexOf(customer.id) !== -1);

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = paginatedCustomers.map((customer) => customer.id);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
    }
  };

  // Função para formatação da data
  const formatDate = (dateStr) => new Date(dateStr).toLocaleString('pt-BR');

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            // setEditUser(null);
            // setModalOpen(true);
          }}
        >
          Novo Cliente
        </Button>
      </Box>
      <TableContainer component={Paper}>
        <Table aria-labelledby="CustomerList">
          <TabelaCabecalho
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            rowCount={paginatedCustomers.length}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            allSelected={allSelectedCurrentPage}
          />
          <TableBody>
            {paginatedCustomers.map((customer, index) => {
              const isItemSelected = isSelected(customer.id);
              const labelId = `checkbox-${index}`;
              return (
                <TableRow
                  hover
                  onClick={(event) => handleClick(event, customer.id)}
                  role="checkbox"
                  aria-checked={isItemSelected}
                  tabIndex={-1}
                  key={customer.id}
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
                        handleClick(event, customer.id);
                      }}
                    />
                  </TableCell>
                  {/* <TableCell component="th" id={labelId} scope="row">
                    <Typography>{customer.id}</Typography>
                  </TableCell> */}
                  <TableCell>
                    <Typography>{customer.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography>{customer.email}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography>
                      {customer.type === 'f'
                        ? 'Física'
                        : customer.type === 'j'
                        ? 'Jurídica'
                        : customer.type}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography>
                      {customer.type === 'f' ? customer.cpf : customer.cnpj}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography>
                      {customer.phone_number}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography>{formatDate(customer.created_at)}</Typography>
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

CustomerList.propTypes = {};

export { CustomerList };
