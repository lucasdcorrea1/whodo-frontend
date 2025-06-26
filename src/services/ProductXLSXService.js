// src/services/ProductXLSXService.js
import api from 'utils/api_products';
import { toast } from 'react-toastify';

const ProductXLSXService = {
  importXLSX: async (file, overwrite = false) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('overwrite', overwrite.toString()); // ✅ importante: como string "true" ou "false"

    try {
      const res = await api.post('/api/v1/products/import-xlsx', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success(
        `Importação concluída: ${res.data.inserted} inseridos, ${res.data.updated} atualizados.`
      );
      return res.data;
    } catch (err) {
      const message = err.response?.data?.error || 'Erro ao importar produtos.';
      toast.error(message);
      throw err;
    }
  },

  exportXLSX: async () => {
    try {
      const res = await api.get('/api/v1/products/export-xlsx', {
        responseType: 'blob',
      });

      const blob = new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `produtos_export_${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      toast.success('Exportação concluída com sucesso!');
    } catch (err) {
      toast.error('Erro ao exportar produtos.');
      throw err;
    }
  },
};

export default ProductXLSXService;
