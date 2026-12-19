import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './core/styles/base.css';
import App from './App.jsx';
import { ThemeProvider } from './core/context/ThemeContext.jsx';
import { ToastProvider } from './core/context/ToastContext.jsx';
import { DataProvider } from './core/context/DataContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <DataProvider>
            <App />
          </DataProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
