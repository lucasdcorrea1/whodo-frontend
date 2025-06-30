import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Checkbox,
  FormControlLabel,
  Grid,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DownloadIcon from '@mui/icons-material/Download';
import ProductXLSXService from 'services//ProductXLSXService';

function ImportDetails({ result }) {
  return (
    <Box sx={{ mt: 3 }}>
      {result.insertedTitles?.length > 0 && (
        <>
          <Typography fontWeight="bold">Produtos inseridos ({result.inserted}):</Typography>
          <List dense>
            {result.insertedTitles.map((title, idx) => (
              <ListItem key={idx}>
                <ListItemText primary={`- ${title}`} />
              </ListItem>
            ))}
          </List>
        </>
      )}

      {result.updatedDetails?.length > 0 && (
        <>
          <Typography fontWeight="bold" sx={{ mt: 2 }}>Produtos atualizados ({result.updated}):</Typography>
          <List dense>
            {result.updatedDetails.map((upd, idx) => (
              <Box key={idx} sx={{ mb: 1 }}>
                <ListItem>
                  <ListItemText
                    primary={`ID ${upd.id}`}
                    secondary={Object.entries(upd.changes).map(([field, [oldVal, newVal]]) => (
                      <Typography variant="body2" key={field}>
                        {field}: <s>{oldVal}</s> → <strong>{newVal}</strong>
                      </Typography>
                    ))}
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        </>
      )}

      {result.newCategories?.length > 0 && (
        <>
          <Typography fontWeight="bold" sx={{ mt: 2 }}>Novas categorias:</Typography>
          <List dense>
            {result.newCategories.map((cat, idx) => (
              <ListItem key={idx}>
                <ListItemText primary={`- ${cat}`} />
              </ListItem>
            ))}
          </List>
        </>
      )}

      <Typography sx={{ mt: 2 }}>
        Imagens upadas: <strong>{result.imagesUploaded}</strong>
      </Typography>
      <Typography>
        Imagens ausentes ou com erro: <strong>{result.imagesMissing}</strong>
      </Typography>

      {result.errors?.length > 0 && (
        <>
          <Typography color="error" fontWeight="bold" sx={{ mt: 2 }}>
            Erros:
          </Typography>
          <List dense>
            {result.errors.map((err, idx) => (
              <ListItem key={idx}>
                <ListItemText primary={`- ${err}`} />
              </ListItem>
            ))}
          </List>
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
    setImportResult(null); // limpar detalhes ao trocar arquivo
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
      setFeedback({
        success: true,
        message: `Importação finalizada: ${res.inserted} inseridos, ${res.updated} atualizados.`,
      });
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

      {importResult && feedback?.success && importResult.errors?.length > 0 && (
        <ImportDetails result={importResult} />
      )}
      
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
