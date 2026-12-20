import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Boxes, Search, Download, Printer, History } from 'lucide-react';
import { categoriesApi, reportsApi } from '../api/client';
import { exportToCsv, formatCurrency, formatDate, formatQty } from '../utils/formatters';
import Modal from '../components/Modal';

export default function StockReportPage() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [stockStatus, setStockStatus] = useState('');
  const [ledgerItemId, setLedgerItemId] = useState(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['stock-report', { search, categoryId, stockStatus }],
    queryFn: () => reportsApi.stock({ search, categoryId, stockStatus }),
  });

  const { data: ledgerData, isLoading: ledgerLoading } = useQuery({
    queryKey: ['stock-ledger', ledgerItemId],
    queryFn: () => reportsApi.stockLedger(ledgerItemId),
    enabled: Boolean(ledgerItemId),
  });

  const rows = data?.rows || [];
  const summary = data?.summary || {};

  function handleExportCsv() {
    exportToCsv(
      'cocoerp-stock-report.csv',
      ['Item Name', 'Item Code', 'Category', 'UoM', 'Item QTY', 'Item Value', 'Stock Value'],
      rows.map((r) => [
        r.item_name,
        r.item_code,
        r.category_name,
        r.uom,
        r.item_qty,
        r.item_value,
        r.stock_value,
      ])
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cocoa-950 flex items-center gap-2.5">
            <Boxes className="h-6 w-6 text-caramel-600" />
            Stock Report
          </h1>
          <p className="text-sm text-cocoa-600 mt-0.5">
            Real-time Cold Coco &amp; raw material stock quantities, unit values, and total stock valuation.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={handleExportCsv} className="btn-outline-cocoa">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="btn-cocoa">
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cocoa-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-600">Total Items</p>
          <p className="mt-1.5 text-2xl font-bold text-cocoa-950">{summary.total_items || 0}</p>
        </div>
        <div className="cocoa-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-600">Total Stock QTY</p>
          <p className="mt-1.5 text-2xl font-bold text-cocoa-950">{formatQty(summary.total_qty)}</p>
        </div>
        <div className="cocoa-card p-4 bg-gradient-to-br from-cocoa-900 to-cocoa-800 text-cream-50">
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-300">
            Total Stock Value (Cost)
          </p>
          <p className="mt-1.5 text-2xl font-bold">{formatCurrency(summary.total_stock_value)}</p>
        </div>
        <div className="cocoa-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-600">
            Low / Out of Stock
          </p>
          <p className="mt-1.5 text-2xl font-bold text-amber-700">
            {(summary.low_stock_count || 0) + (summary.out_of_stock_count || 0)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print cocoa-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cocoa-400" />
          <input
            type="text"
            placeholder="Search Item Name, Code, or Category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="cocoa-input pl-10"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="cocoa-input sm:w-56"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.category_name}
            </option>
          ))}
        </select>
        <select
          value={stockStatus}
          onChange={(e) => setStockStatus(e.target.value)}
          className="cocoa-input sm:w-48"
        >
          <option value="">All Stock Levels</option>
          <option value="in">In Stock (&gt; 10)</option>
          <option value="low">Low Stock (1 - 10)</option>
          <option value="out">Out of Stock (0)</option>
        </select>
      </div>

      {/* Stock Report Table */}
      <div className="cocoa-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="table-head">
              <tr>
                <th className="py-3.5 px-4">Item Name</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">UoM</th>
                <th className="py-3.5 px-4 text-right">Item QTY</th>
                <th className="py-3.5 px-4 text-right">Item Value</th>
                <th className="py-3.5 px-4 text-right">Stock Value</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="no-print py-3.5 px-4 text-right">Ledger</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-100">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-cocoa-500">
                    Loading stock report...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-cocoa-500">
                    No stock records found.
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const qty = Number(r.item_qty);
                  return (
                    <tr key={r.id} className="hover:bg-cocoa-50/70 transition">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-cocoa-950">{r.item_name}</p>
                        <p className="text-xs font-mono text-cocoa-500">{r.item_code}</p>
                      </td>
                      <td className="py-3.5 px-4 text-cocoa-700">{r.category_name}</td>
                      <td className="py-3.5 px-4 text-cocoa-700">{r.uom}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-cocoa-950">
                        {formatQty(r.item_qty)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-cocoa-800">
                        {formatCurrency(r.item_value)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-cocoa-950">
                        {formatCurrency(r.stock_value)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            qty <= 0
                              ? 'bg-red-100 text-red-700'
                              : qty <= 10
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {qty <= 0 ? 'Out of Stock' : qty <= 10 ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td className="no-print py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setLedgerItemId(r.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-cocoa-200 px-2.5 py-1.5 text-xs font-semibold text-cocoa-800 hover:bg-cocoa-100"
                        >
                          <History className="h-3.5 w-3.5" />
                          History
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className="bg-cocoa-100 font-bold text-cocoa-950">
                  <td colSpan={3} className="py-3 px-4 text-right uppercase text-xs tracking-wider">
                    Totals
                  </td>
                  <td className="py-3 px-4 text-right">{formatQty(summary.total_qty)}</td>
                  <td className="py-3 px-4 text-right">—</td>
                  <td className="py-3 px-4 text-right">{formatCurrency(summary.total_stock_value)}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Stock Ledger Modal */}
      <Modal
        open={Boolean(ledgerItemId)}
        onClose={() => setLedgerItemId(null)}
        title={ledgerData?.item ? `Stock Ledger — ${ledgerData.item.item_name}` : 'Stock Ledger'}
        subtitle="Complete GRN inward and Sale outward stock history"
        maxWidth="max-w-3xl"
      >
        {ledgerLoading ? (
          <p className="py-8 text-center text-sm text-cocoa-500">Loading stock history...</p>
        ) : (ledgerData?.ledger || []).length === 0 ? (
          <p className="py-8 text-center text-sm text-cocoa-500">
            No stock movements recorded yet for this item.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="table-head">
                <tr>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Ref No.</th>
                  <th className="py-2.5 px-3">Vendor / Customer</th>
                  <th className="py-2.5 px-3 text-right">QTY Change</th>
                  <th className="py-2.5 px-3 text-right">Unit Value</th>
                  <th className="py-2.5 px-3 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-100">
                {ledgerData.ledger.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {formatDate(entry.movement_date)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 font-bold ${
                          entry.movement_type === 'IN'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {entry.ref_type} ({entry.movement_type})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold">{entry.ref_no}</td>
                    <td className="py-2.5 px-3">{entry.party_name}</td>
                    <td
                      className={`py-2.5 px-3 text-right font-bold ${
                        Number(entry.qty_change) >= 0 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {Number(entry.qty_change) > 0 ? '+' : ''}
                      {formatQty(entry.qty_change)}
                    </td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(entry.unit_value)}</td>
                    <td className="py-2.5 px-3 text-right font-bold">
                      {formatQty(entry.balance_qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
}
