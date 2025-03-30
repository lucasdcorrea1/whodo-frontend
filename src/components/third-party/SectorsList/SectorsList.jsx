// src/components/third-party/SectorsList/SectorsList.js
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
import { DeleteFilled, EditOutlined } from "@ant-design/icons";
import SectorEditDialog from "./_components/SectorEditDialog";
import SectorService from "services/SectorService";
import DeleteConfirmDialog from "components/_shared/modal/DeleteConfirmDialog"; // Modal de confirmação para exclusão
import { toast } from "react-toastify";
import CompanyService from "services/CompanyService";

function TableHeader({ order, orderBy, numSelected, rowCount, onSelectAllClick, allSelected }) {
  const headCells = [
    { id: "name", label: "Nome do Setor", align: "left", disablePadding: false },
    // { id: "createdAt", label: "Criado Em", align: "center", disablePadding: false },
    { id: "actions", label: "Ações", align: "center", disablePadding: false },
  ];

  // const createSortHandler = (property) => (event) => {
  //   onRequestSort(event, property);
  // };

  return (
    <TableHead>
      <TableRow>
        {/* <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={allSelected}
            onChange={onSelectAllClick}
            inputProps={{ "aria-label": "selecionar todos os setores" }}
          />
        </TableCell> */}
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
                // onClick={createSortHandler(cell.id)}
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

export default function SectorsList({ companyId, fetchCompanies}) {
  const [order, setOrder] = useState("asc");
  const [sectors, setSectors] = useState([])
  const [orderBy, setOrderBy] = useState("id");
  const [selected, setSelected] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editSector, setEditSector] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteSector, setDeleteSector] = useState(null);

  const fetchSectors = async () => {
    try {
      const response = await CompanyService.getCompanyById(companyId);
      setSectors(response.sectors);
      // setTotalCount(response.totalCount);
    } catch (error) {
      console.error("Erro ao buscar setores:", error);
    }
  };
  
  useEffect(() => {
    fetchSectors()
  }, []);
  
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = sectors.map((sector) => sector.id);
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

  const handleSectorSave = async (updatedSector) => {
    try {
      if (!editSector) {
        const response = await SectorService.createSector(updatedSector);
        if (response) {
          const sector = response.sectors;

          await SectorService.createSectorCompany({
            company_id: companyId,
            sector_id: sector.id,
          });
        }
        setModalOpen(false);
      } else {
        console.log({editSector});
        
        await SectorService.updateSector(editSector.id, updatedSector);
        setModalOpen(false);
        setEditSector(null);
      }
      fetchSectors();
      toast.success(editSector ? "Setor atualizado com sucesso" : "Setor criado com sucesso");
    } catch (error) {
      toast.error(editSector ? "Erro ao atualizar setor" : "Erro ao criar setor");
    }
  };

  const handleDeleteClick = (e, sector) => {
    e.stopPropagation();
    setDeleteSector(sector);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await SectorService.deleteSector(deleteSector.id);
      setDeleteModalOpen(false);
      setDeleteSector(null);
      fetchSectors();
      toast.success("Setor excluído com sucesso");
    } catch (error) {
      toast.error("Erro ao excluir setor");
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setDeleteSector(null);
  };

  console.log({sectors});
  
  if (!sectors) return (
    <Box display="flex" flexDirection="row" alignItems="center" justifyContent="space-between" height="100%">
      <Typography variant="h6" color="textSecondary">Nenhum setor encontrado.</Typography>
      <Button
        variant="contained"
        color="primary"
        onClick={() => {
          setEditSector(null);
          setModalOpen(true);
        }}
      >
        Novo Setor
      </Button>

      {modalOpen && (
        <SectorEditDialog
          open={modalOpen}
          sector={editSector}
          onClose={() => setModalOpen(false)}
          onSave={handleSectorSave}
        />
      )}
    </Box>
  );

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Setores da Empresa</Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            setEditSector(null);
            setModalOpen(true);
          }}
        >
          Novo Setor
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table aria-labelledby="sectors-list">
          <TableHeader
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            // rowCount={paginatedSectors.length}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            // allSelected={allSelectedCurrentPage}
          />
          <TableBody>
            {sectors.map((sector, index) => {
              const isItemSelected = isSelected(sector.id);
              const labelId = `checkbox-${index}`;
              return (
                <TableRow
                  hover
                  key={sector.id}
                  role="checkbox"
                  aria-checked={isItemSelected}
                  selected={isItemSelected}
                  // onClick={(e) => handleClick(e, sector.id)}
                  sx={{
                    cursor: "pointer",
                    backgroundColor: isItemSelected ? "rgba(255, 0, 0, 0.1)" : "inherit",
                  }}
                >
                  {/* <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      inputProps={{ "aria-labelledby": labelId }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClick(e, sector.id);
                      }}
                    />
                  </TableCell> */}
                  <TableCell>
                    <Typography noWrap>{sector.name}</Typography>
                  </TableCell>
                  {/* <TableCell align="center">
                    <Typography variant="caption">
                      {new Date(sector.createdAt).toLocaleDateString("pt-BR")}
                    </Typography>
                  </TableCell> */}
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditSector(sector);
                        setModalOpen(true);
                      }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(e) => handleDeleteClick(e, sector)}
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

      {modalOpen && (
        <SectorEditDialog
          open={modalOpen}
          sector={editSector}
          onClose={() => setModalOpen(false)}
          onSave={handleSectorSave}
        />
      )}

      {deleteModalOpen && (
        <DeleteConfirmDialog
          open={deleteModalOpen}
          sector={deleteSector}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </Box>
  );
}

SectorsList.propTypes = {
  companyId: PropTypes.number.isRequired,
};

export { SectorsList };
