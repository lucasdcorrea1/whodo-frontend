import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
  CircularProgress,
  Chip
} from '@mui/material';
import { keyframes } from '@mui/system';
import { toast } from 'react-toastify';
import WebsiteService from 'services/WebsiteService';

// Animações para o botão espacial
const sparkle = keyframes`
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.2); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
`;

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(138, 43, 226, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(138, 43, 226, 0); }
  100% { box-shadow: 0 0 0 0 rgba(138, 43, 226, 0); }
`;

const WebsitePageConfigDialog = ({ open, onClose, onSave, page, websiteId }) => {
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(page); // Estado local da página
  const [formData, setFormData] = useState({
    description: '',
    url: '',
    status: 'active',
    page_seo: {
      title: '',
      description: '',
      keywords: ''
    },
    json_config: {},
    page_config: null
  });

  // Atualizar página atual quando prop page muda
  useEffect(() => {
    setCurrentPage(page);
  }, [page]);

  // Resetar formulário quando o modal abre/fecha
  useEffect(() => {
    if (open) {
      const pageToUse = currentPage || page;
      if (pageToUse) {
        // Editando página existente
        setFormData({
          id: pageToUse.id,
          description: pageToUse.description || '',
          url: pageToUse.url || '',
          status: pageToUse.status || 'active',
          page_seo: {
            title: pageToUse.page_seo?.title || '',
            description: pageToUse.page_seo?.description || '',
            keywords: pageToUse.page_seo?.keywords || ''
          },
          json_config: pageToUse.json_config || {},
          page_config: pageToUse.page_config || null
        });
      } else {
        // Criando nova página
        setFormData({
          description: '',
          url: '',
          status: 'active',
          page_seo: {
            title: '',
            description: '',
            keywords: ''
          },
          json_config: '',
          page_config: null
        });
      }
    }
  }, [open, currentPage, page]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('page_seo.')) {
      const seoField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        page_seo: {
          ...prev.page_seo,
          [seoField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.description.trim()) {
      toast.error('Título é obrigatório');
      return;
    }

    if (!formData.url.trim()) {
      toast.error('URL é obrigatória');
      return;
    }

    try {
      // Chama onSave e aguarda o response
      const savedPage = await onSave(formData);
      
      // Se foi uma criação (nova página), atualiza o estado local
      if (!currentPage && savedPage) {
        setCurrentPage(savedPage);
        // Atualiza formData com o ID da página criada
        setFormData(prev => ({
          ...prev,
          id: savedPage.id,
          page_config: savedPage.page_config
        }));
        toast.success('Página criada! Agora você pode usar o Editor Visual.');
      }
      
      // Para edições, o modal pode fechar normalmente via onSave
    } catch (error) {
      console.error('Erro ao salvar página:', error);
    }
  };

  const handleOpenEditor = async () => {
    const pageToUse = currentPage || page;
    if (!pageToUse?.id) {
      toast.warning('Você precisa salvar a página primeiro antes de abrir o editor visual');
      return;
    }

    setLoading(true);
    try {
      // Primeiro, obter o token do website
      const websiteResponse = await WebsiteService.generateTokenWebsiteEdit(websiteId);
      const websiteTokenValue = websiteResponse.token;

      // Construir a URL do editor
      const editorUrl = `http://18.231.91.159:8081/brillify?url=${formData.url || 'home'}&token=${websiteTokenValue}/${websiteId}`;
      
      // Abrir em nova aba
      window.open(editorUrl, '_blank');
      
      toast.success('Editor visual aberto em nova aba!');
    } catch (error) {
      console.error('Erro ao obter token:', error);
      toast.error('Erro ao abrir editor visual');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset do estado local quando fechar
    setCurrentPage(page);
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="md" 
      fullWidth
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h5">
            {currentPage ? 'Editar Página' : 'Nova Página'}
          </Typography>
          
          {/* Botão Brillify Espacial */}
          {(currentPage?.id || page?.id) && (
            <Button
              onClick={handleOpenEditor}
              disabled={loading}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: '25px',
                padding: '12px 24px',
                position: 'relative',
                overflow: 'hidden',
                animation: `${float} 3s ease-in-out infinite`,
                '&:hover': {
                  background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                  animation: `${pulse} 2s infinite`,
                  transform: 'scale(1.05)',
                },
                '&:before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 50%)',
                  pointerEvents: 'none',
                },
                '&:after': {
                  content: '"✨"',
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  animation: `${sparkle} 2s ease-in-out infinite`,
                  fontSize: '12px',
                }
              }}
            >
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1,
                position: 'relative',
                zIndex: 1
              }}>
                {loading ? (
                  <CircularProgress size={20} sx={{ color: 'white' }} />
                ) : (
                  <>
                    <Box component="span" sx={{ fontSize: '16px' }}>🚀</Box>
                    <Typography variant="button" sx={{ fontWeight: 'bold' }}>
                      Brillify Editor
                    </Typography>
                    <Box component="span" sx={{ fontSize: '14px' }}>🌟</Box>
                  </>
                )}
              </Box>
            </Button>
          )}
        </Box>
        
        {/* Indicador de status da página */}
        {(currentPage?.id || page?.id) && (
          <Box sx={{ mt: 2 }}>
            <Chip
              label={`Página: ${formData.description || 'Sem título'}`}
              variant="outlined"
              size="small"
              sx={{
                background: 'linear-gradient(45deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
                border: '1px solid rgba(102, 126, 234, 0.3)',
                color: '#5a67d8'
              }}
            />
          </Box>
        )}
      </DialogTitle>

      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Título *"
            name="description"
            value={formData.description}
            onChange={handleChange}
            margin="normal"
            required
            placeholder="ex.: sobre nós, tabela de medidas, Perguntas frequentes"
          />

          <TextField
            fullWidth
            label="URL *"
            name="url"
            value={formData.url}
            onChange={handleChange}
            margin="normal"
            required
            placeholder="ex.: sobre, tabela-medidas, faq"
            helperText="URL amigável para a página (sem espaços ou caracteres especiais)"
          />

          <FormControl component="fieldset" sx={{ mt: 2, mb: 2 }}>
            <FormLabel component="legend">Visibilidade</FormLabel>
            <RadioGroup
              name="status"
              value={formData.status}
              onChange={handleChange}
              row
            >
              <FormControlLabel 
                value="active" 
                control={<Radio />} 
                label="Visível" 
              />
              <FormControlLabel 
                value="inactive" 
                control={<Radio />} 
                label="Oculto" 
              />
            </RadioGroup>
          </FormControl>

          <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
            SEO (Opcional)
          </Typography>

          <TextField
            fullWidth
            label="Título SEO"
            name="page_seo.title"
            value={formData.page_seo.title}
            onChange={handleChange}
            margin="normal"
            placeholder="Título para mecanismos de busca"
          />

          <TextField
            fullWidth
            label="Descrição SEO"
            name="page_seo.description"
            value={formData.page_seo.description}
            onChange={handleChange}
            margin="normal"
            multiline
            rows={3}
            placeholder="Descrição para mecanismos de busca"
          />

          <TextField
            fullWidth
            label="Palavras-chave"
            name="page_seo.keywords"
            value={formData.page_seo.keywords}
            onChange={handleChange}
            margin="normal"
            placeholder="palavra1, palavra2, palavra3"
          />

          {/* Dica sobre o editor visual */}
          {!currentPage?.id && !page?.id && (
            <Box sx={{ 
              mt: 3, 
              p: 3, 
              borderRadius: 2,
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
              border: '1px solid rgba(102, 126, 234, 0.2)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <Box sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle at 10% 20%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 90% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)',
                pointerEvents: 'none'
              }} />
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Typography variant="h6" sx={{ color: '#5a67d8', mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box component="span">🌟</Box>
                  Editor Visual Brillify
                  <Box component="span">🚀</Box>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Após criar a página, você poderá usar o botão "Brillify Editor" no topo para abrir o editor visual em uma nova aba e personalizar o layout e conteúdo da sua página.
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          color="primary"
        >
          {currentPage || page ? 'Atualizar' : 'Criar Página'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

WebsitePageConfigDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  page: PropTypes.object,
  websiteId: PropTypes.string.isRequired
};

export default WebsitePageConfigDialog;