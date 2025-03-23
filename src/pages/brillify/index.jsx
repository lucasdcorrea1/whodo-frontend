import React, { useState, useEffect } from "react";
import { Grid, Fab, Box } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import BrillifyEditor from "components/third-party/Brillify/BrillifyEditor";
import CompanyService from "services/CompanyService";
import TemplateService from "services/TemplateService";
import { toast } from "react-toastify";
import { useCompany } from "contexts/company/CompanyContext";

export default function BrillifyDefault() {
  const { currentCompany } = useCompany();
  const [previewJson, setPreviewJson] = useState("{}");
  const [saveLayoutFn, setSaveLayoutFn] = useState(null);
  const [template, setTemplate] = useState({});
  const [companyInfo, setCompanyInfo] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Substitua estas variáveis pelos IDs reais
  const companyId = 1; // ID da empresa
  const themeId = 1;   // ID do template

  // Função para exibir/ocultar loading
  const showLoading = () => setLoading(true);
  const hideLoading = () => setLoading(false);

  // Função para exibir notificações (implemente conforme seu contexto)
  const showNotification = (message, type) => {
    // Exemplo simples: console.log (substitua por sua lógica de notificação)
    toast[type](message); 
    console.log(`[${type}] ${message}`);
  };

  const handleSave = async () => {
    const jsonData = JSON.stringify(previewJson, null, 2);
    const { template } = companyInfo;
    if (!template) {
      showNotification("Template não encontrado", "error");
      return;
    }

    try {
      await TemplateService.updateTemplate(companyId, { ...template, config: jsonData });
      

      showNotification("Layout salvo com sucesso!", "success");
    } catch (err) {
      console.error(err);
      showNotification("Erro ao salvar o layout", "error");
    }
  };

  const handleThemeData = async () => {
    showLoading();
    try {
      if (!companyId) {
        throw new Error("ID da empresa não fornecido.");
      }
      if (!themeId) {
        throw new Error("ID do template não fornecido.");
      }
      // Busca os dados da company
      const companyData = await CompanyService.getCompanyById(companyId);
      if (!companyData || !companyData.template) {
        throw new Error("Empresa não encontrada ou template não definido.");
      }
      setCompanyInfo(companyData);
      setTemplate(companyData.template);
    } catch (err) {
      console.error(err);
      setError(err.message || "Erro ao carregar dados.");
    } finally {
      hideLoading();
    }
  };

  useEffect(() => {
    handleThemeData();
  }, []);

  return (
    <Box sx={{ position: "relative", minHeight: "100vh" }}>
      <Grid container rowSpacing={4.5} columnSpacing={2.75}>
        <Grid item xs={12}>
          {loading ? (
            <div>Carregando...</div>
          ) : error ? (
            <div style={{ color: "red" }}>{error}</div>
          ) : (
            <BrillifyEditor
              template={template?.config}
              setPreviewJson={setPreviewJson}
              templateId={themeId}
              registerSaveFunc={(fn) => setSaveLayoutFn(() => fn)}
            />
          )}
        </Grid>
      </Grid>

      {/* Botão flutuante para salvar */}
      <Fab
        color="primary"
        aria-label="save"
        onClick={handleSave}
        sx={{
          position: "fixed",
          bottom: 24,
          right: 24,
          boxShadow: 6,
        }}
      >
        <SaveIcon />
      </Fab>
    </Box>
  );
}
