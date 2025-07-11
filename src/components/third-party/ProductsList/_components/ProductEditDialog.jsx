// src/components/ProductEditDialog.js
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import RichTextEditor from '../../RichTextEditor';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Autocomplete,
  Chip,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  Box,
  InputAdornment,
  Typography,
  FormHelperText
} from '@mui/material';
import CategoryService from 'services/CategoryService';
import ImagesEditor from './ImagesEditor';
import {
  Title as TitleIcon,
  Inventory as InventoryIcon,
  Search as SeoIcon,
  Image as ImageIcon,
  AttachMoney as PriceIcon,
  Scale as ScaleIcon,
  Code as BarcodeIcon,
  Discount as DiscountIcon,
  CompareArrows as CompareIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  Category as CategoryIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import { currencyFormatter, dimensionFormatter } from 'utils/formatters';

function Section({ title, icon, children }) {
  const IconComponent = icon;
  return (
    <Paper variant="outlined" sx={{
      p: 3,
      mb: 3,
      borderRadius: 3,
      borderLeft: '4px solid',
      borderLeftColor: 'primary.main',
    }}>
      <Typography variant="h6" sx={{ 
        fontWeight: 700, 
        mb: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        color: 'primary.main'
      }}>
        {icon && <IconComponent color="primary" fontSize="small" />}
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

function ProductEditDialog({ open, product, onClose, onSave }) {
  const defaultProduct = {
    title: '',
    description: '',
    product_type: 'fisical',
    vendor: '',
    status: 'active',
    sku: '',
    barcode: '',
    price: 0,
    discount: 0,
    compare_at_price: 0,
    weight: 0,
    width: 0,
    height: 0,
    depth: 0,
    published_at: new Date().toISOString(),
    seo: {
      meta_title: '',
      meta_description: '',
      slug: '',
    },
    images: [{ url: '', alt_text: '', sort_order: 1 }],
    categories: [],
    tags: [],
  };

  const [editedProduct, setEditedProduct] = useState(product || defaultProduct);
  const [categoriesList, setCategoriesList] = useState([]);
  const [resetEditor, setResetEditor] = useState(0);
  const [validationErrors, setValidationErrors] = useState({});
  const editorRef = useRef(null);

  const formattedValues = useMemo(() => ({
    price: currencyFormatter.format(editedProduct.price),
    discount: currencyFormatter.format(editedProduct.discount),
    compare_at_price: currencyFormatter.format(editedProduct.compare_at_price),
    weight: dimensionFormatter.format(editedProduct.weight, 'kg'),
    width: dimensionFormatter.format(editedProduct.width, 'cm'),
    height: dimensionFormatter.format(editedProduct.height, 'cm'),
    depth: dimensionFormatter.format(editedProduct.depth, 'cm')
  }), [editedProduct]);

  useEffect(() => {
    CategoryService.getCategories()
      .then((data) => setCategoriesList(data))
      .catch((err) => console.error('Erro ao buscar categorias:', err));
  }, []);

  useEffect(() => {
    setEditedProduct(product || defaultProduct);
    if (!product) {
      setResetEditor(prev => prev + 1);
    }
    setValidationErrors({});
  }, [product]);

  const handleClose = () => {
    onClose();
  };

  const handleCancel = () => {
    if (!product) {
      setEditedProduct(defaultProduct);
      setResetEditor(prev => prev + 1);
    }
    handleClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedProduct((prev) => ({ ...prev, [name]: value }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCurrencyChange = (e) => {
    const { name, value } = e.target;
    const numericValue = currencyFormatter.parse(value);
    setEditedProduct((prev) => ({ ...prev, [name]: numericValue }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleDimensionChange = (e) => {
    const { name, value } = e.target;
    const numericValue = dimensionFormatter.parse(value);
    setEditedProduct((prev) => ({ ...prev, [name]: numericValue }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSeoChange = (e) => {
    const { name, value } = e.target;
    setEditedProduct((prev) => ({
      ...prev,
      seo: { ...prev.seo, [name]: value },
    }));
  };

  const handleDescriptionChange = (value) => {
    setEditedProduct((prev) => ({ ...prev, description: value }));
  };

  const handleCategoriesChange = (event, newValue) => {
    setEditedProduct((prev) => ({ ...prev, categories: newValue }));
  };

  const handleImagesChange = useCallback((updatedImages) => {
    setEditedProduct((prev) => ({ ...prev, images: updatedImages }));
    
    if (validationErrors.images) {
      setValidationErrors(prev => ({ ...prev, images: undefined }));
    }
  }, [validationErrors]);

  const handleStatusChange = (e) => {
    setEditedProduct((prev) => ({ ...prev, status: e.target.value }));
  };

  const validateFields = useCallback(() => {
    const errors = {};
    const isPhysicalProduct = editedProduct.product_type === 'fisical';
    
    if (!editedProduct.title.trim()) {
      errors.title = 'Título é obrigatório';
    }
    
    if (editedProduct.price <= 0) {
      errors.price = 'Preço deve ser maior que zero';
    }
    
    if (editedProduct.images.length === 0 || 
        !editedProduct.images.some(img => img.url && img.url.trim() !== '')) {
      errors.images = 'Pelo menos uma imagem é obrigatória';
    }
    
    if (isPhysicalProduct) {
      if (editedProduct.weight <= 0) {
        errors.weight = 'Peso é obrigatório';
      }
      
      if (editedProduct.width <= 0) {
        errors.width = 'Largura é obrigatória';
      }
      
      if (editedProduct.height <= 0) {
        errors.height = 'Altura é obrigatória';
      }
      
      if (editedProduct.depth <= 0) {
        errors.depth = 'Profundidade é obrigatória';
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [editedProduct]);

  const handleSave = () => {
    const isValid = validateFields();
    if (!isValid) return;
    
    const updatedProduct = {
      ...editedProduct,
      description: editedProduct.description
    };
    onSave(updatedProduct);
    handleClose();
  };

  const isPhysicalProduct = editedProduct.product_type === 'fisical';

  return (
    <Dialog 
      open={open} 
      onClose={handleCancel}
      maxWidth="md" 
      fullWidth
      PaperProps={{ sx: { borderRadius: 4 } }}
    >
      <DialogTitle sx={{ 
        background: 'primary.main',
        color: 'primary.contrastText',
        fontWeight: 700,
        py: 2,
        textAlign: 'center',
        fontSize: '1.5rem'
      }}>
        {product ? 'Editar Produto' : 'Criar Produto'}
      </DialogTitle>
      
      <DialogContent dividers sx={{ py: 3 }}>
        <Section title="Informações Básicas" icon={TitleIcon}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={editedProduct.status}
                  label="Status"
                  onChange={handleStatusChange}
                  color="primary"
                >
                  <MenuItem value="active">Ativo</MenuItem>
                  <MenuItem value="draft">Rascunho</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Tipo de Produto*</InputLabel>
                <Select
                  name="product_type"
                  value={editedProduct.product_type}
                  onChange={handleChange}
                  label="Tipo de Produto"
                  color="primary"
                >
                  <MenuItem value="fisical">Físico</MenuItem>
                  <MenuItem value="digital">Virtual / Serviço</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Autocomplete
                multiple
                options={categoriesList || []}
                getOptionLabel={(option) => option.name || ''}
                value={editedProduct.categories || []}
                onChange={handleCategoriesChange}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip 
                      key={option.id} 
                      label={option.name} 
                      color="primary"
                      {...getTagProps({ index })} 
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField 
                    {...params} 
                    label="Selecione as Categorias" 
                    placeholder="Categorias" 
                    size="small" 
                    color="primary"
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <CategoryIcon color="primary" />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      )
                    }}
                  />
                )}
              />
          </Grid>
            
            <Grid item xs={12}>
              <TextField
                label="Título*"
                name="title"
                value={editedProduct.title || ''}
                onChange={handleChange}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                color="primary"
                error={!!validationErrors.title}
                helperText={validationErrors.title}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                label="Marca/Fornecedor"
                name="vendor"
                value={editedProduct.vendor || ''}
                onChange={handleChange}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
            
            <Grid item xs={12} sm={3}>
              <TextField
                label="SKU"
                name="sku"
                value={editedProduct.sku || ''}
                onChange={handleChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <InventoryIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Código de Barras"
                name="barcode"
                value={editedProduct.barcode || ''}
                onChange={handleChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BarcodeIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
          </Grid>
        </Section>

        <Section title="Descrição do Produto" icon={DescriptionIcon}>
          <Grid container>
            <Grid item xs={12}>
              <Box 
                ref={editorRef}
                sx={{ 
                  height: 250, 
                  overflow: 'auto',
                  '& .MuiPaper-root > .MuiBox-root:last-child': {
                    display: 'none'
                  },
                  '& iframe': {
                    height: 'calc(100% - 48px) !important'
                  }
                }}
              >
                <RichTextEditor
                  key={resetEditor}
                  value={editedProduct.description || ''}
                  onChange={handleDescriptionChange}
                />
              </Box>
            </Grid>
          </Grid>
        </Section>

        <Section title="Preço" icon={PriceIcon}>
          <Grid container spacing={2}>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Preço*"
                name="price"
                value={formattedValues.price}
                onChange={handleCurrencyChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PriceIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
                error={!!validationErrors.price}
                helperText={validationErrors.price}
              />
            </Grid>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Desconto"
                name="discount"
                value={formattedValues.discount}
                onChange={handleCurrencyChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <DiscountIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Preço Comparativo"
                name="compare_at_price"
                value={formattedValues.compare_at_price}
                onChange={handleCurrencyChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CompareIcon color="primary" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </Section>

        {isPhysicalProduct && (
          <Section title="Dimensões" icon={ScaleIcon}>
            <Grid container spacing={2}>
              <Grid item xs={3}>
                <TextField
                  label="Peso*"
                  name="weight"
                  value={formattedValues.weight}
                  onChange={handleDimensionChange}
                  fullWidth
                  size="small"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ScaleIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                  error={!!validationErrors.weight}
                  helperText={validationErrors.weight}
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="Largura*"
                  name="width"
                  value={formattedValues.width}
                  onChange={handleDimensionChange}
                  fullWidth
                  size="small"
                  error={!!validationErrors.width}
                  helperText={validationErrors.width}
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="Altura*"
                  name="height"
                  value={formattedValues.height}
                  onChange={handleDimensionChange}
                  fullWidth
                  size="small"
                  error={!!validationErrors.height}
                  helperText={validationErrors.height}
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="Profundidade*"
                  name="depth"
                  value={formattedValues.depth}
                  onChange={handleDimensionChange}
                  fullWidth
                  size="small"
                  error={!!validationErrors.depth}
                  helperText={validationErrors.depth}
                />
              </Grid>
            </Grid>
          </Section>
        )}

        <Section title="SEO" icon={SeoIcon}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Marca"
                name="vendor"
                value={editedProduct.vendor || ''}
                onChange={handleChange}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Meta Title"
                name="meta_title"
                value={editedProduct.seo?.meta_title || ''}
                onChange={handleSeoChange}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Meta Description"
                name="meta_description"
                value={editedProduct.seo?.meta_description || ''}
                onChange={handleSeoChange}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="Slug"
                name="slug"
                value={editedProduct.seo?.slug || ''}
                onChange={handleSeoChange}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
          </Grid>
        </Section>

        <Section title="Imagens" icon={ImageIcon}>
          <ImagesEditor
            initialImages={editedProduct.images || []}
            onChange={handleImagesChange}
          />
          {validationErrors.images && (
            <FormHelperText error sx={{ mt: 1 }}>
              {validationErrors.images}
            </FormHelperText>
          )}
        </Section>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button 
          onClick={handleCancel} 
          variant="outlined" 
          color="primary"
          startIcon={<CloseIcon color="primary" />}
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleSave} 
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ProductEditDialog;