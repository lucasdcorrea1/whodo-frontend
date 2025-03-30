import React, { useEffect, useState } from "react";
import { Box, Select, MenuItem, FormControl, InputLabel, useMediaQuery, Typography, Tooltip } from "@mui/material";
import { useCompany } from "contexts/company/CompanyContext"; // Contexto de company
import CompanyService from "services/CompanyService"; // Serviço para buscar companies
import Profile from "./Profile";
import Search from "./Search";
import { toast } from "react-toastify";
import Avatar from "components/@extended/Avatar";

export default function HeaderContent() {
  const [companies, setCompanies] = useState([]);
  const { currentCompany, setCurrentCompany } = useCompany();

  // Carrega a listagem de companies
  async function fetchCompanies() {
    try {
      const data = await CompanyService.listCompanies();
      setCompanies(data);
      // Define a primeira como padrão, se nenhuma estiver selecionada
      if (!currentCompany && data && data.length > 0) {
        setCurrentCompany(data[0]);
      }
    } catch (error) {
      console.error("Erro ao carregar companies:", error);
    }
  }

  useEffect(() => {
    fetchCompanies();
  }, [setCurrentCompany, currentCompany]);

  useEffect(() => {
    fetchCompanies();
  }, [])
  const handleCompanyChange = (companyId) => {
    const selectedCompany = companies.find((comp) => comp.id === companyId);
    setCurrentCompany(selectedCompany);

    toast.info(
      <>
        <Avatar
          src={selectedCompany.logoUrl}
          alt={selectedCompany.name}
          sx={{ width: 24, height: 24, marginRight: 8 }}
        />
        Empresa selecionada: {selectedCompany.name}
      </>,
      { icon: false }
    );
  };

  const downLG = useMediaQuery((theme) => theme.breakpoints.down('lg'));

  return (
    <>
      <Box sx={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 2,
        justifyContent: "space-between"
        
      }}>
        {!downLG && <Search />}
        {downLG && <Box sx={{ width: '100%', ml: 1 }} />}
        <Box
          sx={{
            display: 'flex',
            overflowX: 'auto',
            gap: 0,
            p: 0,
            width: '600px'
          }}
        >
          {companies.map((company) => (
            <MenuItem
              key={company.id}
              value={company.id}
              onClick={() => handleCompanyChange(company.id)}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1,
                minWidth: 80,
              }}
            >
              <Tooltip title={company.name} arrow>
                {company.logoUrl ? (
                  <Avatar
                    src={company.logoUrl}
                    alt={company.name}
                    sx={{ width: 40, height: 40 }}
                  />
                ) : (
                  <Avatar sx={{ width: 40, height: 40 }}>
                    {company.name ? company.name.charAt(0).toUpperCase() : ''}
                  </Avatar>
                )}
              </Tooltip>
              {/* <Typography variant="caption" noWrap>
                {company.name}
              </Typography> */}
            </MenuItem>
          ))}
        </Box>
        <Profile />
      </Box>
    </>
  );
}
