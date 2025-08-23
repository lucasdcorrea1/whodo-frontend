import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_PLAN,
  withCredentials: false
});

class PlanService {
  static async getAvailablePlans() {
    const response = await api.get('/api/v1/plans/available');
    return response.data;
  }
}

export default PlanService; 