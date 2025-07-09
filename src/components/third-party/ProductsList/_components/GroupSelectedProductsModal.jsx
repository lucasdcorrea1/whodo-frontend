// Modal para agrupar produtos selecionados
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Stack,
  Typography
} from '@mui/material';

const GroupSelectedProductsModal = ({ open, onClose, selectedProducts = [] }) => {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');

  const handleGroupConfirm = () => {
    console.log('Grupo criado:', groupName, selectedProducts);
    // Aqui você pode chamar uma função para salvar no backend
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Agrupar Produtos Selecionados</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mb={2}>
          <TextField
            label="Nome do Grupo"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            fullWidth
          />
          <TextField
            label="Descrição (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
        </Stack>

        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          Produtos Selecionados ({selectedProducts.length}):
        </Typography>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>SKU</TableCell>
              <TableCell>Título</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Preço</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {selectedProducts.map((prod) => (
              <TableRow key={prod.id}>
                <TableCell>{prod.sku}</TableCell>
                <TableCell>{prod.title}</TableCell>
                <TableCell>{prod.status}</TableCell>
                <TableCell>
                  {prod.price?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || '-'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" color="primary" onClick={handleGroupConfirm} disabled={!groupName.trim()}>
          Confirmar Agrupamento
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupSelectedProductsModal;
