import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#2E180C',
            color: '#FAF3EB',
            borderRadius: '12px',
            border: '1px solid #6D3C1D',
            fontSize: '13px',
          },
          success: {
            iconTheme: {
              primary: '#E5A24C',
              secondary: '#2E180C',
            },
          },
        }}
      />
    </QueryClientProvider>
  </React.StrictMode>
);
