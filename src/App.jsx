import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import CategoriesPage from './pages/CategoriesPage';
import ItemsPage from './pages/ItemsPage';
import VendorsPage from './pages/VendorsPage';
import CustomersPage from './pages/CustomersPage';
import GrnPage from './pages/GrnPage';
import SalesPage from './pages/SalesPage';
import StockReportPage from './pages/StockReportPage';
import SalesReportCustomerPage from './pages/SalesReportCustomerPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="items" element={<ItemsPage />} />
          <Route path="vendors" element={<VendorsPage />} />
          <Route path="customers" element={<CustomersPage />} />
          <Route path="grn" element={<GrnPage />} />
          <Route path="sales" element={<SalesPage />} />
          <Route path="stock-report" element={<StockReportPage />} />
          <Route path="sales-report" element={<SalesReportCustomerPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
