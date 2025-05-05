import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Checkbox,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Typography,
} from "@mui/material";

import {
  DeleteFilled,
  EditOutlined,
} from "@ant-design/icons";
import CompanyEditDialog from "./_components/CompanyEditDialog"; // Modal para criar/editar company
import CompanyService from "services/CompanyService";
import DeleteConfirmDialog from "components/_shared/modal/DeleteConfirmDialog";

import { toast } from "react-toastify";

function TableHeader({
  order,
  orderBy,
  numSelected,
  rowCount,
  onSelectAllClick,
  onRequestSort,
  allSelected,
}) {
  // Ajustamos as colunas para company
  const headCells = [
    // { id: "id", label: "ID", align: "left", disablePadding: false },
    { id: "name", label: "Nome", align: "left", disablePadding: false },
    { id: "description", label: "Descrição", align: "left", disablePadding: false },
    { id: "logoUrl", label: "Logo", align: "center", disablePadding: false },
    { id: "created_at", label: "Criado Em", align: "center", disablePadding: false },
    { id: "actions", label: "Ações", align: "center", disablePadding: false },
  ];

  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={allSelected}
            onChange={onSelectAllClick}
            inputProps={{ "aria-label": "selecionar todas as empresas" }}
          />
        </TableCell>
        {headCells.map((cell) => (
          <TableCell
            key={cell.id}
            align={cell.align}
            padding={cell.disablePadding ? "none" : "normal"}
            sortDirection={orderBy === cell.id ? order : false}
          >
            {cell.id !== "actions" ? (
              <TableSortLabel
                active={orderBy === cell.id}
                direction={orderBy === cell.id ? order : "asc"}
                onClick={createSortHandler(cell.id)}
              >
                {cell.label}
              </TableSortLabel>
            ) : (
              cell.label
            )}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

TableHeader.propTypes = {
  numSelected: PropTypes.number.isRequired,
  rowCount: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(["asc", "desc"]).isRequired,
  orderBy: PropTypes.string.isRequired,
  onRequestSort: PropTypes.func.isRequired,
  allSelected: PropTypes.bool.isRequired,
};

export default function CompaniesList() {
  // Estados para ordenação, paginação, loading, etc.
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("id");
  const [companies, setCompanies] = useState([]);
  const [selected, setSelected] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados para filtros (ajuste conforme sua necessidade)
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({});

  // Estado para modais de edição/criação
  const [modalOpen, setModalOpen] = useState(false);
  const [editCompany, setEditCompany] = useState(null);

  // Estado para modal de exclusão
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteCompany, setDeleteCompany] = useState(null);

  // Exemplo: busca as companies do backend
  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await CompanyService.listCompanies();
      // Suponha que res tenha o formato: { companies: [...], totalCount: number }
      setCompanies(res);
      setTotalCount(res.totalCount);
    } catch (error) {
      console.error("Erro ao buscar companies:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCompanies();
  }, [appliedFilters, page, rowsPerPage]);

  // Função para selecionar/desselecionar todas as companies na página
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = companies.map((comp) => comp.id);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
    }
  };

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];
    if (selectedIndex === -1) newSelected = [...selected, id];
    else newSelected = selected.filter((sid) => sid !== id);
    setSelected(newSelected);
  };

  const isSelected = (id) => selected.includes(id);

  // Ordena as companies conforme a propriedade escolhida
  const sortedCompanies = useMemo(() => {
    const sorted = [...companies].sort((a, b) => {
      let aVal = a[orderBy];
      let bVal = b[orderBy];
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return order === "asc" ? -1 : 1;
      if (aVal > bVal) return order === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [companies, order, orderBy]);

  const paginatedCompanies = useMemo(() => {
    return sortedCompanies.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );
  }, [sortedCompanies, page, rowsPerPage]);

  const allSelectedCurrentPage =
    paginatedCompanies.length > 0 &&
    paginatedCompanies.every((comp) => selected.includes(comp.id));

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const applyFilters = () => {
    setAppliedFilters({
      search: searchQuery,
    });
  };

  const handleCompanySave = async (updatedCompany) => {
    try {
      fetchCompanies();
    //   if (!editCompany) {
    //     // A criação da empresa agora é feita através do AccountService no CompanyEditDialog
    //     setModalOpen(false);
    //   } else {
    //     const { id } = editCompany;
    //     await CompanyService.saveCompany(id, updatedCompany);
    //     setModalOpen(false);
    //     setEditCompany(null);
    //   }
    //   fetchCompanies();
    //   toast.success(editCompany ? "Atualizado com sucesso" : "Criado com sucesso");
    } catch (error) {
      toast.error(editCompany ? "Erro ao atualizar empresa" : "Erro ao criar empresa");
    }
  };

  // Handlers para a exclusão
  const handleDeleteClick = (e, comp) => {
    e.stopPropagation();
    setDeleteCompany(comp);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await CompanyService.deleteCompany(deleteCompany.id);
      setDeleteModalOpen(false);
      setDeleteCompany(null);
      fetchCompanies();
      toast.success("Excluído com sucesso");
    } catch (error) {
      toast.error("Erro ao deletar empresa");
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setDeleteCompany(null);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            setEditCompany(null);
            setModalOpen(true);
          }}
        >
          Nova Empresa
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table aria-labelledby="companies-list">
          <TableHeader
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            rowCount={paginatedCompanies.length}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            allSelected={allSelectedCurrentPage}
          />
          <TableBody>
            {paginatedCompanies.map((comp, index) => {
              const isItemSelected = isSelected(comp.id);
              const labelId = `checkbox-${index}`;
              return (
                <TableRow
                  hover
                  key={comp.id}
                  role="checkbox"
                  aria-checked={isItemSelected}
                  selected={isItemSelected}
                  onClick={(e) => handleClick(e, comp.id)}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: isItemSelected ? "rgba(255, 0, 0, 0.1)" : "inherit",
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      inputProps={{ "aria-labelledby": labelId }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClick(e, comp.id);
                      }}
                    />
                  </TableCell>
                  {/* <TableCell component="th" id={labelId} scope="row">
                    <Typography>{comp.id}</Typography>
                  </TableCell> */}
                  <TableCell>
                    <Typography noWrap>{comp.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography noWrap>{comp.description}</Typography>
                  </TableCell>
                  <TableCell align="center">
                    {comp.logoUrl ? (
                      <Box
                        component="img"
                        src={comp.logoUrl}
                        alt={comp.name}
                        sx={{ width: 50, height: 50, objectFit: "cover" }}
                      />
                    ) : (
                      <Typography variant="caption" color="textSecondary">
                        Sem logo
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="caption">
                      {new Date(comp.created_at).toLocaleDateString("pt-BR")}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditCompany(comp);
                        setModalOpen(true);
                      }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(e) => handleDeleteClick(e, comp)}
                      sx={{ color: "red" }}
                    >
                      <DeleteFilled fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 20, 50, 100]}
      />

      {/* Modal para editar/criar company */}
      {modalOpen && (
        <CompanyEditDialog
          open={modalOpen}
          company={editCompany}
          onClose={() => setModalOpen(false)}
          onSave={handleCompanySave}
        />
      )}

      {/* Modal de confirmação para exclusão */}
      {deleteModalOpen && (
        <DeleteConfirmDialog
          open={deleteModalOpen}
          company={deleteCompany}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </Box>
  );
}

CompaniesList.propTypes = {};

export { CompaniesList };
