import api from 'utils/api_Purchase_Order';

const ENDPOINTS = {
  BASE: '/api/v1/purchase-orders',
  STATUS: '/status'
};

const ERROR_MESSAGES = {
  GET: 'Erro ao buscar pedidos',
  CREATE: 'Erro ao criar pedido',
  UPDATE: 'Erro ao atualizar pedido',
  STATUS: 'Erro ao atualizar status',
  DELETE: 'Erro ao excluir pedido'
};

const handleRequest = async (method, url, data, config = {}) => {
  try {
    console.log(`[PurchaseOrder] ${method.toUpperCase()} ${url}`, data);
    const response = await api[method](url, data, config);
    console.log(`[PurchaseOrder] Resposta ${method.toUpperCase()} ${url}:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`${ERROR_MESSAGES[method.toUpperCase()] || 'Erro na operação'} [${url}]`, {
      code: error.code,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
};

const PurchaseOrderService = {
  async getPurchaseOrders({ page = 1, limit = 10, status, supplierId }) {
    try {
      const params = { page, limit, status, supplier_id: supplierId };
      const response = await api.get(ENDPOINTS.BASE, { params });
      
      return {
        data: response.data,
        pagination: {
          total: parseInt(response.headers['x-total-count']),
          page: parseInt(response.headers['x-current-page']),
          limit: parseInt(response.headers['x-per-page'])
        }
      };
    } catch (error) {
      console.error(ERROR_MESSAGES.GET, error);
      throw error;
    }
  },

  async createPurchaseOrder(orderData) {
    return handleRequest('post', ENDPOINTS.BASE, orderData);
  },

  async updatePurchaseOrder(id, updateData) {
    return handleRequest('put', `${ENDPOINTS.BASE}/${id}`, updateData, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000
    });
  },

  async updateOrderStatus(id, statusData) {
    return handleRequest('put', `${ENDPOINTS.BASE}/${id}/status`, statusData);
  },

  async deletePurchaseOrder(id) {
    return handleRequest('delete', `${ENDPOINTS.BASE}/${id}`)
      .then(() => ({ success: true, id }));
  },

  async getStatusHistory(purchaseOrderId) {
    const resp = await api.get(
      `/api/v1/purchase-orders/${purchaseOrderId}/status-history`
    );
    return resp.data;
  },

  async updateOrderStatus(id, statusPayload) {
    const resp = await api.put(
      `/api/v1/purchase-orders/${id}/status`,
      statusPayload
    );
    return resp.data;
  },
};


export default PurchaseOrderService;