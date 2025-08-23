import { RouterProvider } from 'react-router-dom';

import ThemeCustomization from 'themes';
import router from 'routes/index'
import ScrollTop from 'components/ScrollTop';
import { AuthProvider } from 'contexts/auth-reducer/auth';
import { CardsProvider } from 'contexts/card/cards';
import { WorkspaceStatusProvider } from 'contexts/workspace/WorkspaceStatusContext';
import { ToastContainer } from 'react-toastify';
import { CompanyProvider } from 'contexts/company/CompanyContext';
import { MenuProvider } from 'contexts/menu/MenuContext';
import { PermissionsProvider } from 'contexts/permissions/PermissionsContext';
import { useGoogleAnalytics } from './hooks/useGoogleAnalytics';
import { useMetaPixel } from './hooks/useMetaPixel';
import React, { useEffect } from 'react';
import PaymentModal from './components/PaymentModal';
import { PaymentModalProvider, usePaymentModal } from './context/PaymentModalContext';
import { addPaymentInterceptor } from './utils/paymentInterceptor';
import apiAccounts from './utils/api_accounts';
import apiAuth from './utils/api_auth';
import apiCategory from './utils/api_category';
import apiCdn from './utils/api_cdn';
import apiComment from './utils/api_comment';
import apiCompany from './utils/api_company';
import apiPermissions from './utils/api_permissions';
import apiCustomer from './utils/api_customer';
import apiKanban from './utils/api_kanban';
import apiOrders from './utils/api_orders';
import apiProducts from './utils/api_products';
import apiPurchaseOrder from './utils/api_Purchase_Order';
import apiSector from './utils/api_sector';
import apiStockGroup from './utils/api_stock_group';
import apiSupplier from './utils/api_supplier';
import apiTracking from './utils/api_tracking';

// Componente para configurar os interceptors
const InterceptorSetup = () => {
  const { openModal } = usePaymentModal();

  useEffect(() => {
    // Lista de todas as instâncias de API
    const apiInstances = [
      apiAccounts,
      apiAuth,
      apiCategory,
      apiCdn,
      apiComment,
      apiCompany,
      apiPermissions,
      apiCustomer,
      apiKanban,
      apiOrders,
      apiProducts,
      apiPurchaseOrder,
      apiSector,
      apiStockGroup,
      apiSupplier,
      apiTracking
    ];

    // Adiciona o interceptor de pagamento em todas as instâncias do axios
    apiInstances.forEach(api => {
      if (api.interceptors) {
        addPaymentInterceptor(api, openModal);
      }
    });
  }, [openModal]);

  return null;
};

// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

function App() {
  useGoogleAnalytics();
  useMetaPixel();
  return (
    <PaymentModalProvider>
      <ThemeCustomization>
        <CompanyProvider>
          <AuthProvider>
            <PermissionsProvider>
            <MenuProvider>
              <WorkspaceStatusProvider>
                <CardsProvider>
                  <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    newestOnTop
                    closeOnClick
                    rtl={false}
                    pauseOnFocusLoss={false}
                    pauseOnHover={false}
                    draggable
                    progressStyle={{
                      background: 'linear-gradient(90deg, pink, yellow, blue)'
                    }}
                  />
                  <InterceptorSetup />
                  <ScrollTop>
                    <RouterProvider router={router} />
                  </ScrollTop>
                  <PaymentModal />
                </CardsProvider>
              </WorkspaceStatusProvider>
            </MenuProvider>
           </PermissionsProvider>
          </AuthProvider>
        </CompanyProvider>
      </ThemeCustomization>
    </PaymentModalProvider>
  );
}

export default App;
