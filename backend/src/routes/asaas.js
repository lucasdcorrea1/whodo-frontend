import express from 'express';
import { createCustomer, createCheckout } from '../services/asaas.js';

const router = express.Router();

router.post('/customer', async (req, res) => {
  try {
    const customer = await createCustomer(req.body);
    res.json(customer);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.errors?.[0]?.description || error.message
    });
  }
});

router.post('/checkout', async (req, res) => {
  try {
    const checkout = await createCheckout(req.body);
    res.json(checkout);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      message: error.response?.data?.errors?.[0]?.description || error.message
    });
  }
});

export default router; 