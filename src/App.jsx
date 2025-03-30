import { RouterProvider } from 'react-router-dom';

import ThemeCustomization from 'themes';
import router from 'routes/index'
import ScrollTop from 'components/ScrollTop';
import { AuthProvider } from 'contexts/auth-reducer/auth';
import { CardsProvider } from 'contexts/card/cards';
import { ToastContainer } from 'react-toastify';
import { CompanyProvider } from 'contexts/company/CompanyContext';

// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      <CompanyProvider>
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
        <AuthProvider>
          <CardsProvider>
            <ScrollTop>
              <RouterProvider router={router} />
            </ScrollTop>
          </CardsProvider>
        </AuthProvider>
      </CompanyProvider>
    </ThemeCustomization>
  );
}
