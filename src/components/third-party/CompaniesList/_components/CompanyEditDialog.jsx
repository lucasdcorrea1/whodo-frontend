import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Divider,
  Grid,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
} from "@mui/material";
import "react-mde/lib/styles/css/react-mde-all.css";
import LogoUploader from "./LogoUploader";
import SectorsList from "components/third-party/SectorsList/SectorsList";
import { useCompany } from "contexts/company/CompanyContext";
import ThemeService from "services/ThemeService";
import { Box } from "@mui/system";

function CompanyEditDialog({ open, company, onClose, onSave }) {
  const { fetchCompanies } = useCompany();
  const defaultCompany = {
    name: "",
    description: "",
    logoUrl: "",
    themeMode: "light",
    primaryColor: "#000000",
    sectors: [],
  };

  const [editedCompany, setEditedCompany] = useState(company || defaultCompany);
  const [localPrimaryColor, setLocalPrimaryColor] = useState(
    company?.theme
      ? (() => {
          try {
            const config = JSON.parse(company.theme.config);
            return config.palette.primary.main;
          } catch (err) {
            return defaultCompany.primaryColor;
          }
        })()
      : defaultCompany.primaryColor
  );

  useEffect(() => {
    const updatedCompany = company || defaultCompany;
    if (company && company.theme && company.theme.config) {
      try {
        const config = JSON.parse(company.theme.config);
        updatedCompany.themeMode = config.palette.mode;
        updatedCompany.primaryColor = config.palette.primary.main;
      } catch (err) {
        console.error("Erro ao fazer parse do tema:", err);
      }
    }
    setEditedCompany(updatedCompany);
    setLocalPrimaryColor(updatedCompany.primaryColor || defaultCompany.primaryColor);
  }, [company]);


  useEffect(() => {
    async function ensureThemeExists() {
      if (company?.id && (!company.theme || !company.theme.config)) {
        const defaultThemeConfig = {
          shape: { borderRadius: 18 },
          palette: {
            info: { main: "#0a25f0" },
            mode: "light",
            error: { main: "#e13023" },
            divider: "#000000",
            primary: {
              dark: "#977878",
              main: "#000000",
              light: "#982abc",
              contrastText: "#ffffff",
            },
            success: { main: "#06ea3f" },
            warning: { main: "#ecf014" },
            secondary: {
              dark: "#875e5e",
              main: "#ffea00",
              light: "#e292fe",
              contrastText: "#f5f5f5",
            },
            background: { paper: "#ffffff", default: "#ffffff" },
          },
          components: {
            MuiButton: {
              styleOverrides: {
                root: {
                  "&:hover": { boxShadow: "none" },
                  boxShadow: "none",
                },
              },
            },
          },
          typography: {
            h1: { fontSize: "2.25rem", fontWeight: 500 },
            h2: { fontSize: "2rem", fontWeight: 500 },
            fontFamily: "publicaSans.style.fontFamily",
          },
          breakpoints: { values: { lg: 1280, md: 960, sm: 600, xl: 1920, xs: 0 } },
        };

        const themePayload = {
          company_id: company.id,
          themeName: "Tema Padrão",
          config: JSON.stringify(defaultThemeConfig),
        };

        try {
          const newTheme = await ThemeService.createTheme(themePayload);
          const config = JSON.parse(newTheme.config);
          setEditedCompany((prev) => ({
            ...prev,
            themeMode: config.palette.mode,
            primaryColor: config.palette.primary.main,
          }));
          setLocalPrimaryColor(config.palette.primary.main);
        } catch (error) {
          console.error("Erro ao criar tema padrão:", error);
        }
      }
    }
    ensureThemeExists();
  }, [company]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedCompany((prev) => ({ ...prev, [name]: value }));
  };

  const handleDescriptionChange = (e) => {
    setEditedCompany((prev) => ({ ...prev, description: e.target.value }));
  };

  const handleLogoChange = (url) => {
    setEditedCompany((prev) => ({ ...prev, logoUrl: url }));
  };

  const handleColorInputChange = (e) => {
    setLocalPrimaryColor(e.target.value);
  };

  const handleColorInputBlur = () => {
    setEditedCompany((prev) => ({ ...prev, primaryColor: localPrimaryColor }));
  };
  const randomHexColor = () => {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  };

  const updateThemeConfigJSON = () => {
    let themeJSON = {};
    if (company && company.theme && company.theme.config) {
      try {
        themeJSON = JSON.parse(company.theme.config);
      } catch (err) {
        console.error("Erro ao parsear JSON do tema:", err);
      }
    } else {

      themeJSON = {
        shape: { borderRadius: 18 },
        palette: {
          info: { main: "#0a25f0" },
          mode: "light",
          error: { main: "#e13023" },
          divider: "#000000",
          primary: {
            dark: "#977878",
            main: "#000000",
            light: "#982abc",
            contrastText: "#ffffff",
          },
          success: { main: "#06ea3f" },
          warning: { main: "#ecf014" },
          secondary: {
            dark: "#875e5e",
            main: "#ffea00",
            light: "#e292fe",
            contrastText: "#f5f5f5",
          },
          background: { paper: "#ffffff", default: "#ffffff" },
        },
        components: {
          MuiButton: {
            styleOverrides: {
              root: {
                "&:hover": { boxShadow: "none" },
                boxShadow: "none",
              },
            },
          },
        },
        typography: {
          h1: { fontSize: "2.25rem", fontWeight: 500 },
          h2: { fontSize: "2rem", fontWeight: 500 },
          fontFamily: "publicaSans.style.fontFamily",
        },
        breakpoints: { values: { lg: 1280, md: 960, sm: 600, xl: 1920, xs: 0 } },
      };
    }

    themeJSON.palette.mode = editedCompany.themeMode || "light";
    themeJSON.palette.primary.main = editedCompany.primaryColor || "#000000";
    themeJSON.palette.primary.light = randomHexColor();
    themeJSON.palette.primary.dark = randomHexColor();
    return JSON.stringify(themeJSON);
  };

  const handleSave = () => {

    // const updatedThemeConfig = updateThemeConfigJSON();

    editedCompany.sectors = null;

    const updatedCompany = {
      ...editedCompany,
    };
    onSave(updatedCompany);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {company ? "Editar Empresa" : "Criar Empresa"}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Dados da Empresa */}
          <Divider>Dados da Empresa</Divider>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={8}>
              <TextField
                label="Nome"
                name="name"
                value={editedCompany.name || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
              <Box marginTop={4}>
                <Divider>Descrição</Divider>
                <TextField
                  label="Descrição"
                  multiline
                  name="description"
                  value={editedCompany.description || ""}
                  onChange={handleDescriptionChange}
                  fullWidth
                  size="small"
                />
              </Box>
            </Grid>
            <Grid item xs={12} sm={4}>
              <LogoUploader
                logo={editedCompany.logoUrl}
                onChange={handleLogoChange}
              />
            </Grid>
          </Grid>

          {/* Descrição */}
        
          

          {/* Configuração de Tema */}
          {/* <Divider>Configuração de Tema</Divider>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1">Modo de Tema</Typography>
              <FormControl component="fieldset">
                <RadioGroup
                  row
                  name="themeMode"
                  value={editedCompany.themeMode || "light"}
                  onChange={(e, value) =>
                    setEditedCompany((prev) => ({ ...prev, themeMode: value }))
                  }
                >
                  <FormControlLabel
                    value="light"
                    control={<Radio />}
                    label="Light"
                  />
                  <FormControlLabel
                    value="dark"
                    control={<Radio />}
                    label="Dark"
                  />
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1">Cor Primária</Typography>
              <TextField
                name="primaryColor"
                type="color"
                value={localPrimaryColor}
                onChange={handleColorInputChange}
                onBlur={handleColorInputBlur}
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
              />
            </Grid>
          </Grid> */}

          {/* Setores */}
          <Divider>Setores</Divider>
          <SectorsList
            sectors={editedCompany.sectors}
            companyId={editedCompany.id}
            fetchCompanies={fetchCompanies}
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
