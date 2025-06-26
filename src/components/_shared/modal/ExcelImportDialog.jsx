import React from 'react';
import { Dialog, Box, Typography } from '@mui/material';
import ProductImportExportCard from '../../third-party/ProductsList/_components/ExcelButtonCard';

export default function ExcelImportDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <Box p={3}>
        <Typography variant="h6" mb={2}>
          Importar / Exportar via Excel
        </Typography>
        <ProductImportExportCard onCancel={onClose} />
      </Box>
    </Dialog>
  );
}