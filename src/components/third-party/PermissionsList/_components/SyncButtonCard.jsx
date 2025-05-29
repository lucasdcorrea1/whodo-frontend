// src/components/third-party/SyncButtonsCard.jsx
import React, { useState } from 'react';
import { Box, Button, Grid, Typography, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import ProductSyncService from 'services/ProductSyncService';

const shopifyLogo = 'https://cdn.shopify.com/assets/images/logos/shopify-bag.png';

export default function SyncButtonsCard() {
  const [loadingSync, setLoadingSync] = useState(false);
  const [loadingCSV, setLoadingCSV] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadTime, setUploadTime] = useState(null);

  const handleSyncShopify = async () => {
    setLoadingSync(true);
    const startTime = Date.now();
    try {
      await ProductSyncService.syncShopify();
      const duration = Date.now() - startTime;
      setUploadTime(duration);
      setUploadModalOpen(true);
    } catch (error) {
      console.error('Erro na sincronização com Shopify:', error);
      alert('Erro ao sincronizar com Shopify.');
    }
    setLoadingSync(false);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Dialog
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Upload Concluído</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            O upload foi concluído com sucesso.
          </Typography>
          <Typography variant="body2">
            Tempo de upload: {Math.floor(uploadTime / 1000)} segundos.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            onClick={() => {
              setUploadModalOpen(false)
              window.location.reload();
            }}
          >
            Fechar
          </Button>
        </DialogActions>
      </Dialog>

      <Typography variant="h5" gutterBottom>
        Sincronização
      </Typography>
      <Grid container spacing={2} alignItems="center">
        <Grid item>
          <Button
            variant="contained"
            color="primary"
            startIcon={loadingSync ? <CircularProgress size={20} color="inherit" /> : <img src={shopifyLogo} alt="Shopify" style={{ width: 20, height: 20 }} />}
            onClick={handleSyncShopify}
            disabled={loadingSync || loadingCSV}
          >
            {loadingSync ? 'Sincronizando...' : 'Sincronizar com Shopify'}
          </Button>
        </Grid>
        {/* <Grid item>
          <Button
            variant="contained"
            color="secondary"
            startIcon={loadingCSV ? <CircularProgress size={20} color="inherit" /> : <CloudUploadOutlined />}
            component="label"
            disabled={loadingSync || loadingCSV}
          >
            {loadingCSV ? 'Enviando CSV...' : 'Upload CSV'}
            <input type="file" accept=".csv" hidden onChange={handleCSVChange} />
          </Button>
        </Grid> */}
        {/* {csvFile && (
          <Grid item>
            <Typography variant="body2">{csvFile.name}</Typography>
            <Button variant="outlined" onClick={handleUploadCSV} disabled={loadingCSV}>
              Confirmar Upload
            </Button>
          </Grid>
        )} */}
      </Grid>
    </Box>
  );
}
