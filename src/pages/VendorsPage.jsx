import { Truck } from 'lucide-react';
import { vendorsApi } from '../api/client';
import PartyDirectoryPage from '../components/PartyDirectoryPage';

export default function VendorsPage() {
  return (
    <PartyDirectoryPage
      type="vendor"
      title="Vendor Details"
      subtitle="Manage cocoa, dairy, toppings, and packaging suppliers with GST & bank details."
      icon={Truck}
      queryKey="vendors"
      apiClient={vendorsApi}
    />
  );
}
