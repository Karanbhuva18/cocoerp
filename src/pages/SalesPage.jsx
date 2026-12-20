import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Plus,
  Trash2,
  Printer,
  Search,
  ShoppingBag,
  PlusCircle,
  X,
} from 'lucide-react';
import { customersApi, itemsApi, salesApi, getErrorMessage } from '../api/client';
import { formatCurrency, formatDate, formatQty, todayISO } from '../utils/formatters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import SaleInvoiceModal from '../components/SaleInvoiceModal';

const emptyLine = () => ({
  item_id: '',
  item_qty: '',
  item_price: '',
  uom: '',
});

export default function SalesPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('sales'); // 'sales' | 'item-sales'
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [printSale, setPrintSale] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    sale_no: '',
    sale_date: todayISO(),
    customer_id: '',
    payment_status: 'Paid',
    notes: '',
    items: [emptyLine()],
  });

  const { data: sales = [], isLoading: salesLoading } = useQuery({
    queryKey: ['sales'],
    queryFn: salesApi.list,
  });

  const { data: itemSales = [], isLoading: itemSalesLoading } = useQuery({
    queryKey: ['item-sales'],
    queryFn: salesApi.listItemSales,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: customersApi.list,
  });

  const { data: items = [] } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.list,
  });

  const createMutation = useMutation({
    mutationFn: salesApi.create,
    onSuccess: async (created) => {
      toast.success(`Sale ${created.sale_no} recorded & stock updated!`);
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['item-sales'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['stock-report'] });
      queryClient.invalidateQueries({ queryKey: ['sales-report'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setCreateOpen(false);
      try {
        const full = await salesApi.getOne(created.id);
        setPrintSale(full);
      } catch {
        // Ignore
      }
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const statusMutation = useMutation({
    mutationFn: salesApi.updatePaymentStatus,
    onSuccess: () => {
      toast.success('Payment status updated!');
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['item-sales'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: salesApi.remove,
    onSuccess: () => {
      toast.success('Sale deleted and stock restored.');
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['item-sales'] });
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['stock-report'] });
      queryClient.invalidateQueries({ queryKey: ['sales-report'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  async function openCreateModal() {
    let nextNo = '';
    try {
      const res = await salesApi.nextNumber();
      nextNo = res.sale_no;
    } catch {
      nextNo = '';
    }
    setForm({
      sale_no: nextNo,
      sale_date: todayISO(),
      customer_id: customers[0]?.id ? String(customers[0].id) : '',
      payment_status: 'Paid',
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
          nextLine.item_price = matched ? String(matched.sales_price) : '';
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

  async function handleOpenPrint(saleId) {
    try {
      const full = await salesApi.getOne(saleId);
      setPrintSale(full);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    createMutation.mutate({
      ...form,
      customer_id: Number(form.customer_id),
      items: form.items.map((line) => ({
        item_id: Number(line.item_id),
        item_qty: Number(line.item_qty),
        item_price: Number(line.item_price),
        uom: line.uom,
      })),
    });
  }

  const grandTotal = form.items.reduce(
    (sum, line) => sum + (Number(line.item_qty) || 0) * (Number(line.item_price) || 0),
    0
  );

  const q = search.toLowerCase();
  const filteredSales = sales.filter(
    (s) =>
      s.sale_no.toLowerCase().includes(q) ||
      s.customer_name.toLowerCase().includes(q) ||
      (s.items || []).some((it) => it.item_name.toLowerCase().includes(q))
  );

  const filteredItemSales = itemSales.filter(
    (row) =>
      row.item_name.toLowerCase().includes(q) ||
      row.customer_name.toLowerCase().includes(q) ||
      row.sale_no.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cocoa-950 flex items-center gap-2.5">
            <ShoppingBag className="h-6 w-6 text-caramel-600" />
            Sales &amp; Item Sales
          </h1>
          <p className="text-sm text-cocoa-600 mt-0.5">
            Record Cold Coco customer orders, automatically deduct stock, and view Item Sales register.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-caramel">
          <Plus className="h-4 w-4" />
          New Sale / Bill
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="cocoa-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-xl bg-cocoa-100 p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('sales')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'sales'
                ? 'bg-cocoa-900 text-cream-50 shadow-sm'
                : 'text-cocoa-700 hover:text-cocoa-950'
            }`}
          >
            Sales Invoices ({sales.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('item-sales')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'item-sales'
                ? 'bg-cocoa-900 text-cream-50 shadow-sm'
                : 'text-cocoa-700 hover:text-cocoa-950'
            }`}
          >
            Item Sales ({itemSales.length})
          </button>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cocoa-400" />
          <input
            type="text"
            placeholder="Search Customer Name, Item Name, or Invoice No..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cocoa-input pl-10"
          />
        </div>
      </div>

      {/* Tab 1: Sales Invoices */}
      {activeTab === 'sales' && (
        <div className="cocoa-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="py-3.5 px-4">Invoice &amp; Date</th>
                  <th className="py-3.5 px-4">Customer Name</th>
                  <th className="py-3.5 px-4">Items (QTY × Price)</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4 text-right">Total Value</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-100">
                {salesLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-cocoa-500">
                      Loading sales...
                    </td>
                  </tr>
                ) : filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-cocoa-500">
                      No sales recorded yet. Click &ldquo;New Sale / Bill&rdquo; to create one.
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-cocoa-50/70 transition align-top">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-bold font-mono text-xs text-cocoa-950">{sale.sale_no}</p>
                        <p className="text-xs text-cocoa-500 mt-0.5">{formatDate(sale.sale_date)}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-cocoa-900">{sale.customer_name}</p>
                        <p className="text-xs text-cocoa-500">{sale.customer_number}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {(sale.items || []).map((line) => (
                            <div
                              key={line.id}
                              className="flex flex-wrap items-center gap-2 text-xs bg-cocoa-50 rounded-lg px-2.5 py-1 border border-cocoa-100"
                            >
                              <span className="font-semibold text-cocoa-900">{line.item_name}</span>
                              <span className="text-cocoa-600">
                                {formatQty(line.item_qty)} {line.uom} ×{' '}
                                {formatCurrency(line.item_price)}
                              </span>
                              <span className="font-bold text-cocoa-900 ml-auto">
                                {formatCurrency(line.total_value)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={sale.payment_status}
                          onChange={(e) =>
                            statusMutation.mutate({
                              id: sale.id,
                              payment_status: e.target.value,
                            })
                          }
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold border focus:outline-none ${
                            sale.payment_status === 'Paid'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : sale.payment_status === 'Partial'
                              ? 'bg-amber-50 border-amber-200 text-amber-800'
                              : 'bg-red-50 border-red-200 text-red-700'
                          }`}
                        >
                          <option value="Paid">Paid</option>
                          <option value="Pending">Pending</option>
                          <option value="Partial">Partial</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-cocoa-950 whitespace-nowrap">
                        {formatCurrency(sale.total_value)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleOpenPrint(sale.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-cocoa-100 border border-cocoa-200 px-2.5 py-1.5 text-xs font-semibold text-cocoa-900 hover:bg-cocoa-200"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Bill
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sale)}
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
      )}

      {/* Tab 2: Item Sales (Matches "Item Sales" entity: Item Name, Customer Name, Item Qty, Total Value) */}
      {activeTab === 'item-sales' && (
        <div className="cocoa-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="py-3.5 px-4">Item Name</th>
                  <th className="py-3.5 px-4">Customer Name</th>
                  <th className="py-3.5 px-4">Invoice &amp; Date</th>
                  <th className="py-3.5 px-4 text-right">Item Qty</th>
                  <th className="py-3.5 px-4">UoM</th>
                  <th className="py-3.5 px-4 text-right">Item Price</th>
                  <th className="py-3.5 px-4 text-right">Total Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-100">
                {itemSalesLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-cocoa-500">
                      Loading item sales...
                    </td>
                  </tr>
                ) : filteredItemSales.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-cocoa-500">
                      No item sales found.
                    </td>
                  </tr>
                ) : (
                  filteredItemSales.map((row) => (
                    <tr key={row.id} className="hover:bg-cocoa-50/70 transition">
                      <td className="py-3.5 px-4 font-semibold text-cocoa-950">
                        {row.item_name}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-cocoa-800">
                        {row.customer_name}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-cocoa-600">
                        <span className="font-mono font-semibold text-cocoa-800">
                          {row.sale_no}
                        </span>{' '}
                        • {formatDate(row.sale_date)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-cocoa-950">
                        {formatQty(row.item_qty)}
                      </td>
                      <td className="py-3.5 px-4 text-cocoa-700">{row.uom}</td>
                      <td className="py-3.5 px-4 text-right text-cocoa-800">
                        {formatCurrency(row.item_price)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-cocoa-950">
                        {formatCurrency(row.total_value)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Sale Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Cold Coco Sale"
        subtitle="Select customer and items — stock is verified & deducted automatically"
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="cocoa-label">Sale / Bill No. *</label>
              <input
                type="text"
                required
                value={form.sale_no}
                onChange={(e) => setForm({ ...form, sale_no: e.target.value })}
                className="cocoa-input font-mono"
              />
            </div>

            <div>
              <label className="cocoa-label">Sale Date *</label>
              <input
                type="date"
                required
                value={form.sale_date}
                onChange={(e) => setForm({ ...form, sale_date: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Customer Name *</label>
              <select
                required
                value={form.customer_id}
                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                className="cocoa-input"
              >
                <option value="">Select Customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.customer_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="cocoa-label">Payment Status</label>
              <select
                value={form.payment_status}
                onChange={(e) => setForm({ ...form, payment_status: e.target.value })}
                className="cocoa-input"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Partial">Partial</option>
              </select>
            </div>
          </div>

          {/* Line Items */}
          <div className="rounded-2xl border border-cocoa-200 bg-cocoa-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-sm text-cocoa-900">Sale Items</h4>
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
                const selectedItem = items.find((it) => String(it.id) === String(line.item_id));
                const lineTotal =
                  (Number(line.item_qty) || 0) * (Number(line.item_price) || 0);
                return (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end rounded-xl bg-white p-3 border border-cocoa-200"
                  >
                    <div className="sm:col-span-4">
                      <label className="cocoa-label">
                        Item *{' '}
                        {selectedItem && (
                          <span className="ml-1 font-normal normal-case text-emerald-700">
                            (Stock: {formatQty(selectedItem.current_stock)} {selectedItem.uom})
                          </span>
                        )}
                      </label>
                      <select
                        required
                        value={line.item_id}
                        onChange={(e) => updateLine(index, 'item_id', e.target.value)}
                        className="cocoa-input"
                      >
                        <option value="">Select Item</option>
                        {items.map((it) => (
                          <option key={it.id} value={it.id}>
                            {it.item_name} — Stock: {formatQty(it.current_stock)} {it.uom}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="cocoa-label">Item QTY *</label>
                      <input
                        type="number"
                        step="0.001"
                        min="0.001"
                        required
                        placeholder="0"
                        value={line.item_qty}
                        onChange={(e) => updateLine(index, 'item_qty', e.target.value)}
                        className="cocoa-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="cocoa-label">UoM *</label>
                      <input
                        type="text"
                        required
                        value={line.uom}
                        onChange={(e) => updateLine(index, 'uom', e.target.value)}
                        className="cocoa-input"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="cocoa-label">Item Price *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        value={line.item_price}
                        onChange={(e) => updateLine(index, 'item_price', e.target.value)}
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

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-cocoa-200">
              <input
                type="text"
                placeholder="Optional order notes / delivery remarks..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="cocoa-input sm:max-w-sm"
              />
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-wider text-cocoa-700">
                  Total Bill Value:
                </span>
                <span className="text-lg font-bold text-cocoa-950">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-outline-cocoa">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-caramel">
              {createMutation.isPending ? 'Recording Sale...' : 'Save Sale & Print Bill'}
            </button>
          </div>
        </form>
      </Modal>

      <SaleInvoiceModal
        open={Boolean(printSale)}
        onClose={() => setPrintSale(null)}
        sale={printSale}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        loading={deleteMutation.isPending}
        message={`Delete sale "${deleteTarget?.sale_no}"? Sold quantities will be restored back to stock.`}
      />
    </div>
  );
}
