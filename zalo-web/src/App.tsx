import React from 'react';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import appRoutes from './routes/index';

const router = createBrowserRouter([
  {
    element: <Outlet />,
    children: appRoutes
  }
])

function App() {
  return <RouterProvider router={router} />;
}

export default App;
