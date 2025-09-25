// index.jsx
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { BrowserRouter } from 'react-router-dom';
import AppContextProvider from './Context/AppContex.jsx';
import { AuthContextProvider, AuthContext } from './Context/AuthContex.jsx';
import { AppointmentsProvider } from './Context/AppointmentContext.jsx';
import React, { useContext } from 'react';

function AppointmentsWrapper({ children }) {
  const { user } = useContext(AuthContext);
  return (
    <AppointmentsProvider userEmail={user?.email || null}>
      {children}
    </AppointmentsProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthContextProvider>
      <AppointmentsWrapper>
        <AppContextProvider>
          <App />
        </AppContextProvider>
      </AppointmentsWrapper>
    </AuthContextProvider>
  </BrowserRouter>
);
