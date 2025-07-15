import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  IconButton,
  Typography,
  styled,
  Tooltip,
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import CDNService from 'services/CDNService';

const SlotContainer = styled('div')(({ theme }) => ({
  width: 180,
  height: 180,
  border: '2px dashed #ccc',
  borderRadius: 8,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  marginRight: theme.spacing(2),
  marginBottom: theme.spacing(2),
  overflow: 'hidden',
  '&:hover': {
    borderColor: theme.palette.primary.main,
  },
}));

const ImagePreview = styled('img')({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
});

function ImagesEditor({ onChange, initialImages = [] }) {
  const [slots, setSlots] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Inicializa os slots apenas uma vez
  useEffect(() => {
    if (!isInitialized && initialImages.length > 0) {
      // Cria slots para cada imagem existente
      const imageSlots = initialImages.map(img => ({
        ...img,
        file: null, // Não temos o arquivo original, apenas a URL
      }));
      
      // Adiciona um slot vazio no final
      setSlots([...imageSlots, { file: null, url: '', alt_text: '' }]);
      setIsInitialized(true);
    } else if (!isInitialized && initialImages.length === 0) {
      // Se não houver imagens, cria um slot vazio
      setSlots([{ file: null, url: '', alt_text: '' }]);
      setIsInitialized(true);
    }
  }, [initialImages, isInitialized]);

  // Notifica as mudanças
  useEffect(() => {
    if (!isInitialized) return;
    
    // Filtra apenas os slots com URL válida
    const validImages = slots.filter(slot => slot.url && slot.url.trim() !== '');
    onChange(validImages);
  }, [slots, onChange, isInitialized]);

  const handleSelectFile = useCallback((index) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = false;
    input.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (file) {
        await handleFileUpload(file, index);
      }
    };
    input.click();
  }, []);

  const handleFileUpload = useCallback(async (file, index) => {
    try {
      const res = await CDNService.uploadImage(file);
      if (!res?.objectURL) {
        throw new Error('URL da imagem não retornada');
      }

      setSlots(prev => {
        const newSlots = [...prev];
        
        // Atualiza o slot com a nova imagem
        newSlots[index] = {
          file,
          url: res.objectURL,
          alt_text: file.name || '',
        };
        
        // Adiciona novo slot vazio se for o último
        if (index === newSlots.length - 1) {
          newSlots.push({ file: null, url: '', alt_text: '' });
        }
        
        return newSlots;
      });
    } catch (error) {
      console.error("Erro no upload da imagem:", error);
    }
  }, []);

  const handleRemoveImage = useCallback((index) => {
    setSlots(prev => {
      const newSlots = [...prev];
      
      // Se for o único slot, apenas limpa
      if (newSlots.length === 1) {
        return [{ file: null, url: '', alt_text: '' }];
      }
      
      // Remove o slot específico
      newSlots.splice(index, 1);
      
      // Garante que sempre tenha um slot vazio no final
      if (newSlots[newSlots.length - 1].url) {
        newSlots.push({ file: null, url: '', alt_text: '' });
      }
      
      return newSlots;
    });
  }, []);

  return (
    <Box>
      <Typography variant="subtitle1" gutterBottom>
        Fotos
      </Typography>
      <Box display="flex" flexWrap="wrap">
        {slots.map((slot, index) => (
          <SlotContainer key={`slot-${index}-${slot.url || 'empty'}`}>
            {slot.url ? (
              <>
                <ImagePreview 
                  src={slot.url} 
                  alt={slot.alt_text || `Imagem do produto ${index + 1}`}
                  onError={(e) => {
                    console.error(`Erro ao carregar imagem: ${slot.url}`);
                    e.target.src = '/img/image-placeholder.png';
                  }}
                />
                <Tooltip title="Remover imagem">
                  <IconButton
                    size="small"
                    sx={{ 
                      position: 'absolute', 
                      top: 4, 
                      right: 4, 
                      bgcolor: 'background.paper',
                      '&:hover': {
                        bgcolor: 'error.light',
                      }
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage(index);
                    }}
                  >
                    <Delete fontSize="small" color="error" />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Tooltip title="Adicionar imagem">
                <IconButton
                  onClick={() => handleSelectFile(index)}
                  sx={{ 
                    color: 'primary.main',
                    '&:hover': {
                      bgcolor: 'primary.light',
                      color: 'primary.contrastText',
                    }
                  }}
                >
                  <Add fontSize="large" />
                </IconButton>
              </Tooltip>
            )}
          </SlotContainer>
        ))}
      </Box>
      <Typography variant="caption" color="text.secondary">
        Tamanho mínimo recomendado: 1024px • Formatos recomendados: WEBP, PNG, JPEG ou GIF
      </Typography>
    </Box>
  );
}

export default ImagesEditor;