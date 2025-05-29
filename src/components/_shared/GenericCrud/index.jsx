import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableSortLabel,
  TextField,
  Typography,
  Stack,
  TableRow,
} from '@mui/material';
import { DeleteFilled, EditOutlined } from '@ant-design/icons';
import DeleteConfirmDialog from 'components/_shared/modal/DeleteConfirmDialog';

function TableHeader({ columns, order, orderBy, onRequestSort }) {
  return (
    <TableHead>
      <TableRow>
        {columns.map((column) => (
          <TableCell
            key={column.id}
            align={column.align || 'left'}
            padding={column.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === column.id ? order : false}
          >
            {column.sortable !== false ? (
              <TableSortLabel
                active={orderBy === column.id}
                direction={orderBy === column.id ? order : 'asc'}
                onClick={() => onRequestSort(column.id)}
              >
                {column.label}
              </TableSortLabel>
            ) : (
              column.label
            )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

TableHeader.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      align: PropTypes.oneOf(['left', 'right', 'center']),
      disablePadding: PropTypes.bool,
      sortable: PropTypes.bool,
    })
  ).isRequired,
  order: PropTypes.oneOf(['asc', 'desc']).isRequired,
  orderBy: PropTypes.string.isRequired,
  onRequestSort: PropTypes.func.isRequired,
};

export default function GenericCrud({
  title,
  columns,
  data,
  totalCount,
  loading,
  searchFields,
  onSearch,
  onPageChange,
  onRowsPerPageChange,
  onSort,
  onEdit,
  onDelete,
  onAdd,
  EditDialog,
  page,
  rowsPerPage,
  order,
  orderBy,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    onSearch(value);
  };

  const handleEditClick = (item) => {
    setEditItem(item);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (item) => {
    setDeleteItem(item);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    await onDelete(deleteItem);
    setDeleteModalOpen(false);
    setDeleteItem(null);
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setDeleteItem(null);
  };

  const handleEditSave = async (updatedItem) => {
    await onEdit(updatedItem);
    setEditModalOpen(false);
    setEditItem(null);
  };

  const handleAddClick = () => {
    setEditItem(null);
    setEditModalOpen(true);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button variant="contained" color="primary" onClick={handleAddClick}>
          {`Novo ${title}`}
        </Button>
      </Box>

      <Stack direction="row" spacing={2} mb={2}>
        <TextField
          label={`Pesquisar por ${searchFields.join(' ou ')}`}
          variant="outlined"
          value={searchQuery}
          onChange={handleSearch}
          fullWidth
        />
      </Stack>

      <TableContainer component={Paper}>
        <Table>
          <TableHeader
            columns={columns}
            order={order}
            orderBy={orderBy}
            onRequestSort={onSort}
          />
          <TableBody>
            {data.map((item) => (
              <TableRow hover key={item.id}>
                {columns.map((column) => (
                  <TableCell key={column.id} align={column.align || 'left'}>
                    {column.render ? column.render(item) : item[column.id]}
                  </TableCell>
                ))}
                <TableCell align="center">
                  <IconButton
                    size="small"
                    onClick={() => handleEditClick(item)}
                  >
                    <EditOutlined fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteClick(item)}
                    sx={{ color: "red" }}
                  >
                    <DeleteFilled fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={onPageChange}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={onRowsPerPageChange}
        rowsPerPageOptions={[10, 20, 50, 100]}
      />

      {editModalOpen && (
        <EditDialog
          open={editModalOpen}
          item={editItem}
          onClose={() => setEditModalOpen(false)}
          onSave={handleEditSave}
        />
      )}

      {deleteModalOpen && (
        <DeleteConfirmDialog
          open={deleteModalOpen}
          name={deleteItem?.name || deleteItem?.title || 'item'}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </Box>
  );
}

GenericCrud.propTypes = {
  title: PropTypes.string.isRequired,
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      align: PropTypes.oneOf(['left', 'right', 'center']),
      disablePadding: PropTypes.bool,
      sortable: PropTypes.bool,
      render: PropTypes.func,
    })
  ).isRequired,
  data: PropTypes.array.isRequired,
  totalCount: PropTypes.number.isRequired,
  loading: PropTypes.bool,
  searchFields: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSearch: PropTypes.func.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onRowsPerPageChange: PropTypes.func.isRequired,
  onSort: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  EditDialog: PropTypes.elementType.isRequired,
  page: PropTypes.number.isRequired,
  rowsPerPage: PropTypes.number.isRequired,
  order: PropTypes.oneOf(['asc', 'desc']).isRequired,
  orderBy: PropTypes.string.isRequired,
}; 