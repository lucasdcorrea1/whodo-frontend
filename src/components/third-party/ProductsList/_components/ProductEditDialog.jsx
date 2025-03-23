import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Divider,
  Autocomplete,
  Chip,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import CategoryService from 'services/CategoryService';
import ImagesEditor from './ImagesEditor';
import ReactMde from 'react-mde';
import ReactMarkdown from 'react-markdown';
import "react-mde/lib/styles/css/react-mde-all.css";

function ProductEditDialog({ open, product, onClose, onSave }) {
  const defaultProduct = {
    title: '',
    description: '', // campo para descrição em Markdown
    product_type: 'fisical',
    vendor: '',
    status: 'active',
    sku: '',
    barcode: '',
    price: '',
    discount: '',
    compare_at_price: '',
    weight: '',
    width: '',
    height: '',
    depth: '',
    published_at: '',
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
  const [selectedTab, setSelectedTab] = useState('write'); // para react-mde

  useEffect(() => {
    CategoryService.getCategories()
      .then((data) => setCategoriesList(data))
      .catch((err) => console.error('Erro ao buscar categorias:', err));
  }, []);

  useEffect(() => {
    setEditedProduct(product || defaultProduct);
  }, [product]);

  // Atualiza os campos básicos
  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedProduct((prev) => ({ ...prev, [name]: value }));
  };

  // Atualiza os campos do SEO
  const handleSeoChange = (e) => {
    const { name, value } = e.target;
    setEditedProduct((prev) => ({
      ...prev,
      seo: { ...prev.seo, [name]: value },
    }));
  };

  // Atualiza a descrição (Markdown)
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
    onSave(editedProduct);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{product ? 'Editar Produto' : 'Criar Produto'}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3}>

          {/* Dados Básicos */}
          <Divider>Dados Básicos</Divider>
          <Grid container spacing={2} display="flex" justifyContent="flex-start">
            <Grid item xs={12} sm={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={editedProduct.status}
                  label="Status"
                  onChange={handleStatusChange}
                >
                  <MenuItem value="active">Ativo</MenuItem>
                  <MenuItem value="draft">Rascunho</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Título"
                name="title"
                value={editedProduct.title || ''}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              {/* Editor Markdown para descrição */}
              <ReactMde
                value={editedProduct.description || ''}
                onChange={handleDescriptionChange}
                selectedTab={selectedTab}
                onTabChange={setSelectedTab}
                generateMarkdownPreview={(markdown) =>
                  Promise.resolve(<ReactMarkdown>{markdown}</ReactMarkdown>)
                }
              />
            </Grid>
          </Grid>

          <Divider>Códigos</Divider>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={6}>
              <TextField
                label="SKU"
                name="sku"
                value={editedProduct.sku || ''}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={6} sm={6}>
              <TextField
                label="Código de Barras"
                name="barcode"
                value={editedProduct.barcode || ''}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>

          <Divider>Preço</Divider>
          <Grid container spacing={2}>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Preço"
                name="price"
                type="number"
                value={editedProduct.price}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Desconto"
                name="discount"
                type="number"
                value={editedProduct.discount}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={4} sm={4}>
              <TextField
                label="Preço Comparativo"
                name="compare_at_price"
                type="number"
                value={editedProduct.compare_at_price}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>

          <Divider>Tamanho</Divider>
          <Grid container spacing={2}>
            <Grid item xs={3}>
              <TextField
                label="Peso"
                name="weight"
                type="number"
                value={editedProduct.weight}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                label="Largura"
                name="width"
                type="number"
                value={editedProduct.width}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                label="Altura"
                name="height"
                type="number"
                value={editedProduct.height}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={3}>
              <TextField
                label="Profundidade"
                name="depth"
                type="number"
                value={editedProduct.depth}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>

          <Divider>Outros</Divider>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Marca"
                name="vendor"
                value={editedProduct.vendor || ''}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={8}>
              <TextField
                label="Data de Publicação"
                name="published_at"
                value={editedProduct.published_at || ''}
                onChange={handleChange}
                fullWidth
                size="small"
                helperText="YYYY-MM-DDTHH:mm:ssZ"
              />
            </Grid>
          </Grid>

          {/* SEO */}
          <Divider>SEO</Divider>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Meta Title"
                name="meta_title"
                value={editedProduct.seo?.meta_title || ''}
                onChange={handleSeoChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Meta Description"
                name="meta_description"
                value={editedProduct.seo?.meta_description || ''}
                onChange={handleSeoChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Slug"
                name="slug"
                value={editedProduct.seo?.slug || ''}
                onChange={handleSeoChange}
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>

          {/* Categorias */}
          <Divider>Categorias</Divider>
          <Autocomplete
            multiple
            options={categoriesList}
            getOptionLabel={(option) => option.name || ''}
            value={editedProduct.categories || []}
            onChange={handleCategoriesChange}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip key={option.id} label={option.name} {...getTagProps({ index })} />
              ))
            }
            renderInput={(params) => (
              <TextField {...params} label="Selecione as Categorias" placeholder="Categorias" size="small" />
            )}
          />

          {/* Imagens */}
          <Divider>Imagens</Divider>
          <ImagesEditor
            initialImages={editedProduct.images || []}
            onChange={handleImagesChange}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Cancelar
        </Button>
        <Button onClick={handleSave} variant="contained">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ProductEditDialog;
