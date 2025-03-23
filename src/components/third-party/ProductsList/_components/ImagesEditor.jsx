import React, { useState, useEffect } from 'react';
import {
  Box,
  IconButton,
  Typography,
  styled,
  Tooltip,
  Button,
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

function ImagesEditor({ onChange, initialImages = [], images }) {
  const [localSlots, setLocalSlots] = useState(() => {
    const slots = initialImages.map((img) => ({
      id: img.id,
      file: null,
      url: img.url,
      alt_text: img.alt_text || '',
    }));
    return slots.length > 0 ? [...slots, { file: null, url: '', alt_text: '' }] : [{ file: null, url: '', alt_text: '' }];
  });

  // Sempre que os slots forem atualizados, envia apenas os slots preenchidos para o componente pai.
  useEffect(() => {
    onChange(localSlots.filter((slot) => slot.url));
  }, [localSlots, onChange]);

  // Função para disparar o input de arquivo para um slot específico
  const handleSelectFile = (index) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        await handleFileChange(file, index);
      }
    };
    input.click();
  };

  // Faz upload do arquivo e atualiza o slot
  const handleFileChange = async (file, index) => {
    if (!file) return;

    try {
      const res = await CDNService.uploadImage(file);
      if (!res || !res.objectURL) {
        console.error("Resposta do upload não contém objectURL:", res);
        return;
      }
      const uploadedURL = res.objectURL;
      setLocalSlots((prevSlots) => {
        const updatedSlots = [...prevSlots];
        updatedSlots[index] = {
          file,
          url: uploadedURL,
          alt_text: file.name || "",
        };
        // Se o slot preenchido for o último, adiciona um novo slot vazio
        if (index === prevSlots.length - 1) {
          updatedSlots.push({ file: null, url: "", alt_text: "" });
        }
        console.log("Slots atualizados:", updatedSlots);
        return updatedSlots;
      });
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
    }
  };

  // Remove a imagem do slot e limpa-o (mantendo o slot, para não quebrar a sequência)
  const handleRemoveImage = (index) => {
    setLocalSlots((prevSlots) => {
      const updatedSlots = [...prevSlots];
      updatedSlots[index] = { file: null, url: '', alt_text: '' };
      return updatedSlots;
    });
  };

  return (
    <Box>
      <Typography variant="subtitle1" gutterBottom>
        Fotos
      </Typography>
      <Box display="flex" flexWrap="wrap">
        {localSlots.map((slot, index) => (
          <SlotContainer key={index}>
            {slot.url ? (
              <>
                <ImagePreview src={slot.url} alt={slot.alt_text} />
                <Tooltip title="Remover imagem">
                  <IconButton
                    size="small"
                    sx={{ position: 'absolute', top: 4, right: 4, bgcolor: '#fff' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage(index);
                    }}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Tooltip title="Adicionar imagem">
                <IconButton
                  onClick={() => handleSelectFile(index)}
                  sx={{ color: 'primary.main' }}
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
