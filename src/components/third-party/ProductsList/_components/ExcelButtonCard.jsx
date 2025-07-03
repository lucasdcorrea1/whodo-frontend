import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Checkbox,
  FormControlLabel,
  Grid,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DownloadIcon from '@mui/icons-material/Download';
import ProductXLSXService from 'services//ProductXLSXService';

function ImportDetails({ result }) {
  const hasErrors = result.errors?.length > 0;

  return (
    <Box sx={{ mt: 3 }}>
      {hasErrors && (
        <>
          <Typography color="error" fontWeight="bold" sx={{ mb: 1 }}>
            Erros encontrados:
          </Typography>
          <TableContainer component={Paper}>
            <Table size="small" aria-label="tabela de erros">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Linha</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Produto</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>SKU</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Coluna</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Erro</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {result.errors.map((err, idx) => (
                  <TableRow key={idx}>
                    <TableCell>{err.line + 2}</TableCell>
                    <TableCell>{err.product_title || '-'}</TableCell>
                    <TableCell>{err.sku || '-'}</TableCell>
                    <TableCell>{err.column}</TableCell>
                    <TableCell>{err.message}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </Box>
  );
}

export default function ProductImportExportCard({ onCancel }) {
  const [file, setFile] = useState(null);
  const [alterarExistentes, setAlterarExistentes] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [importResult, setImportResult] = useState(null);

  const handleDownloadTemplate = async () => {
    setLoading(true);
    try {
      await ProductXLSXService.exportXLSX();
    } catch (err) {
      setFeedback({ success: false, message: 'Erro ao exportar produtos.' });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setImportResult(null);
    setFeedback(null);
  };

  const handleImport = async () => {
    if (!file) {
      setFeedback({ success: false, message: 'Selecione um arquivo para importar.' });
      return;
    }

    setLoading(true);
    setFeedback(null);
    try {
      const res = await ProductXLSXService.importXLSX(file, alterarExistentes);
      setImportResult(res);

      const hasErrors = res.errors?.length > 0;

      setFeedback({
        success: !hasErrors,
        message: hasErrors
          ? 'Erros encontrados na importação.'
          : `Importação finalizada: ${res.inserted} inseridos, ${res.updated} atualizados.`,
      });

      if (!hasErrors) {
        setTimeout(() => {
          onCancel();
        }, 5000); 
      }

    } catch (err) {
      setFeedback({
        success: false,
        message: err.response?.data?.error || 'Erro na importação.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 2, border: '1px solid #ddd', borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Importar Produtos via Excel
      </Typography>

      <Grid container spacing={2} alignItems="center">
        <Grid item>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownloadTemplate}
            disabled={loading}
          >
            Baixar template
          </Button>
        </Grid>
      </Grid>

      <Box
        sx={{
          border: '2px dashed #aaa',
          borderRadius: 1,
          mt: 3,
          p: 2,
          textAlign: 'center',
          backgroundColor: '#f9f9f9'
        }}
      >
        <input
          type="file"
          accept=".xlsx"
          style={{ display: 'none' }}
          id="file-upload"
          onChange={handleFileChange}
        />
        <label htmlFor="file-upload">
          <Button variant="outlined" component="span" startIcon={<CloudUploadIcon />}>
            Carregar arquivo .xlsx
          </Button>
        </label>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {file ? file.name : 'Nenhum arquivo selecionado'}
        </Typography>
      </Box>

      <FormControlLabel
        control={
          <Checkbox
            checked={alterarExistentes}
            onChange={(e) => setAlterarExistentes(e.target.checked)}
          />
        }
        label="Alterar produtos já existentes"
        sx={{ mt: 2 }}
      />

      {feedback && (
        <Typography sx={{ mt: 2 }} color={feedback.success ? 'green' : 'error'}>
          {feedback.message}
        </Typography>
      )}

      {importResult && <ImportDetails result={importResult} />}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
        <Button variant="outlined" onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleImport}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Importando...' : 'Importar'}
        </Button>
      </Box>
    </Box>
  );
}
