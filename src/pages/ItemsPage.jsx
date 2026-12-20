import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, Package } from 'lucide-react';
import { categoriesApi, itemsApi, getErrorMessage } from '../api/client';
import { formatCurrency, formatQty } from '../utils/formatters';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const UOM_OPTIONS = ['Bottle', 'Cup', 'Litre', 'ml', 'Kg', 'Gram', 'Pack', 'Box', 'Piece'];

const emptyForm = {
  item_name: '',
  category_id: '',
  item_code: '',
  print_name: '',
  uom: 'Bottle',
  sales_price: '',
};

export default function ItemsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.list,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? itemsApi.update({ id: editing.id, ...payload }) : itemsApi.create(payload),
    onSuccess: () => {
      toast.success(editing ? 'Item updated!' : 'Item added to Item Master!');
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeModal();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: itemsApi.remove,
    onSuccess: () => {
      toast.success('Item deleted!');
      queryClient.invalidateQueries({ queryKey: ['items'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  function openCreate() {
    setEditing(null);
    setForm({
      ...emptyForm,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({
      item_name: item.item_name,
      category_id: String(item.category_id),
      item_code: item.item_code,
      print_name: item.print_name,
      uom: item.uom,
      sales_price: String(item.sales_price),
    });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
  }

  function handleSubmit(e) {
    e.preventDefault();
    saveMutation.mutate({
      ...form,
      category_id: Number(form.category_id),
      sales_price: Number(form.sales_price || 0),
    });
  }

  const filtered = items.filter((it) => {
    const matchCat = !filterCat || String(it.category_id) === filterCat;
    const q = search.toLowerCase();
    const matchSearch =
      it.item_name.toLowerCase().includes(q) ||
      it.item_code.toLowerCase().includes(q) ||
      it.print_name.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cocoa-950 flex items-center gap-2.5">
            <Package className="h-6 w-6 text-caramel-600" />
            Item Master
          </h1>
          <p className="text-sm text-cocoa-600 mt-0.5">
            Define Cold Coco items, raw materials, print names, UoM, and default sales prices.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-cocoa">
          <Plus className="h-4 w-4" />
          Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="cocoa-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cocoa-400" />
          <input
            type="text"
            placeholder="Search Item Name, Code, or Print Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cocoa-input pl-10"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="cocoa-input sm:w-64"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.category_name} ({c.category_code})
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="cocoa-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="py-3.5 px-4">Item Name</th>
                <th className="py-3.5 px-4">Item Category</th>
                <th className="py-3.5 px-4">Item Code</th>
                <th className="py-3.5 px-4">Print Name</th>
                <th className="py-3.5 px-4">UoM</th>
                <th className="py-3.5 px-4 text-right">Sales Price</th>
                <th className="py-3.5 px-4 text-right">Current Stock</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-100">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-cocoa-500">
                    Loading items...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-cocoa-500">
                    No items found. Add an Item Category first, then add items here.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-cocoa-50/70 transition">
                    <td className="py-3.5 px-4 font-semibold text-cocoa-950">{item.item_name}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block rounded-lg bg-cocoa-100 px-2.5 py-1 text-xs font-medium text-cocoa-800">
                        {item.category_name}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-cocoa-700">{item.item_code}</td>
                    <td className="py-3.5 px-4 text-cocoa-700">{item.print_name}</td>
                    <td className="py-3.5 px-4">
                      <span className="rounded-md bg-caramel-100 px-2 py-0.5 text-xs font-semibold text-caramel-600">
                        {item.uom}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-cocoa-900">
                      {formatCurrency(item.sales_price)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold">
                      <span
                        className={
                          Number(item.current_stock) <= 0
                            ? 'text-red-700'
                            : Number(item.current_stock) <= 10
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }
                      >
                        {formatQty(item.current_stock)} {item.uom}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cocoa-200 px-2.5 py-1.5 text-xs font-semibold text-cocoa-800 hover:bg-cocoa-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit Item Master' : 'Add Item Master'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="cocoa-label">Item Name *</label>
              <input
                type="text"
                required
                placeholder="e.g., Signature Cold Coco 250ml"
                value={form.item_name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    item_name: val,
                    print_name: !editing && !prev.print_name ? val : prev.print_name,
                  }));
                }}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Item Category *</label>
              <select
                required
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="cocoa-input"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.category_name} ({c.category_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="cocoa-label">Item Code *</label>
              <input
                type="text"
                required
                placeholder="e.g., CC-SIG-250"
                value={form.item_code}
                onChange={(e) => setForm({ ...form, item_code: e.target.value.toUpperCase() })}
                className="cocoa-input font-mono uppercase"
              />
            </div>

            <div>
              <label className="cocoa-label">Print Name *</label>
              <input
                type="text"
                required
                placeholder="Name shown on bills/invoices"
                value={form.print_name}
                onChange={(e) => setForm({ ...form, print_name: e.target.value })}
                className="cocoa-input"
              />
            </div>

            <div>
              <label className="cocoa-label">Unit of Measure (UoM) *</label>
              <input
                type="text"
                list="uom-suggestions"
                required
                placeholder="e.g., Bottle, Cup, Kg, Litre"
                value={form.uom}
                onChange={(e) => setForm({ ...form, uom: e.target.value })}
                className="cocoa-input"
              />
              <datalist id="uom-suggestions">
                {UOM_OPTIONS.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="cocoa-label">Sales Price (INR) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                placeholder="0.00"
                value={form.sales_price}
                onChange={(e) => setForm({ ...form, sales_price: e.target.value })}
                className="cocoa-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button type="button" onClick={closeModal} className="btn-outline-cocoa">
              Cancel
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-cocoa">
              {saveMutation.isPending ? 'Saving...' : editing ? 'Update Item' : 'Save Item'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        loading={deleteMutation.isPending}
        message={`Delete item "${deleteTarget?.item_name}" (${deleteTarget?.item_code})?`}
      />
    </div>
  );
}
