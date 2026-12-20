import { Users } from 'lucide-react';
import { customersApi } from '../api/client';
import PartyDirectoryPage from '../components/PartyDirectoryPage';

export default function CustomersPage() {
  return (
    <PartyDirectoryPage
      type="customer"
      title="Customer Details"
      subtitle="Manage Cold Coco retail parlours, cafes, distributors, and wholesale customers."
      icon={Users}
      queryKey="customers"
      apiClient={customersApi}
    />
  );
}
