import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Plus,
  Trash2,
  Printer,
  Search,
  ClipboardCheck,
  PlusCircle,
  X,
} from 'lucide-react';
import { grnsApi, itemsApi, vendorsApi, getErrorMessage } from '../api/client';
import { formatCurrency, formatDate, formatQty, todayISO } from '../utils/formatters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import GrnPrintModal from '../components/GrnPrintModal';

const emptyLine = () => ({
  item_id: '',
  item_quantity: '',
  uom: '',
  item_value: '',
});

export default function GrnPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [printGrn, setPrintGrn] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    grn_no: '',
    grn_date: todayISO(),
    vendor_id: '',
    vendor_bill_no: '',
    vendor_bill_date: todayISO(),
    notes: '',
    items: [emptyLine()],
  });

  const { data: grns = [], isLoading } = useQuery({
    queryKey: ['grns'],
    queryFn: grnsApi.list,
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: vendorsApi.list,
  });

  const { data: items = [] } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.list,
  });

  const createMutation = useMutation({
    mutationFn: grnsApi.create,
    onSuccess: async (created) => {
      toast.success(`GRN ${created.grn_no} saved & stock updated!`);
      queryClient.invalidateQueries({ queryKey: ['grns'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      queryClient.invalidateQueries({ queryKey: ['stock-report'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setCreateOpen(false);
      try {
        const full = await grnsApi.getOne(created.id);
        setPrintGrn(full);
      } catch {
        // Ignore if preview fetch fails
      }
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: grnsApi.remove,
    onSuccess: () => {
      toast.success('GRN deleted and stock reversed.');
      queryClient.invalidateQueries({ queryKey: ['grns'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      queryClient.invalidateQueries({ queryKey: ['stock-report'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  async function openCreateModal() {
    let nextNo = '';
    try {
      const res = await grnsApi.nextNumber();
      nextNo = res.grn_no;
    } catch {
      nextNo = '';
    }
    setForm({
      grn_no: nextNo,
      grn_date: todayISO(),
      vendor_id: vendors[0]?.id ? String(vendors[0].id) : '',
      vendor_bill_no: '',
      vendor_bill_date: todayISO(),
      notes: '',
      items: [emptyLine()],
    });
    setCreateOpen(true);
  }

  function updateLine(index, field, value) {
    setForm((prev) => {
      const updated = prev.items.map((line, i) => {
        if (i !== index) return line;
        const nextLine = { ...line, [field]: value };
        if (field === 'item_id') {
          const matched = items.find((it) => String(it.id) === String(value));
          nextLine.uom = matched ? matched.uom : '';
          if (matched && !nextLine.item_value && Number(matched.avg_cost) > 0) {
            nextLine.item_value = String(matched.avg_cost);
          }
        }
        return nextLine;
      });
      return { ...prev, items: updated };
    });
  }

  function addLine() {
    setForm((prev) => ({ ...prev, items: [...prev.items, emptyLine()] }));
  }

  function removeLine(index) {
    setForm((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((_, i) => i !== index) : prev.items,
    }));
  }

  async function handleOpenPrint(grnId) {
    try {
      const full = await grnsApi.getOne(grnId);
      setPrintGrn(full);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    createMutation.mutate({
      ...form,
      vendor_id: Number(form.vendor_id),
      items: form.items.map((line) => ({
        item_id: Number(line.item_id),
        item_quantity: Number(line.item_quantity),
        uom: line.uom,
        item_value: Number(line.item_value),
      })),
    });
  }

  const grandTotal = form.items.reduce(
    (sum, line) => sum + (Number(line.item_quantity) || 0) * (Number(line.item_value) || 0),
    0
  );

  const filtered = grns.filter((g) => {
    const q = search.toLowerCase();
    return (
      g.grn_no.toLowerCase().includes(q) ||
      g.vendor_name.toLowerCase().includes(q) ||
      g.vendor_bill_no.toLowerCase().includes(q) ||
      (g.items || []).some((it) => it.item_name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cocoa-950 flex items-center gap-2.5">
            <ClipboardCheck className="h-6 w-6 text-caramel-600" />
            GRN — Goods Receipt Note
          </h1>
          <p className="text-sm text-cocoa-600 mt-0.5">
            Record vendor purchases, automatically add stock, and print Own Record &amp; Vendor Copies.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-cocoa">
          <Plus className="h-4 w-4" />
          Create GRN
        </button>
      </div>

      {/* Search */}
      <div className="cocoa-card p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cocoa-400" />
          <input
            type="text"
            placeholder="Search GRN No., Vendor Name, Vendor Bill No., or Item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cocoa-input pl-10"
          />
        </div>
      </div>

      {/* GRN List */}
      <div className="cocoa-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="py-3.5 px-4">GRN No. &amp; Date</th>
                <th className="py-3.5 px-4">Vendor Name</th>
                <th className="py-3.5 px-4">Vendor Bill No. &amp; Date</th>
                <th className="py-3.5 px-4">Items (Qty × Value)</th>
                <th className="py-3.5 px-4 text-right">Total Value</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-cocoa-500">
                    Loading GRNs...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-cocoa-500">
                    No GRNs recorded yet. Click &ldquo;Create GRN&rdquo; after purchasing items from a vendor.
                  </td>
                </tr>
              ) : (
                filtered.map((grn) => (
                  <tr key={grn.id} className="hover:bg-cocoa-50/70 transition align-top">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-bold text-cocoa-950 font-mono text-xs">{grn.grn_no}</p>
                      <p className="text-xs text-cocoa-500 mt-0.5">{formatDate(grn.grn_date)}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-cocoa-900">{grn.vendor_name}</p>
                      <p className="text-xs text-cocoa-500">{grn.vendor_number}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-cocoa-800">{grn.vendor_bill_no}</p>
                      <p className="text-xs text-cocoa-500">{formatDate(grn.vendor_bill_date)}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        {(grn.items || []).map((line) => (
                          <div
                            key={line.id}
                            className="flex flex-wrap items-center gap-2 text-xs bg-cocoa-50 rounded-lg px-2.5 py-1 border border-cocoa-100"
                          >
                            <span className="font-semibold text-cocoa-900">{line.item_name}</span>
                            <span className="text-cocoa-600">
                              {formatQty(line.item_quantity)} {line.uom} ×{' '}
                              {formatCurrency(line.item_value)}
                            </span>
                            <span className="font-bold text-cocoa-900 ml-auto">
                              {formatCurrency(line.total_value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-cocoa-950 whitespace-nowrap">
                      {formatCurrency(grn.total_value)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => handleOpenPrint(grn.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-caramel-100 border border-caramel-300 px-2.5 py-1.5 text-xs font-semibold text-cocoa-900 hover:bg-caramel-200"
                        title="Print Own Record & Vendor Copy"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Print Copies
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(grn)}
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

      {/* Create GRN Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Goods Receipt Note (GRN)"
        subtitle="Creates record for your store & vendor copy and increases stock"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="cocoa-label">GRN No. *</label>
              <input
                type="text"
                required
                value={form.grn_no}
                onChange={(e) => setForm({ ...form, grn_no: e.target.value })}
                className="cocoa-input font-mono"
              />
            </div>

            <div>
              <label className="cocoa-label">GRN Date *</label>
              <input
                type="date"
                required
                value={form.grn_date}
                onChange={(e) => setForm({ ...form, grn_date: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Vendor Name *</label>
              <select
                required
                value={form.vendor_id}
                onChange={(e) => setForm({ ...form, vendor_id: e.target.value })}
                className="cocoa-input"
              >
                <option value="">Select Vendor</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vendor_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="cocoa-label">Vendor Bill No. *</label>
              <input
                type="text"
                required
                placeholder="e.g., VB-2041"
                value={form.vendor_bill_no}
                onChange={(e) => setForm({ ...form, vendor_bill_no: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Vendor Bill Date *</label>
              <input
                type="date"
                required
                value={form.vendor_bill_date}
                onChange={(e) => setForm({ ...form, vendor_bill_date: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Notes / Remarks</label>
              <input
                type="text"
                placeholder="Optional batch or transport note"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="cocoa-input"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="rounded-2xl border border-cocoa-200 bg-cocoa-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-sm text-cocoa-900">Purchased Items</h4>
              <button
                type="button"
                onClick={addLine}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cocoa-900 px-3 py-1.5 text-xs font-semibold text-cream-50 hover:bg-cocoa-800"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Add Item Row
              </button>
            </div>

            <div className="space-y-3">
              {form.items.map((line, index) => {
                const lineTotal =
                  (Number(line.item_quantity) || 0) * (Number(line.item_value) || 0);
                return (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl bg-white p-3 border border-cocoa-200"
                  >
                    <div className="sm:col-span-4">
                      <label className="cocoa-label">Item Name *</label>
                      <select
                        required
                        value={line.item_id}
                        onChange={(e) => updateLine(index, 'item_id', e.target.value)}
                        className="cocoa-input"
                      >
                        <option value="">Select Item</option>
                        {items.map((it) => (
                          <option key={it.id} value={it.id}>
                            {it.item_name} ({it.item_code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="cocoa-label">Item Quantity *</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0.001"
                        required
                        placeholder="0"
                        value={line.item_quantity}
                        onChange={(e) => updateLine(index, 'item_quantity', e.target.value)}
                        className="cocoa-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="cocoa-label">UoM *</label>
                      <input
                        type="text"
                        required
                        placeholder="UoM"
                        value={line.uom}
                        onChange={(e) => updateLine(index, 'uom', e.target.value)}
                        className="cocoa-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="cocoa-label">Item Value (Rate) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        value={line.item_value}
                        onChange={(e) => updateLine(index, 'item_value', e.target.value)}
                        className="cocoa-input"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between gap-2">
                      <div className="flex-1">
                        <label className="cocoa-label">Total Value</label>
                        <div className="rounded-xl bg-cocoa-100 px-3 py-2.5 text-xs font-bold text-cocoa-950 text-right">
                          {formatCurrency(lineTotal)}
                        </div>
                      </div>
                      {form.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLine(index)}
                          className="mt-5 rounded-lg p-2 text-red-600 hover:bg-red-50"
                          title="Remove row"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end items-center gap-4 pt-2 border-t border-cocoa-200">
              <span className="text-xs font-bold uppercase tracking-wider text-cocoa-700">
                GRN Total Value:
              </span>
              <span className="text-lg font-bold text-cocoa-950">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-outline-cocoa">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-cocoa">
              {createMutation.isPending ? 'Saving GRN...' : 'Save GRN & Open Print Copies'}
            </button>
          </div>
        </form>
      </Modal>

      <GrnPrintModal
        open={Boolean(printGrn)}
        onClose={() => setPrintGrn(null)}
        grn={printGrn}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        loading={deleteMutation.isPending}
        message={`Delete GRN "${deleteTarget?.grn_no}"? This will reverse the received stock quantities.`}
      />
    </div>
  );
}
