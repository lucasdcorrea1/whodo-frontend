import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Stack, Divider, Grid } from "@mui/material";
import ReactMde from "react-mde";
import ReactMarkdown from "react-markdown";
import "react-mde/lib/styles/css/react-mde-all.css";
import LogoUploader from "./LogoUploader";

function CompanyEditDialog({ open, company, onClose, onSave }) {
  const defaultCompany = {
    name: "",
    description: "",
    logoUrl: ""
  };

  const [editedCompany, setEditedCompany] = useState(company || defaultCompany);
  const [selectedTab, setSelectedTab] = useState("write");

  useEffect(() => {
    setEditedCompany(company || defaultCompany);
  }, [company]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedCompany((prev) => ({ ...prev, [name]: value }));
  };

  const handleDescriptionChange = (value) => {
    setEditedCompany((prev) => ({ ...prev, description: value }));
  };

  // Atualiza a logo com o valor retornado do LogoUploader
  const handleLogoChange = (url) => {
    setEditedCompany((prev) => ({ ...prev, logoUrl: url }));
  };

  const handleSave = () => {
    onSave(editedCompany);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{company ? "Editar Empresa" : "Criar Empresa"}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3}>
          <Divider>Dados da Empresa</Divider>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Nome"
                name="name"
                value={editedCompany.name || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <LogoUploader logo={editedCompany.logoUrl} onChange={handleLogoChange} />
            </Grid>
          </Grid>
          <Divider>Descrição</Divider>
          <ReactMde
            value={editedCompany.description || ""}
            onChange={handleDescriptionChange}
            selectedTab={selectedTab}
            onTabChange={setSelectedTab}
            generateMarkdownPreview={(markdown) =>
              Promise.resolve(<ReactMarkdown>{markdown}</ReactMarkdown>)
            }
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Cancelar
        </Button>
        <Button onClick={handleSave} variant="contained">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default CompanyEditDialog;
