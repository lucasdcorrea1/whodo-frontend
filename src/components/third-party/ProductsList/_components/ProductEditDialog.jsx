import React, { useState, useEffect, useCallback, useRef } from 'react';
import RichTextEditor from '../../RichTextEditor';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Divider,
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
  Typography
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
  LocalShipping as ShippingIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';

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
  const editorRef = useRef(null); // Referência para o editor

  useEffect(() => {
    CategoryService.getCategories()
      .then((data) => setCategoriesList(data))
      .catch((err) => console.error('Erro ao buscar categorias:', err));
  }, []);

  useEffect(() => {
    setEditedProduct(product || defaultProduct);
  }, [product]);

  // Função para obter o conteúdo atual do editor
  const getEditorContent = () => {
    if (editorRef.current) {
      const iframe = editorRef.current.querySelector('iframe');
      if (iframe && iframe.contentDocument && iframe.contentDocument.body) {
        return iframe.contentDocument.body.innerHTML;
      }
    }
    return editedProduct.description || '';
  };

  // Atualiza os campos básicos
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedProduct((prev) => ({ ...prev, [name]: value }));
  };

  // Atualiza os campos numéricos
  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    // Remove caracteres não numéricos e converte para número
    const numericValue = value ? parseFloat(value.replace(/[^0-9.,]/g, '').replace(',', '.')) : 0;
    setEditedProduct((prev) => ({ ...prev, [name]: numericValue }));
  };

  // Atualiza os campos do SEO
  const handleSeoChange = (e) => {
    const { name, value } = e.target;
    setEditedProduct((prev) => ({
      ...prev,
      seo: { ...prev.seo, [name]: value },
    }));
  };

  // Atualiza a descrição
  const handleDescriptionChange = (value) => {
    setEditedProduct((prev) => ({ ...prev, description: value }));
  };

  const handleCategoriesChange = (event, newValue) => {
    setEditedProduct((prev) => ({ ...prev, categories: newValue }));
  };

  // Callback para atualizar as imagens via ImagesEditor
  const handleImagesChange = useCallback((updatedImages) => {
    setEditedProduct((prev) => ({ ...prev, images: updatedImages }));
  }, []);

  // Atualiza o status (select)
  const handleStatusChange = (e) => {
    setEditedProduct((prev) => ({ ...prev, status: e.target.value }));
  };

  const handleSave = () => {
    // Atualiza a descrição com o conteúdo atual do editor
    const updatedProduct = {
      ...editedProduct,
      description: getEditorContent()
    };
    
    onSave(updatedProduct);
  };

  // Função para formatar valores monetários
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  // Função para formatar dimensões
  const formatDimension = (value, unit) => {
    return `${value} ${unit}`;
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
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
        {/* Seção: Informações Básicas */}
        <Section title="Informações Básicas" icon={TitleIcon}>
          <Grid container spacing={3}>
            {/* Status e Tipo de Produto na mesma linha */}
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
                <InputLabel>Tipo de Produto</InputLabel>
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
            
            {/* Título do produto */}
            <Grid item xs={12}>
              <TextField
                label="Título"
                name="title"
                value={editedProduct.title || ''}
                onChange={handleChange}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                color="primary"
              />
            </Grid>
            
            {/* Marca/Fornecedor */}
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
            
            {/* Códigos (SKU e Barcode) */}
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

        {/* Nova seção: Descrição do Produto */}
        <Section title="Descrição do Produto" icon={DescriptionIcon}>
          <Grid container>
            <Grid item xs={12}>
              <Box 
                ref={editorRef}
                sx={{ 
                  height: 250, 
                  overflow: 'auto',
                  // Estilo para esconder os botões do RichTextEditor
                  '& .MuiPaper-root > .MuiBox-root:last-child': {
                    display: 'none'
                  },
                  // Ajuste de altura para compensar a remoção dos botões
                  '& iframe': {
                    height: 'calc(100% - 48px) !important'
                  }
                }}
              >
                <RichTextEditor
                  value={editedProduct.description || ''}
                  onChange={handleDescriptionChange}
                />
              </Box>
            </Grid>
          </Grid>
        </Section>

        {/* Seção: Preço */}
        <Section title="Preço" icon={PriceIcon}>
          <Grid container spacing={2}>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Preço"
                name="price"
                value={editedProduct.price}
                onChange={handleNumberChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PriceIcon color="primary" />
                    </InputAdornment>
                  ),
                  inputProps: {
                    inputMode: 'decimal',
                    pattern: '[0-9]*[.,]?[0-9]*'
                  }
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
                onBlur={(e) => {
                  // Formata visualmente ao sair do campo
                  e.target.value = formatCurrency(editedProduct.price);
                }}
                onFocus={(e) => {
                  // Mostra o valor numérico ao focar
                  e.target.value = editedProduct.price;
                }}
              />
            </Grid>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Desconto"
                name="discount"
                value={editedProduct.discount}
                onChange={handleNumberChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <DiscountIcon color="primary" />
                    </InputAdornment>
                  ),
                  inputProps: {
                    inputMode: 'decimal',
                    pattern: '[0-9]*[.,]?[0-9]*'
                  }
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
                onBlur={(e) => {
                  e.target.value = formatCurrency(editedProduct.discount);
                }}
                onFocus={(e) => {
                  e.target.value = editedProduct.discount;
                }}
              />
            </Grid>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Preço Comparativo"
                name="compare_at_price"
                value={editedProduct.compare_at_price}
                onChange={handleNumberChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CompareIcon color="primary" />
                    </InputAdornment>
                  ),
                  inputProps: {
                    inputMode: 'decimal',
                    pattern: '[0-9]*[.,]?[0-9]*'
                  }
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
                onBlur={(e) => {
                  e.target.value = formatCurrency(editedProduct.compare_at_price);
                }}
                onFocus={(e) => {
                  e.target.value = editedProduct.compare_at_price;
                }}
              />
            </Grid>
          </Grid>
        </Section>

        {/* Seção: Dimensões */}
        <Section title="Dimensões" icon={ScaleIcon}>
          <Grid container spacing={2}>
            <Grid item xs={3}>
              <TextField
                label="Peso"
                name="weight"
                value={editedProduct.weight}
                onChange={handleNumberChange}
                fullWidth
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <ScaleIcon color="primary" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      kg
                    </InputAdornment>
                  ),
                  inputProps: {
                    inputMode: 'decimal',
                    pattern: '[0-9]*[.,]?[0-9]*'
                  }
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
                onBlur={(e) => {
                  e.target.value = formatDimension(editedProduct.weight, 'kg');
                }}
                onFocus={(e) => {
                  e.target.value = editedProduct.weight;
                }}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                label="Largura"
                name="width"
                value={editedProduct.width}
                onChange={handleNumberChange}
                fullWidth
                size="small"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      cm
                    </InputAdornment>
                  ),
                  inputProps: {
                    inputMode: 'decimal',
                    pattern: '[0-9]*[.,]?[0-9]*'
                  }
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
                onBlur={(e) => {
                  e.target.value = formatDimension(editedProduct.width, 'cm');
                }}
                onFocus={(e) => {
                  e.target.value = editedProduct.width;
                }}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                label="Altura"
                name="height"
                value={editedProduct.height}
                onChange={handleNumberChange}
                fullWidth
                size="small"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      cm
                    </InputAdornment>
                  ),
                  inputProps: {
                    inputMode: 'decimal',
                    pattern: '[0-9]*[.,]?[0-9]*'
                  }
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
                onBlur={(e) => {
                  e.target.value = formatDimension(editedProduct.height, 'cm');
                }}
                onFocus={(e) => {
                  e.target.value = editedProduct.height;
                }}
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                label="Profundidade"
                name="depth"
                value={editedProduct.depth}
                onChange={handleNumberChange}
                fullWidth
                size="small"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      cm
                    </InputAdornment>
                  ),
                  inputProps: {
                    inputMode: 'decimal',
                    pattern: '[0-9]*[.,]?[0-9]*'
                  }
                }}
                InputLabelProps={{ shrink: true }}
                color="primary"
                onBlur={(e) => {
                  e.target.value = formatDimension(editedProduct.depth, 'cm');
                }}
                onFocus={(e) => {
                  e.target.value = editedProduct.depth;
                }}
              />
            </Grid>
          </Grid>
        </Section>

        {/* Seção: SEO */}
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

        {/* Seção: Imagens */}
        <Section title="Imagens" icon={ImageIcon}>
          <ImagesEditor
            initialImages={editedProduct.images || []}
            onChange={handleImagesChange}
          />
        </Section>
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button 
          onClick={onClose} 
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