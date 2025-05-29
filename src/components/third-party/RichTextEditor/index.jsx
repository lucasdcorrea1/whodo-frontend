import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  Divider,
  Paper
} from '@mui/material';
import {
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  FormatStrikethrough,
  FormatAlignLeft,
  FormatAlignCenter,
  FormatAlignJustify,
  FormatIndentIncrease,
  FormatIndentDecrease,
  Undo,
  Redo,
  FormatListBulleted,
  FormatListNumbered,
  Link,
  LinkOff
} from '@mui/icons-material';

const RichTextEditor = ({ value, onChange, readOnly = false, onCancel, onSave }) => {
  const editorRef = useRef(null);
  const [localValue, setLocalValue] = useState(value || '');

  // Atualiza o conteúdo do iframe quando o value externo muda (apenas se não estiver editando)
  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  useEffect(() => {
    const iframe = editorRef.current;
    if (iframe && iframe.contentDocument) {
      if (iframe.contentDocument.body.innerHTML !== localValue) {
        iframe.contentDocument.body.innerHTML = localValue;
      }
    }
  }, [localValue]);

  // Habilita o designMode e adiciona listeners para input
  useEffect(() => {
    const iframe = editorRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.designMode = readOnly ? 'off' : 'on';
    const handleInput = () => {
      if (!readOnly) {
        setLocalValue(doc.body.innerHTML);
      }
    };
    doc.body.addEventListener('input', handleInput);
    doc.body.addEventListener('keyup', handleInput);
    return () => {
      doc.body.removeEventListener('input', handleInput);
      doc.body.removeEventListener('keyup', handleInput);
    };
  }, [readOnly]);

  const handleEdit = (command, arg = null) => {
    const iframe = editorRef.current;
    if (iframe && !readOnly) {
      iframe.contentDocument.execCommand(command, false, arg);
      setLocalValue(iframe.contentDocument.body.innerHTML);
    }
  };

  const handleExecValue = (command, value) => {
    handleEdit(command, value);
  };

  const handleSave = () => {
    if (onChange) {
      onChange(localValue);
    }
    onSave()
  };

  const handleCancel = () => {
    setLocalValue(value || '');
    if (onCancel) onCancel();
  };

  return (
    <Paper elevation={0} sx={{ border: '1px solid #e0e0e0', borderRadius: 1 }}>
      <Box sx={{ 
        p: 1, 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: 0.5,
        borderBottom: '1px solid #e0e0e0',
        bgcolor: 'background.default'
      }}>
        {/* Formatação de texto */}
        <Tooltip title="Negrito">
          <IconButton size="small" onClick={() => handleEdit('bold')}>
            <FormatBold fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Itálico">
          <IconButton size="small" onClick={() => handleEdit('italic')}>
            <FormatItalic fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Sublinhado">
          <IconButton size="small" onClick={() => handleEdit('underline')}>
            <FormatUnderlined fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Tachado">
          <IconButton size="small" onClick={() => handleEdit('strikeThrough')}>
            <FormatStrikethrough fontSize="small" />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        {/* Alinhamento */}
        <Tooltip title="Alinhar à esquerda">
          <IconButton size="small" onClick={() => handleEdit('justifyLeft')}>
            <FormatAlignLeft fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Centralizar">
          <IconButton size="small" onClick={() => handleEdit('justifyCenter')}>
            <FormatAlignCenter fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Justificar">
          <IconButton size="small" onClick={() => handleEdit('justifyFull')}>
            <FormatAlignJustify fontSize="small" />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        {/* Listas */}
        <Tooltip title="Lista com marcadores">
          <IconButton size="small" onClick={() => handleEdit('insertUnorderedList')}>
            <FormatListBulleted fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Lista numerada">
          <IconButton size="small" onClick={() => handleEdit('insertOrderedList')}>
            <FormatListNumbered fontSize="small" />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        {/* Recuo */}
        <Tooltip title="Aumentar recuo">
          <IconButton size="small" onClick={() => handleEdit('indent')}>
            <FormatIndentIncrease fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Diminuir recuo">
          <IconButton size="small" onClick={() => handleEdit('outdent')}>
            <FormatIndentDecrease fontSize="small" />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        {/* Desfazer/Refazer */}
        <Tooltip title="Desfazer">
          <IconButton size="small" onClick={() => handleEdit('undo')}>
            <Undo fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Refazer">
          <IconButton size="small" onClick={() => handleEdit('redo')}>
            <Redo fontSize="small" />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        {/* Links */}
        <Tooltip title="Inserir link">
          <IconButton size="small" onClick={() => {
            const url = prompt('Digite a URL:', 'http://');
            if (url) handleEdit('createLink', url);
          }}>
            <Link fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Remover link">
          <IconButton size="small" onClick={() => handleEdit('unlink')}>
            <LinkOff fontSize="small" />
          </IconButton>
        </Tooltip>

        <Divider orientation="vertical" flexItem />

        {/* Tamanho do texto */}
        <FormControl size="small" sx={{ minWidth: 100 }}>
          <Select
            size="small"
            defaultValue="3"
            onChange={(e) => handleExecValue('fontSize', e.target.value)}
            sx={{ height: 32 }}
          >
            <MenuItem value="1">Muito pequeno</MenuItem>
            <MenuItem value="2">Pequeno</MenuItem>
            <MenuItem value="3">Normal</MenuItem>
            <MenuItem value="4">Médio</MenuItem>
            <MenuItem value="5">Grande</MenuItem>
            <MenuItem value="6">Muito grande</MenuItem>
            <MenuItem value="7">Enorme</MenuItem>
          </Select>
        </FormControl>

        {/* Fonte */}
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <Select
            size="small"
            defaultValue="Arial"
            onChange={(e) => handleExecValue('fontName', e.target.value)}
            sx={{ height: 32 }}
          >
            <MenuItem value="Arial">Arial</MenuItem>
            <MenuItem value="Times New Roman">Times New Roman</MenuItem>
            <MenuItem value="Verdana">Verdana</MenuItem>
            <MenuItem value="Georgia">Georgia</MenuItem>
            <MenuItem value="Tahoma">Tahoma</MenuItem>
            <MenuItem value="Courier New">Courier New</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <iframe
        ref={editorRef}
        style={{
          width: '100%',
          height: '300px',
          border: 'none',
          padding: '16px',
          boxSizing: 'border-box'
        }}
        title="rich-text-editor"
      />
      {!readOnly && (
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', p: 2 }}>
          <Button variant="contained" size="small" onClick={handleSave}>Salvar</Button>
          <Button variant="text" size="small" color="inherit" onClick={handleCancel}>Cancelar</Button>
        </Box>
      )}
    </Paper>
  );
};

export default RichTextEditor; 