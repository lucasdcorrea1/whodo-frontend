import React, { use, useEffect, useState } from 'react';
import GenericCrud from 'components/_shared/GenericCrud';
import PermissionEditDialog from './_components/PermissionEditDialog';
import PermissionService from 'services/PermissionService';
import { toast } from 'react-toastify';

export default function PermissionsList() {
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('id');
  const [permissions, setPermissions] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');

  const columns = [
    { id: 'id', label: 'ID', align: 'left' },
    { id: 'name', label: 'Nome', align: 'left' },
    { id: 'description', label: 'Descrição', align: 'left' },
  ];

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const res = await PermissionService.getPermissions();
      setPermissions(res);
      setTotalCount(res.length);
    } catch (error) {
      console.error('Erro ao buscar permissões:', error);
      toast.error('Erro ao buscar permissões');
    }
    setLoading(false);
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleEdit = async (permission) => {
    try {
      if (permission.id) {
        await PermissionService.updatePermission(permission.id, permission);
        toast.success('Permissão atualizada com sucesso');
      } else {
        await PermissionService.createPermission(permission);
        toast.success('Permissão criada com sucesso');
      }
      fetchPermissions();
    } catch (error) {
      console.error('Erro ao salvar permissão:', error);
      toast.error('Erro ao salvar permissão');
    }
  };

  const handleDelete = async (permission) => {
    try {
      await PermissionService.deletePermission(permission.id);
      toast.success('Permissão excluída com sucesso');
      fetchPermissions();
    } catch (error) {
      toast.error('Erro ao excluir permissão');
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  const handleAdd = () => {
  };

  return (
    <GenericCrud
      title="Permissão"
      columns={columns}
      data={permissions}
      totalCount={totalCount}
      loading={loading}
      searchFields={['nome', 'descrição']}
      onSearch={handleSearch}
      onPageChange={(e, newPage) => setPage(newPage)}
      onRowsPerPageChange={(e) => {
        setRowsPerPage(parseInt(e.target.value, 10));
        setPage(0);
      }}
      onSort={handleSort}
      onEdit={handleEdit}
      onDelete={handleDelete}
      onAdd={handleAdd}
      EditDialog={PermissionEditDialog}
      page={page}
      rowsPerPage={rowsPerPage}
      order={order}
      orderBy={orderBy}
    />
  );
}

PermissionsList.propTypes = {};

export { PermissionsList };
