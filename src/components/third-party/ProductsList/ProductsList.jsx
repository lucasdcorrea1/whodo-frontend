import React, { useEffect, useMemo, useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
  Stack,
  Autocomplete,
  Checkbox,
} from '@mui/material';
import StockGroupSelectorModal from '../../_shared/modal/StockGroupSelectorModal';
import DialogCategoryEdit from '../StockByCategoryList/_components/DialogEditCategory';
import ProductEditDialog from './_components/ProductEditDialog';
import ProductService from 'services/ProductService';
import StockService from 'services/StockService';
import { CloseCircleFilled, DeleteFilled, EditOutlined, SearchOutlined } from '@ant-design/icons';
import DeleteConfirmDialog from 'components/_shared/modal/DeleteConfirmDialog';
import { toast } from 'react-toastify';
import ProductImportExportCard from './_components/ExcelButtonCard';
import ExcelImportDialog from 'components/_shared/modal/ExcelImportDialog';

function distinctValues(array, fieldPath) {
  const set = new Set();
  array.forEach((item) => {
    const fields = fieldPath.split('.');
    let value = item;
    fields.forEach((field) => {
      value = value ? value[field] : undefined;
    });
    if (value) set.add(value);
  });
  return Array.from(set);
}

function TableHeader({ order, orderBy, numSelected, rowCount, onSelectAllClick, onRequestSort, allSelected }) {
  const headCells = [
    { id: 'imagem', label: 'Imagem', align: 'center', disablePadding: false },
    { id: 'sku', label: 'SKU', align: 'left', disablePadding: false },
    { id: 'title', label: 'Título', align: 'left', disablePadding: true },
    { id: 'status', label: 'Status', align: 'center', disablePadding: false },
    { id: 'price', label: 'Preço', align: 'right', disablePadding: false },
    { id: 'categories', label: 'Categorias', align: 'left', disablePadding: false },
    { id: 'actions', label: 'Ações', align: 'center', disablePadding: false },
  ];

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
            inputProps={{ 'aria-label': 'selecionar todos os produtos' }}
          />
        </TableCell>
        {headCells.map((cell) => (
          <TableCell
            key={cell.id}
            align={cell.align}
            padding={cell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === cell.id ? order : false}
          >
            {cell.id !== 'actions' ? (
              <TableSortLabel
                active={orderBy === cell.id}
                direction={orderBy === cell.id ? order : 'asc'}
                onClick={createSortHandler(cell.id)}
              >
                {cell.label}
              </TableSortLabel>
            ) : (
              cell.label
            )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

TableHeader.propTypes = {
  numSelected: PropTypes.number.isRequired,
  rowCount: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(['asc', 'desc']).isRequired,
  orderBy: PropTypes.string.isRequired,
  onRequestSort: PropTypes.func.isRequired,
  allSelected: PropTypes.bool.isRequired,
};

export default function ProductsList() {
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('sku');
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados para filtros
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategories, setFilterCategories] = useState([]);
  const [filterColors, setFilterColors] = useState([]);
  const [filterSizes, setFilterSizes] = useState([]);
  const [appliedFilters, setAppliedFilters] = useState({});

  // Estados para modais e edição
  const [stockGroupsData, setStockGroupsData] = useState([]);
  const [selectedStockGroup, setSelectedStockGroup] = useState(null);
  const [modalAgruparAberta, setModalAgruparAberta] = useState(false);
  const [dialogCategoryOpen, setDialogCategoryOpen] = useState(false);
  const [groupToEdit, setGroupToEdit] = useState(null);

  // Novo estado para controlar a abertura do modal de edição/criação
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  // Estado para modal de exclusão
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteProduct, setDeleteProduct] = useState(null);

  const [showExcelImport, setShowExcelImport] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        search: appliedFilters.search || '',
        filterCategory: appliedFilters.filterCategories || [],
        filterColor: appliedFilters.filterColors || [],
        filterSize: appliedFilters.filterSizes || [],
        page: page + 1,
        limit: rowsPerPage,
      };
      const res = await ProductService.getProducts(params);
      setProducts(res);
      setTotalCount(res.totalCount);
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [appliedFilters, page, rowsPerPage]);

  const fetchStockGroupsData = async () => {
    try {
      const stockGroups = await StockService.getStockGroup();
      setStockGroupsData(stockGroups);
    } catch (error) {
      console.error('Erro ao buscar StockGroups:', error);
    }
  };

  useEffect(() => {
    fetchStockGroupsData();
  }, []);

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = products.map((prod) => prod.id);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
      setSelectedStockGroup(null);
    }
  };

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];
    if (selectedIndex === -1) newSelected = [...selected, id];
    else newSelected = selected.filter((sid) => sid !== id);
    setSelected(newSelected);
  };

  const isSelected = (id) => selected.includes(id);

  const sortedProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      let aVal = a[orderBy];
      let bVal = b[orderBy];
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [products, order, orderBy]);

  const paginatedProducts = useMemo(() => {
    return sortedProducts.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [sortedProducts, page, rowsPerPage]);

  const allSelectedCurrentPage = paginatedProducts.length > 0 && paginatedProducts.every((prod) => selected.includes(prod.id));

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const applyFilters = () => {
    setAppliedFilters({
      search: searchQuery,
      filterCategories,
      filterColors,
      filterSizes,
    });
  };

  const handleProductSave = async (updatedProduct) => {
    try {
      const product = { 
        ...updatedProduct,
        price: parseFloat(updatedProduct.price),
        discount: parseFloat(updatedProduct.discount),
        weight: parseFloat(updatedProduct.weight),
        width: parseFloat(updatedProduct.width),
        height: parseFloat(updatedProduct.height),
        depth: parseFloat(updatedProduct.depth),
        compare_at_price: parseFloat(updatedProduct.compare_at_price),
      };
      await ProductService.saveProduct(product);
      setModalOpen(false);
      setEditProduct(null);
      fetchProducts();
      toast.success("Salvo com sucesso");
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      toast.error("Erro ao salvar produto");
    }
  };

    // Handlers para a exclusão
    const handleDeleteClick = (e, comp) => {
      e.stopPropagation();
      setDeleteProduct(comp);
      setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
      try {
        await ProductService.deleteProduct(deleteProduct.id);
        setDeleteModalOpen(false);
        setDeleteProduct(null);
        fetchProducts();
        toast.success("Excluído com sucesso");
      } catch (error) {
        toast.error("Erro ao deletar produto");
      }
    };
  
    const handleDeleteCancel = () => {
      setDeleteModalOpen(false);
      setDeleteProduct(null);
    };
  
  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            setEditProduct(null);
            setModalOpen(true);
          }}
        >
          Novo Produto
        </Button>

        <Button
          variant="outlined"
          color="primary"
          onClick={() => setShowExcelImport(true)}
        >
          Importar/Exportar Excel
        </Button>
      </Box>

      <ExcelImportDialog
        open={showExcelImport}
        onClose={() => setShowExcelImport(false)}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
        <TextField
          label="Pesquisar por SKU, Título ou Categoria"
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          fullWidth
        />
        <Autocomplete
          freeSolo
          options={distinctValues(stockGroupsData, 'category')}
          value={filterCategories}
          onChange={(e, newValue) => setFilterCategories(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />)
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Categoria" variant="outlined" />}
          style={{ width: 250 }}
        />
        <Autocomplete
          freeSolo
          options={distinctValues(stockGroupsData, 'color')}
          value={filterColors}
          onChange={(e, newValue) => setFilterColors(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />)
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Cor" variant="outlined" />}
          style={{ width: 250 }}
        />
        <Autocomplete
          freeSolo
          options={distinctValues(stockGroupsData, 'size')}
          value={filterSizes}
          onChange={(e, newValue) => setFilterSizes(newValue)}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => <Chip key={option} variant="outlined" label={option} {...getTagProps({ index })} />)
          }
          renderInput={(params) => <TextField {...params} label="Filtrar por Tamanho" variant="outlined" />}
          style={{ width: 250 }}
        />
        <IconButton color="primary" onClick={applyFilters}>
          <SearchOutlined />
        </IconButton>
      </Stack>
      
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button variant="contained" onClick={() => setModalAgruparAberta(true)} disabled={selected.length === 0}>
          Agrupar Produtos Selecionados
        </Button>
        {selected.length > 0 && (
          <Chip
            label={`Selecionados: ${selected.length}`}
            onDelete={() => setSelected([])}
            deleteIcon={<CloseCircleFilled />}
            color="primary"
            variant="outlined"
          />
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table aria-labelledby="products-list">
          <TableHeader
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            rowCount={paginatedProducts.length}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            allSelected={allSelectedCurrentPage}
          />
          <TableBody>
            {paginatedProducts.map((prod, index) => {
              const isItemSelected = isSelected(prod.id);
              const labelId = `checkbox-${index}`;
              return (
                <TableRow
                  hover
                  key={prod.id}
                  role="checkbox"
                  aria-checked={isItemSelected}
                  selected={isItemSelected}
                  onClick={(e) => handleClick(e, prod.id)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      inputProps={{ 'aria-labelledby': labelId }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClick(e, prod.id);
                      }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    {prod?.images[0]?.url ? (
                      <Box component="img" src={prod.images[0].url} alt={prod.images[0].url} sx={{ width: 50, height: 50, objectFit: "cover" }} />
                    ) : (
                      <Typography variant="caption" color="textSecondary">
                        Sem Imagem
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell component="th" id={labelId} scope="row">
                    <Typography>{prod.sku}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography noWrap>{prod.title}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={prod.status === 'active' ? 'Ativo' : 'Rascunho'} variant="outlined" />
                  </TableCell>
                  <TableCell align="right">
                    <Typography>{prod.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Typography>
                  </TableCell>
                  <TableCell>
                    {prod.categories && prod.categories.length > 0 ? (
                      prod.categories.map((cat) => (
                        <Chip key={cat.id} label={cat.name} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))
                    ) : (
                      <Typography variant="body2">Sem categoria</Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditProduct(prod);
                        setModalOpen(true);
                      }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClick(e, prod)
                      }}
                      sx={{ color: "red" }}
                    >
                      <DeleteFilled fontSize="small" />
                    </IconButton>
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
      
      <StockGroupSelectorModal
        open={modalAgruparAberta}
        onClose={() => setModalAgruparAberta(false)}
        onSelect={(sg) => setSelectedStockGroup(sg)}
      />
      {dialogCategoryOpen && groupToEdit && (
        <DialogCategoryEdit
          open={dialogCategoryOpen}
          isEditing={true}
          currentGroup={groupToEdit}
          setCurrentGroup={setGroupToEdit}
          onClose={() => setDialogCategoryOpen(false)}
          handleSave={() => {
            // Lógica para salvar edição de categoria
          }}
        />
      )}

      {/* Modal de edição/criação de produto */}
      {modalOpen && (
        <ProductEditDialog
          open={modalOpen}
          product={editProduct}
          onClose={() => setModalOpen(false)}
          onSave={handleProductSave}
        />
      )}

      {/* Modal de confirmação para exclusão */}
      {deleteModalOpen && (
        <DeleteConfirmDialog
          open={deleteModalOpen}
          name={deleteProduct.title}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </Box>
  );
}

ProductsList.propTypes = {};

export { ProductsList };
