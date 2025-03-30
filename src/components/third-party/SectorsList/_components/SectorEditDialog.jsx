// src/components/third-party/SectorsList/_components/SectorEditDialog.js
import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";

function SectorEditDialog({ open, sector, onClose, onSave }) {
  // Inicializa com o nome do setor (vindo do objeto aninhado "sector") ou vazio para novo setor
  const [name, setName] = useState(sector ? sector.name : "");

  useEffect(() => {
    if (sector) {
      setName(sector.name);
    } else {
      setName("");
    }
  }, [sector]);

  const handleSave = () => {
    // O payload pode ser ajustado conforme a sua API; aqui estamos enviando apenas o nome do setor
    onSave({ name });
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{sector ? "Editar Setor" : "Novo Setor"}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Nome do Setor"
          type="text"
          fullWidth
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

SectorEditDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  sector: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  companyId: PropTypes.number.isRequired,
};

export default SectorEditDialog;
