// Função para adicionar o interceptor de pagamento
export const addPaymentInterceptor = (axiosInstance, openModalCallback) => {
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 402) {
        // Abre a modal de pagamento usando o callback
        openModalCallback();
        
        // Rejeita a promise com uma mensagem personalizada
        return Promise.reject({
          ...error,
          message: 'É necessário um plano ativo para acessar este recurso.'
        });
      }
      return Promise.reject(error);
    }
  );
}; 