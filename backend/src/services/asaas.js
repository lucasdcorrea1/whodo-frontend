import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const ASAAS_API = axios.create({
  baseURL: process.env.ASAAS_ENVIRONMENT === 'production'
    ? 'https://api.asaas.com/v3'
    : 'https://api-sandbox.asaas.com/v3',
  headers: {
    'access_token': process.env.ASAAS_API_KEY
  }
});

export const createCustomer = async (customerData) => {
  try {
    const response = await ASAAS_API.post('/customers', {
      name: customerData.name,
      email: customerData.email,
      phone: customerData.phone,
      cpfCnpj: customerData.cpfCnpj,
      postalCode: customerData.postalCode,
      addressNumber: customerData.addressNumber,
      complement: customerData.complement
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao criar cliente no Asaas:', error.response?.data || error.message);
    throw error;
  }
};

export const createCheckout = async (checkoutData) => {
  try {
    const response = await ASAAS_API.post('/checkouts', {
      // customer: checkoutData.customer,
      billingTypes: ['CREDIT_CARD'],
      chargeTypes: ['DETACHED'],
      name: checkoutData.name || 'Checkout',
      description: checkoutData.description,
      externalReference: checkoutData.externalReference,
      value: checkoutData.value,
      items: [
        {
          name: checkoutData.description,
          value: checkoutData.value,
          quantity: 1
        }
      ],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      successUrl: checkoutData.successUrl,
      failUrl: checkoutData.failUrl,
      callback: {
        successUrl: 'https://www.google.com',
        cancelUrl: 'https://www.google.com',
        expiredUrl: 'https://www.google.com',
      }
    });

    return response.data;
  } catch (error) {
    console.log({error});
    
    console.error('Erro ao criar checkout no Asaas:', error.response?.data || error.message);
    throw error;
  }
}; 