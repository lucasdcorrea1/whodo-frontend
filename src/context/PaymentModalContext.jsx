import React, { createContext, useContext, useState } from 'react';

const PaymentModalContext = createContext();

export const PaymentModalProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return (
    <PaymentModalContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
    </PaymentModalContext.Provider>
  );
};

export const usePaymentModal = () => {
  const context = useContext(PaymentModalContext);
  if (!context) {
    throw new Error('usePaymentModal deve ser usado dentro de um PaymentModalProvider');
  }
  return context;
}; 