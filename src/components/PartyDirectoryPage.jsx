import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, Eye, Phone, Building2 } from 'lucide-react';
import { getErrorMessage } from '../api/client';
import { formatCurrency } from '../utils/formatters';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';

const emptyPartyForm = {
  name: '',
  address: '',
  number: '',
  contact_person_name: '',
  gst_number: '',
  alternate_name: '',
  alternate_number: '',
  bank_details: '',
  payment_terms: '',
};

export default function PartyDirectoryPage({
  type, // 'vendor' | 'customer'
  title,
  subtitle,
  icon: Icon,
  queryKey,
  apiClient,
}) {
  const isVendor = type === 'vendor';
  const nameField = isVendor ? 'vendor_name' : 'customer_name';
  const nameLabel = isVendor ? 'Vendor Name' : 'Customer Name';

  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewRecord, setViewRecord] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPartyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: records = [], isLoading } = useQuery({
    queryKey: [queryKey],
    queryFn: apiClient.list,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? apiClient.update({ id: editing.id, ...payload }) : apiClient.create(payload),
    onSuccess: () => {
      toast.success(
        editing
          ? `${isVendor ? 'Vendor' : 'Customer'} updated!`
          : `${isVendor ? 'Vendor' : 'Customer'} added!`
      );
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeModal();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: apiClient.remove,
    onSuccess: () => {
      toast.success(`${isVendor ? 'Vendor' : 'Customer'} deleted!`);
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  function openCreate() {
    setEditing(null);
    setForm(emptyPartyForm);
    setModalOpen(true);
  }

  function openEdit(record) {
    setEditing(record);
    setForm({
      name: record[nameField] || '',
      address: record.address || '',
      number: record.number || '',
      contact_person_name: record.contact_person_name || '',
      gst_number: record.gst_number || '',
      alternate_name: record.alternate_name || '',
      alternate_number: record.alternate_number || '',
      bank_details: record.bank_details || '',
      payment_terms: record.payment_terms || '',
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyPartyForm);
  }

  function handleSubmit(e) {
    e.preventDefault();
    saveMutation.mutate({
      [nameField]: form.name,
      address: form.address,
      number: form.number,
      contact_person_name: form.contact_person_name,
      gst_number: form.gst_number,
      alternate_name: form.alternate_name,
      alternate_number: form.alternate_number,
      bank_details: form.bank_details,
      payment_terms: form.payment_terms,
    });
  }

  const filtered = records.filter((r) => {
    const q = search.toLowerCase();
    return (
      (r[nameField] || '').toLowerCase().includes(q) ||
      (r.number || '').toLowerCase().includes(q) ||
      (r.contact_person_name || '').toLowerCase().includes(q) ||
      (r.gst_number || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cocoa-950 flex items-center gap-2.5">
            <Icon className="h-6 w-6 text-caramel-600" />
            {title}
          </h1>
          <p className="text-sm text-cocoa-600 mt-0.5">{subtitle}</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-cocoa">
          <Plus className="h-4 w-4" />
          Add {isVendor ? 'Vendor' : 'Customer'}
        </button>
      </div>

      <div className="cocoa-card p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cocoa-400" />
          <input
            type="text"
            placeholder={`Search ${nameLabel}, Phone, Contact Person, or GST...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cocoa-input pl-10"
          />
        </div>
      </div>

      <div className="cocoa-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="py-3.5 px-4">{nameLabel}</th>
                <th className="py-3.5 px-4">Number</th>
                <th className="py-3.5 px-4">Contact Person</th>
                <th className="py-3.5 px-4">GST Number</th>
                <th className="py-3.5 px-4">Payment Terms</th>
                <th className="py-3.5 px-4 text-right">
                  {isVendor ? 'Total Purchased' : 'Total Sales'}
                </th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-cocoa-500">
                    Loading {title.toLowerCase()}...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-cocoa-500">
                    No {isVendor ? 'vendors' : 'customers'} found.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-cocoa-50/70 transition">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-cocoa-950">{rec[nameField]}</p>
                      {rec.address && (
                        <p className="text-xs text-cocoa-500 truncate max-w-[240px]">
                          {rec.address}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-cocoa-800 font-medium">
                        <Phone className="h-3.5 w-3.5 text-cocoa-500" />
                        {rec.number}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-cocoa-800">
                      {rec.contact_person_name || '—'}
                      {rec.alternate_name && (
                        <p className="text-xs text-cocoa-500">
                          Alt: {rec.alternate_name} ({rec.alternate_number || '—'})
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-cocoa-700">
                      {rec.gst_number || '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      {rec.payment_terms ? (
                        <span className="rounded-lg bg-caramel-100 px-2.5 py-1 text-xs font-semibold text-caramel-600">
                          {rec.payment_terms}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-cocoa-900">
                      {formatCurrency(isVendor ? rec.total_purchased : rec.total_spent)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setViewRecord(rec)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cocoa-200 px-2.5 py-1.5 text-xs font-semibold text-cocoa-800 hover:bg-cocoa-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(rec)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cocoa-200 px-2.5 py-1.5 text-xs font-semibold text-cocoa-800 hover:bg-cocoa-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(rec)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={
          editing
            ? `Edit ${isVendor ? 'Vendor' : 'Customer'}`
            : `Add ${isVendor ? 'Vendor' : 'Customer'}`
        }
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="cocoa-label">{nameLabel} *</label>
              <input
                type="text"
                required
                placeholder={isVendor ? 'e.g., Velvet Bean Cocoa Traders' : 'e.g., ChocoChill Parlour'}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Number (Phone) *</label>
              <input
                type="text"
                required
                placeholder="Primary phone number"
                value={form.number}
                onChange={(e) => setForm({ ...form, number: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Contact Person Name</label>
              <input
                type="text"
                placeholder="Primary contact person"
                value={form.contact_person_name}
                onChange={(e) => setForm({ ...form, contact_person_name: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">GST Number</label>
              <input
                type="text"
                placeholder="e.g., 24AAACV1234F1Z5"
                value={form.gst_number}
                onChange={(e) => setForm({ ...form, gst_number: e.target.value.toUpperCase() })}
                className="cocoa-input font-mono uppercase"
              />
            </div>

            <div>
              <label className="cocoa-label">Payment Terms</label>
              <input
                type="text"
                placeholder="e.g., Cash, Net 7 Days, Net 15 Days"
                value={form.payment_terms}
                onChange={(e) => setForm({ ...form, payment_terms: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Alternate Name</label>
              <input
                type="text"
                placeholder="Secondary contact name"
                value={form.alternate_name}
                onChange={(e) => setForm({ ...form, alternate_name: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Alternate Number</label>
              <input
                type="text"
                placeholder="Secondary phone number"
                value={form.alternate_number}
                onChange={(e) => setForm({ ...form, alternate_number: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="cocoa-label">Address</label>
              <textarea
                rows={2}
                placeholder="Full street address, city, state, pincode"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="cocoa-label">Bank Details</label>
              <textarea
                rows={2}
                placeholder="Bank Name, Account Number, IFSC Code, Branch"
                value={form.bank_details}
                onChange={(e) => setForm({ ...form, bank_details: e.target.value })}
                className="cocoa-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-outline-cocoa">
              Cancel
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-cocoa">
              {saveMutation.isPending
                ? 'Saving...'
                : editing
                ? `Update ${isVendor ? 'Vendor' : 'Customer'}`
                : `Save ${isVendor ? 'Vendor' : 'Customer'}`}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal
        open={Boolean(viewRecord)}
        onClose={() => setViewRecord(null)}
        title={viewRecord?.[nameField] || ''}
        subtitle={isVendor ? 'Vendor Profile & Bank Details' : 'Customer Profile & Bank Details'}
        maxWidth="max-w-lg"
      >
        {viewRecord && (
          <div className="space-y-3 text-sm">
            {[
              [nameLabel, viewRecord[nameField]],
              ['Address', viewRecord.address],
              ['Number', viewRecord.number],
              ['Contact Person Name', viewRecord.contact_person_name],
              ['GST Number', viewRecord.gst_number],
              ['Alternate Name', viewRecord.alternate_name],
              ['Alternate Number', viewRecord.alternate_number],
              ['Bank Details', viewRecord.bank_details],
              ['Payment Terms', viewRecord.payment_terms],
            ].map(([label, val]) => (
              <div
                key={label}
                className="flex flex-col sm:flex-row sm:justify-between gap-1 rounded-xl bg-cocoa-50 px-4 py-2.5 border border-cocoa-100"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-cocoa-600">
                  {label}
                </span>
                <span className="font-medium text-cocoa-950 sm:text-right">{val || '—'}</span>
              </div>
            ))}
            <div className="flex items-center justify-between rounded-xl bg-cocoa-900 text-cream-50 px-4 py-3 mt-2">
              <span className="text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-caramel-400" />
                {isVendor ? 'Total GRN Purchases' : 'Total Cold Coco Sales'}
              </span>
              <span className="font-bold text-base text-caramel-300">
                {formatCurrency(isVendor ? viewRecord.total_purchased : viewRecord.total_spent)}
              </span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        loading={deleteMutation.isPending}
        message={`Delete ${isVendor ? 'vendor' : 'customer'} "${deleteTarget?.[nameField]}"?`}
      />
    </div>
  );
}
