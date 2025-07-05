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
// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

export default function App() {
  useGoogleAnalytics();
  useMetaPixel();
  return (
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
                <ScrollTop>
                  <RouterProvider router={router} />
                </ScrollTop>
              </CardsProvider>
            </WorkspaceStatusProvider>
          </MenuProvider>
         </PermissionsProvider> 
        </AuthProvider>
      </CompanyProvider>
    </ThemeCustomization>
  );
}
