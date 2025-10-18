import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { Provider } from 'react-redux';
import { I18nextProvider } from 'react-i18next';

// Core
import { store } from './store';
import theme from './theme';
import i18n from './i18n';

// App
import { AppRoutes } from './app/routes/AppRoutes';
import { AuthProvider } from './core/auth/AuthProvider';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <BrowserRouter>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </BrowserRouter>
        </ThemeProvider>
      </I18nextProvider>
    </Provider>
  );
};

export default App; 