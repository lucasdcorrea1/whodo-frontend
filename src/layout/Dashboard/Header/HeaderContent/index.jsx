import React, { useEffect, useState } from "react";
import { Box, useMediaQuery } from "@mui/material";
import { useCompany } from "contexts/company/CompanyContext";
import CompanyService from "services/CompanyService";
import Profile from "./Profile";
import Search from "./Search";
import { toast } from "react-toastify";
import Avatar from "components/@extended/Avatar";
import { useAuth } from "contexts/auth-reducer/auth";
import Companies from './Companies';

export default function HeaderContent() {
  const [companies, setCompanies] = useState([]);
  const { currentCompany, setCurrentCompany } = useCompany();
  const { isSuperAdmin } = useAuth();

  console.log({currentCompany})
  async function fetchCompanies() {
    try {
      const data = await CompanyService.listCompanies();
      setCompanies(data);

      if (data.length === 1) {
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
        }}
      >
        {!downLG && <Search />}
        {downLG && <Box sx={{ width: '100%', ml: 1 }} />}
        {isSuperAdmin && (
          <Companies 
            companies={companies} 
            selectedCompany={currentCompany} 
            onCompanyChange={handleCompanyChange} 
          />
        )}
        <Profile />
      </Box>
    </>
  );
}
