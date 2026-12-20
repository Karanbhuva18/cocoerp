import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Search, Tags } from 'lucide-react';
import { categoriesApi, getErrorMessage } from '../api/client';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const emptyForm = { category_name: '', category_code: '' };

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? categoriesApi.update({ id: editing.id, ...payload }) : categoriesApi.create(payload)),
    onSuccess: () => {
      toast.success(editing ? 'Category updated!' : 'Category added!');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      closeModal();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: () => {
      toast.success('Category deleted!');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setForm({ category_name: cat.category_name, category_code: cat.category_code });
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
  }

  function handleSubmit(e) {
    e.preventDefault();
    saveMutation.mutate(form);
  }

  const filtered = categories.filter(
    (c) =>
      c.category_name.toLowerCase().includes(search.toLowerCase()) ||
      c.category_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cocoa-950 flex items-center gap-2.5">
            <Tags className="h-6 w-6 text-caramel-600" />
            Item Category
          </h1>
          <p className="text-sm text-cocoa-600 mt-0.5">
            Organize Cold Coco products, cocoa powders, dairy, and packaging categories.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-cocoa">
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {/* Search */}
      <div className="cocoa-card p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cocoa-400" />
          <input
            type="text"
            placeholder="Search by Category Name or Category Code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cocoa-input pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="cocoa-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="py-3.5 px-5">#</th>
                <th className="py-3.5 px-5">Category Name</th>
                <th className="py-3.5 px-5">Category Code</th>
                <th className="py-3.5 px-5 text-center">Linked Items</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-cocoa-500">
                    Loading categories...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-cocoa-500">
                    No item categories found. Click &ldquo;Add Category&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((cat, idx) => (
                  <tr key={cat.id} className="hover:bg-cocoa-50/70 transition">
                    <td className="py-3.5 px-5 text-cocoa-500">{idx + 1}</td>
                    <td className="py-3.5 px-5 font-semibold text-cocoa-950">{cat.category_name}</td>
                    <td className="py-3.5 px-5">
                      <span className="inline-block rounded-lg bg-cocoa-100 px-2.5 py-1 font-mono text-xs font-semibold text-cocoa-800">
                        {cat.category_code}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      <span className="inline-block rounded-full bg-caramel-100 px-2.5 py-0.5 text-xs font-bold text-caramel-600">
                        {cat.item_count || 0}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cocoa-200 px-2.5 py-1.5 text-xs font-semibold text-cocoa-800 hover:bg-cocoa-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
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
        title={editing ? 'Edit Item Category' : 'Add Item Category'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="cocoa-label">Category Name *</label>
            <input
              type="text"
              required
              placeholder="e.g., Cold Coco Beverages"
              value={form.category_name}
              onChange={(e) => setForm({ ...form, category_name: e.target.value })}
              className="cocoa-input"
            />
          </div>
          <div>
            <label className="cocoa-label">Category Code *</label>
            <input
              type="text"
              required
              placeholder="e.g., CC-BEV"
              value={form.category_code}
              onChange={(e) => setForm({ ...form, category_code: e.target.value.toUpperCase() })}
              className="cocoa-input font-mono uppercase"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={closeModal} className="btn-outline-cocoa">
              Cancel
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-cocoa">
              {saveMutation.isPending ? 'Saving...' : editing ? 'Update Category' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        loading={deleteMutation.isPending}
        message={`Delete category "${deleteTarget?.category_name}" (${deleteTarget?.category_code})?`}
      />
    </div>
  );
}
