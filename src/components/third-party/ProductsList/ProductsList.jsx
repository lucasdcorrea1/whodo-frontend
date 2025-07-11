import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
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
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import GroupSelectedProductsModal from '../../_shared/modal/StockGroupSelectorModal';
import ProductEditDialog from './_components/ProductEditDialog';
import ProductService from 'services/ProductService';
import CategoryService from 'services/CategoryService';
import { CloseCircleFilled, DeleteFilled, EditOutlined, SearchOutlined, CloseOutlined } from '@ant-design/icons';
import DeleteConfirmDialog from 'components/_shared/modal/DeleteConfirmDialog';
import { toast } from 'react-toastify';
import ExcelImportDialog from 'components/_shared/modal/ExcelImportDialog';
import { usePermissions } from 'contexts/permissions/PermissionsContext'; // Importar o hook de permissões

const extractDistinctSizes = (products) => {
  const sizes = new Set();
  products.forEach(product => {
    if (product.size) sizes.add(product.size);
  });
  return Array.from(sizes);
};

const TableHeader = ({ order, orderBy, numSelected, rowCount, onSelectAllClick, onRequestSort, allSelected }) => {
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
};

TableHeader.propTypes = {
  numSelected: PropTypes.number.isRequired,
  rowCount: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(['asc', 'desc']).isRequired,
  orderBy: PropTypes.string.isRequired,
  onRequestSort: PropTypes.func.isRequired,
  allSelected: PropTypes.bool.isRequired,
};

const ProductsList = () => {
  // Hook para verificar permissões
  const { hasPermission } = usePermissions();
  
  // Definir constantes de permissões
  const PERMISSIONS = {
    VIEW_PRODUCT: "product:view",
    EDIT_PRODUCT: "product:edit",
    PRODUCT_XLSX: "product:xlsx",
    VIEW_REPORT_PRODUCT: "product:report:view"
  };
  
  // Verificar permissões específicas
  const canEdit = hasPermission(PERMISSIONS.EDIT_PRODUCT);
  const canExport = hasPermission(PERMISSIONS.PRODUCT_XLSX);
  const canGroupProducts = hasPermission(PERMISSIONS.EDIT_PRODUCT); // Usando mesma permissão de edição

  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('sku');
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [searchQuery, setSearchQuery] = useState('');
  const [inputSearch, setInputSearch] = useState('');
  const [filterCategories, setFilterCategories] = useState([]);
  const [inputCategory, setInputCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState([]);
  const [filterSizes, setFilterSizes] = useState([]);
  const [inputSize, setInputSize] = useState('');

  const [categoriesOptions, setCategoriesOptions] = useState([]);
  const [sizesOptions, setSizesOptions] = useState([]);
  const statusOptions = ['Ativo', 'Rascunho'];

  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [showExcelImport, setShowExcelImport] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);

  const fetchCategories = async () => {
    try {
      const categories = await CategoryService.getCategories();
      setCategoriesOptions(categories);
    } catch (error) {
      toast.error('Erro ao carregar categorias');
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        search: searchQuery,
        filterCategory: filterCategories.map(cat => cat.id),
        filterStatus: filterStatus,
        filterSize: filterSizes,
        page: page + 1,
        limit: rowsPerPage,
      };
      
      const response = await ProductService.getProducts(params);
      
      if (response && Array.isArray(response)) {
        setProducts(response);
        setTotalCount(response.length);
        setSizesOptions(extractDistinctSizes(response));
      } else if (response && response.data) {
        setProducts(response.data);
        setTotalCount(response.totalCount || response.data.length);
        setSizesOptions(extractDistinctSizes(response.data));
      } else {
        setProducts([]);
        setTotalCount(0);
      }
    } catch (error) {
      setProducts([]);
      setTotalCount(0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, rowsPerPage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 0) {
        fetchProducts();
      } else {
        setPage(0);
      }
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchQuery, filterCategories, filterStatus, filterSizes]);

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = products.map((prod) => prod.id);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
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
    return [...products].sort((a, b) => {
      const calculateMatchScore = (product) => {
        let score = 0;
        
        if (searchQuery) {
          const searchLower = searchQuery.toLowerCase();
          const inTitle = product.title.toLowerCase().includes(searchLower);
          const inSku = product.sku.toLowerCase().includes(searchLower);
          const inDescription = product.description?.toLowerCase().includes(searchLower);
          
          if (inTitle) score += 3;
          if (inSku) score += 2;
          if (inDescription) score += 1;
        }
        
        if (filterCategories.length > 0) {
          const categoryIds = filterCategories.map(c => c.id);
          const matches = product.categories?.filter(cat => 
            categoryIds.includes(cat.id)
          ).length || 0;
          score += matches * 2;
        }
        
        if (filterStatus.length > 0) {
          const statusText = product.status === 'active' ? 'Ativo' : 'Rascunho';
          if (filterStatus.includes(statusText)) score += 2;
        }
        
        if (filterSizes.length > 0 && product.size) {
          if (filterSizes.includes(product.size)) score += 2;
        }
        
        return score;
      };
      
      const scoreA = calculateMatchScore(a);
      const scoreB = calculateMatchScore(b);
      
      if (scoreB > scoreA) return 1;
      if (scoreB < scoreA) return -1;
      
      let aVal = a[orderBy];
      let bVal = b[orderBy];
      
      if (orderBy === 'categories') {
        aVal = a.categories?.[0]?.name || '';
        bVal = b.categories?.[0]?.name || '';
      }
      
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      
      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }, [products, order, orderBy, searchQuery, filterCategories, filterStatus, filterSizes]);

  const paginatedProducts = useMemo(() => {
    const startIndex = page * rowsPerPage;
    return sortedProducts.slice(startIndex, startIndex + rowsPerPage);
  }, [sortedProducts, page, rowsPerPage]);

  const allSelectedCurrentPage = paginatedProducts.length > 0 && 
    paginatedProducts.every((prod) => selected.includes(prod.id));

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

  const handleProductSave = async (updatedProduct) => {
    try {
      await ProductService.saveProduct(updatedProduct);
      fetchProducts();
      toast.success("Produto salvo com sucesso");
    } catch (error) {
      toast.error("Erro ao salvar produto");
    }
  };

  const handleDeleteClick = (product) => {
    setDeleteProduct(product);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await ProductService.deleteProduct(deleteProduct.id);
      fetchProducts();
      toast.success("Produto excluído com sucesso");
    } catch (error) {
      toast.error("Erro ao excluir produto");
    } finally {
      setDeleteModalOpen(false);
    }
  };

  const selectedProducts = useMemo(() => {
    return products.filter(product => selected.includes(product.id));
  }, [selected, products]);

  // Funções para manipulação dos filtros
  const removeCategoryFilter = (category) => {
    setFilterCategories(filterCategories.filter(c => c.id !== category.id));
  };

  const removeStatusFilter = (status) => {
    setFilterStatus(filterStatus.filter(s => s !== status));
  };

  const removeSizeFilter = (size) => {
    setFilterSizes(filterSizes.filter(s => s !== size));
  };

  const clearAllFilters = () => {
    setFilterCategories([]);
    setFilterStatus([]);
    setFilterSizes([]);
    setSearchQuery('');
    setInputSearch('');
  };

  // Verifica se há filtros ativos
  const hasActiveFilters = filterCategories.length > 0 || 
                          filterStatus.length > 0 || 
                          filterSizes.length > 0 || 
                          searchQuery.length > 0;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        {/* Botão Novo Produto - visível apenas com permissão EDIT_PRODUCT */}
        {canEdit && (
          <Button variant="contained" onClick={() => {
            setEditProduct(null);
            setModalOpen(true);
          }}>
            Novo Produto
          </Button>
        )}
        
        {/* Botão Importar/Exportar Excel - visível apenas com permissão PRODUCT_XLSX */}
        {canExport && (
          <Button variant="outlined" onClick={() => setShowExcelImport(true)}>
            Importar/Exportar Excel
          </Button>
        )}
      </Box>

      {/* Modal de importação/exportação - visível apenas com permissão PRODUCT_XLSX */}
      {canExport && (
        <ExcelImportDialog
          open={showExcelImport}
          onClose={() => setShowExcelImport(false)}
        />
      )}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2} alignItems="center">
        <TextField
          label="Pesquisar por SKU, título ou descrição"
          variant="outlined"
          value={inputSearch}
          onChange={(e) => setInputSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && inputSearch.trim()) {
              setSearchQuery(inputSearch.trim());
              setInputSearch('');
            }
          }}
          fullWidth
        />
        
        <Autocomplete
          multiple
          options={categoriesOptions}
          getOptionLabel={(option) => option.name}
          value={filterCategories}
          inputValue={inputCategory}
          onInputChange={(e, newValue) => setInputCategory(newValue)}
          onChange={(e, newValue) => {
            setFilterCategories(newValue);
            setInputCategory('');
          }}
          renderInput={(params) => (
            <TextField 
              {...params} 
              label="Categorias" 
              variant="outlined" 
              placeholder={filterCategories.length === 0 ? "Selecione..." : ""}
            />
          )}
          style={{ minWidth: 200 }}
          filterSelectedOptions
        />
        
        <FormControl variant="outlined" style={{ minWidth: 200 }}>
          <InputLabel>Status</InputLabel>
          <Select
            multiple
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            label="Status"
            renderValue={() => ""} // Campo sempre vazio
          >
            {statusOptions.map((status) => (
              <MenuItem key={status} value={status}>
                <Checkbox checked={filterStatus.includes(status)} />
                {status}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        
        <Button 
          variant="contained" 
          onClick={() => {
            if (inputSearch.trim()) {
              setSearchQuery(inputSearch.trim());
              setInputSearch('');
            }
          }}
          sx={{ height: 56 }}
        >
          <SearchOutlined />
        </Button>
      </Stack>
      
      {/* Área de tags de filtro - onde os itens selecionados devem aparecer */}
      {hasActiveFilters && (
        <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="subtitle1" color="textSecondary">
              Filtros aplicados:
            </Typography>
            <Button 
              size="small" 
              onClick={clearAllFilters}
              startIcon={<CloseOutlined />}
              color="error"
            >
              Limpar todos
            </Button>
          </Box>
          
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {searchQuery && (
              <Chip
                label={`Pesquisa: "${searchQuery}"`}
                onDelete={() => setSearchQuery('')}
                color="primary"
                sx={{ mb: 1 }}
              />
            )}
            
            {filterCategories.map(category => (
              <Chip
                key={category.id}
                label={`Categoria: ${category.name}`}
                onDelete={() => removeCategoryFilter(category)}
                color="primary"
                sx={{ mb: 1 }}
              />
            ))}
            
            {filterStatus.map(status => (
              <Chip
                key={status}
                label={`Status: ${status}`}
                onDelete={() => removeStatusFilter(status)}
                color="primary"
                sx={{ mb: 1 }}
              />
            ))}
            
            {filterSizes.map(size => (
              <Chip
                key={size}
                label={`Tamanho: ${size}`}
                onDelete={() => removeSizeFilter(size)}
                color="primary"
                sx={{ mb: 1 }}
              />
            ))}
          </Stack>
        </Box>
      )}
      
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        {/* Botão Agrupar Produtos - visível apenas com permissão EDIT_PRODUCT */}
        {canGroupProducts && (
          <Button 
            variant="contained" 
            onClick={() => setShowGroupModal(true)} 
            disabled={selected.length === 0}
            sx={{ minWidth: 250 }}
          >
            Agrupar Produtos Selecionados
          </Button>
        )}
        
        {selected.length > 0 && (
          <Chip
            label={`Selecionados: ${selected.length}`}
            onDelete={() => setSelected([])}
            deleteIcon={<CloseCircleFilled />}
            color="primary"
            variant="outlined"
            sx={{ fontSize: '1rem', padding: '0.5rem' }}
          />
        )}
      </Box>

      <TableContainer component={Paper} sx={{ minHeight: 400 }}>
        <Table>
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
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <CircularProgress size={24} />
                  <Typography variant="body1">Carregando produtos...</Typography>
                </TableCell>
              </TableRow>
            ) : paginatedProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  <Typography variant="body1">Nenhum produto encontrado</Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedProducts.map((product) => {
                const isItemSelected = isSelected(product.id);
                return (
                  <TableRow
                    hover
                    key={product.id}
                    selected={isItemSelected}
                    onClick={(e) => handleClick(e, product.id)}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isItemSelected}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClick(e, product.id);
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      {product?.images?.[0]?.url ? (
                        <Box 
                          component="img" 
                          src={product.images[0].url} 
                          sx={{ 
                            width: 50, 
                            height: 50, 
                            objectFit: "cover",
                            borderRadius: 1
                          }} 
                          alt={product.title}
                        />
                      ) : (
                        <Box 
                          sx={{ 
                            width: 50, 
                            height: 50, 
                            bgcolor: 'grey.200',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: 1
                          }}
                        >
                          <Typography variant="caption" color="textSecondary">
                            Sem imagem
                          </Typography>
                        </Box>
                      )}
                    </TableCell>
                    <TableCell>{product.sku}</TableCell>
                    <TableCell>{product.title}</TableCell>
                    <TableCell align="center">
                      <Chip 
                        label={product.status === 'active' ? 'Ativo' : 'Rascunho'} 
                        sx={{
                          backgroundColor: product.status === 'active' ? '#4CAF50' : '#FF9800',
                          color: 'white',
                          fontWeight: 'bold'
                        }}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {product.price?.toLocaleString('pt-BR', { 
                        style: 'currency', 
                        currency: 'BRL' 
                      })}
                    </TableCell>
                    <TableCell>
                      {product.categories?.length > 0 ? (
                        product.categories.map((cat) => (
                          <Chip 
                            key={cat.id} 
                            label={cat.name} 
                            size="small" 
                            sx={{ 
                              mr: 0.5, 
                              mb: 0.5,
                              backgroundColor: '#e0f7fa',
                              color: '#006064'
                            }} 
                          />
                        ))
                      ) : (
                        <Typography variant="body2" color="textSecondary">
                          Sem categoria
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      {/* Botões de ação - visíveis apenas com permissão EDIT_PRODUCT */}
                      {canEdit && (
                        <>
                          <IconButton 
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditProduct(product);
                              setModalOpen(true);
                            }}
                            color="primary"
                          >
                            <EditOutlined />
                          </IconButton>
                          <IconButton 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteClick(product);
                            }} 
                            sx={{ color: '#f44336' }}
                          >
                            <DeleteFilled />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[10, 20, 50]}
        component="div"
        count={totalCount}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Itens por página:"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} de ${count}`}
      />
      
      {/* Modal de agrupamento - visível apenas com permissão EDIT_PRODUCT */}
      {canGroupProducts && (
        <GroupSelectedProductsModal
          open={showGroupModal}
          onClose={() => setShowGroupModal(false)}
          products={selectedProducts}
        />
      )}

      {/* Modal de edição - visível apenas com permissão EDIT_PRODUCT */}
      {canEdit && (
        <ProductEditDialog
          open={modalOpen}
          product={editProduct}
          onClose={() => setModalOpen(false)}
          onSave={handleProductSave}
        />
      )}

      {/* Modal de confirmação de exclusão - visível apenas com permissão EDIT_PRODUCT */}
      {canEdit && (
        <DeleteConfirmDialog
          open={deleteModalOpen}
          name={deleteProduct?.title || ''}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteModalOpen(false)}
        />
      )}
    </Box>
  );
};

export default ProductsList;