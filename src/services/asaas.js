const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const createCheckout = async (checkoutData) => {
  try {
    const response = await fetch(`${API_URL}/api/asaas/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(checkoutData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao criar checkout');
    }

    return await response.json();
  } catch (error) {
    console.error('Erro no serviço Asaas:', error);
    throw error;
  }
};

export const createCustomer = async (customerData) => {
  try {
    const response = await fetch(`${API_URL}/api/asaas/customer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(customerData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Erro ao criar cliente');
    }

    return await response.json();
  } catch (error) {
    console.error('Erro no serviço Asaas:', error);
    throw error;
  }
}; 