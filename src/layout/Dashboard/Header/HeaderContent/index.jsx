import React, { useEffect, useState } from "react";
import { Box, Select, MenuItem, FormControl, InputLabel, useMediaQuery, Typography, Tooltip } from "@mui/material";
import { useCompany } from "contexts/company/CompanyContext"; // Contexto de company
import CompanyService from "services/CompanyService"; // Serviço para buscar companies
import Profile from "./Profile";
import Search from "./Search";
import { toast } from "react-toastify";
import Avatar from "components/@extended/Avatar";
import { EyeFilled } from "@ant-design/icons";

export default function HeaderContent() {
  const [companies, setCompanies] = useState([]);
  const { currentCompany, setCurrentCompany } = useCompany();

  // Carrega a listagem de companies
  async function fetchCompanies() {
    try {
      const data = await CompanyService.listCompanies();
      setCompanies(data);
      // Define a primeira como padrão, se nenhuma estiver selecionada
      // if (!currentCompany && data && data.length > 0) {
      //   setCurrentCompany(data[0]);
      // }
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

    if (companyId) {
      const selectedCompany = companies.find((comp) => comp.id === companyId);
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
      setCurrentCompany(selectedCompany);
    } else {
      setCurrentCompany(null);
    }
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
        gap: 1,
        p: 1,
        width: '600px',
        '&::-webkit-scrollbar': {
          height: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: '#f1f1f1',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: '#888',
          borderRadius: '4px',
        }
        }}
      >
        <MenuItem
        key={0}
        value={"none"}
        onClick={() => handleCompanyChange(null)}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
          minWidth: 80,
          borderRadius: 2,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
          backgroundColor: 'rgba(0, 0, 0, 0.04)',
          transform: 'scale(1.05)'
          }
        }}
        >
        <Avatar
          sx={{ 
          width: 45, 
          height: 45,
          backgroundColor: 'primary.main',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
          }
          }}
        >
          <EyeFilled style={{ color: 'white', fontSize: '1.2rem' }} />
        </Avatar>
        </MenuItem>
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
          borderRadius: 2,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
            transform: 'scale(1.05)'
          }
          }}
        >
          <Tooltip title={company.name} arrow placement="bottom">
          {company.logoUrl ? (
            <Avatar
            src={company.logoUrl}
            alt={company.name}
            sx={{ 
              width: 45, 
              height: 45,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
              boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
              }
            }}
            />
          ) : (
            <Avatar 
            sx={{ 
              width: 45, 
              height: 45,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
              boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
              }
            }}
            >
            {company.name ? company.name.charAt(0).toUpperCase() : ''}
            </Avatar>
          )}
          </Tooltip>
        </MenuItem>
        ))}
      </Box>
      <Profile />
      </Box>
    </>
  );
}
