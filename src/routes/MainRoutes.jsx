import AuthRegister from 'pages/authentication/auth-forms/AuthRegister';

const MainRoutes = {
  path: '/',
  children: [
    {
      path: '/register',
      element: <AuthRegister />
    },
  ]
}; 