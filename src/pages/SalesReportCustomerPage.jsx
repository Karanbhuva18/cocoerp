import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download, Printer, Search } from 'lucide-react';
import { customersApi, itemsApi, reportsApi } from '../api/client';
import { exportToCsv, formatCurrency, formatDate, formatQty } from '../utils/formatters';

export default function SalesReportCustomerPage() {
  const [viewMode, setViewMode] = useState('detailed'); // 'detailed' | 'customer-summary'
  const [customerId, setCustomerId] = useState('');
  const [itemId, setItemId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');

  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: customersApi.list,
  });

  const { data: items = [] } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.list,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['sales-report', { customerId, itemId, fromDate, toDate, search }],
    queryFn: () =>
      reportsApi.salesCustomer({ customerId, itemId, fromDate, toDate, search }),
  });

  const rows = data?.rows || [];
  const customerSummary = data?.customerSummary || [];
  const summary = data?.summary || {};

  function handleExportCsv() {
    if (viewMode === 'detailed') {
      exportToCsv(
        'cocoerp-sales-report-customer.csv',
        ['Item Name', 'Item QTY', 'Item Value', 'Total Value', 'Customer Name', 'Sale No', 'Sale Date'],
        rows.map((r) => [
          r.item_name,
          r.item_qty,
          r.item_value,
          r.total_value,
          r.customer_name,
          r.sale_no,
          String(r.sale_date).slice(0, 10),
        ])
      );
    } else {
      exportToCsv(
        'cocoerp-customer-summary-report.csv',
        ['Customer Name', 'Phone', 'Total Invoices', 'Total QTY', 'Total Sales Value'],
        customerSummary.map((c) => [
          c.customer_name,
          c.customer_number,
          c.total_invoices,
          c.total_qty,
          c.total_sales_value,
        ])
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-cocoa-950 flex items-center gap-2.5">
            <BarChart3 className="h-6 w-6 text-caramel-600" />
            Sales Report Customer
          </h1>
          <p className="text-sm text-cocoa-600 mt-0.5">
            Analyze Cold Coco sales by customer and item with date filters and CSV export.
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cocoa-card p-4 bg-gradient-to-br from-cocoa-900 to-cocoa-800 text-cream-50">
          <p className="text-xs font-semibold uppercase tracking-wider text-caramel-300">
            Total Sales Value
          </p>
          <p className="mt-1.5 text-2xl font-bold">{formatCurrency(summary.total_value)}</p>
        </div>
        <div className="cocoa-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-600">
            Total Item QTY Sold
          </p>
          <p className="mt-1.5 text-2xl font-bold text-cocoa-950">{formatQty(summary.total_qty)}</p>
        </div>
        <div className="cocoa-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-600">
            Active Customers
          </p>
          <p className="mt-1.5 text-2xl font-bold text-cocoa-950">
            {summary.unique_customers || 0}
          </p>
        </div>
        <div className="cocoa-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-600">
            Total Line Items
          </p>
          <p className="mt-1.5 text-2xl font-bold text-cocoa-950">{summary.total_lines || 0}</p>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="no-print cocoa-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-cocoa-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('detailed')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                viewMode === 'detailed'
                  ? 'bg-cocoa-900 text-cream-50 shadow-sm'
                  : 'text-cocoa-700 hover:text-cocoa-950'
              }`}
            >
              Item &amp; Customer Detail
            </button>
            <button
              type="button"
              onClick={() => setViewMode('customer-summary')}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                viewMode === 'customer-summary'
                  ? 'bg-cocoa-900 text-cream-50 shadow-sm'
                  : 'text-cocoa-700 hover:text-cocoa-950'
              }`}
            >
              Customer-Wise Summary
            </button>
          </div>

          {(customerId || itemId || fromDate || toDate || search) && (
            <button
              type="button"
              onClick={() => {
                setCustomerId('');
                setItemId('');
                setFromDate('');
                setToDate('');
                setSearch('');
              }}
              className="text-xs font-semibold text-caramel-600 hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cocoa-400" />
            <input
              type="text"
              placeholder="Search Customer / Item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="cocoa-input pl-10"
            />
          </div>

          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="cocoa-input"
          >
            <option value="">All Customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.customer_name}
              </option>
            ))}
          </select>

          <select
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className="cocoa-input"
          >
            <option value="">All Items</option>
            {items.map((it) => (
              <option key={it.id} value={it.id}>
                {it.item_name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="cocoa-input"
            title="From Date"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="cocoa-input"
            title="To Date"
          />
        </div>
      </div>

      {/* Detailed Table (Matches "Sales Report Customer": Item Name, Item QTY, Item Value, Total Value, Customer Name) */}
      {viewMode === 'detailed' && (
        <div className="cocoa-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="py-3.5 px-4">Item Name</th>
                  <th className="py-3.5 px-4 text-right">Item QTY</th>
                  <th className="py-3.5 px-4">UoM</th>
                  <th className="py-3.5 px-4 text-right">Item Value</th>
                  <th className="py-3.5 px-4 text-right">Total Value</th>
                  <th className="py-3.5 px-4">Customer Name</th>
                  <th className="py-3.5 px-4">Invoice &amp; Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-cocoa-500">
                      Loading sales report...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-cocoa-500">
                      No matching sales records found.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id} className="hover:bg-cocoa-50/70 transition">
                      <td className="py-3.5 px-4 font-semibold text-cocoa-950">{r.item_name}</td>
                      <td className="py-3.5 px-4 text-right font-semibold text-cocoa-950">
                        {formatQty(r.item_qty)}
                      </td>
                      <td className="py-3.5 px-4 text-cocoa-700">{r.uom}</td>
                      <td className="py-3.5 px-4 text-right text-cocoa-800">
                        {formatCurrency(r.item_value)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-cocoa-950">
                        {formatCurrency(r.total_value)}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-cocoa-900">
                        {r.customer_name}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-cocoa-600 whitespace-nowrap">
                        <span className="font-mono font-semibold text-cocoa-800">{r.sale_no}</span> •{' '}
                        {formatDate(r.sale_date)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {rows.length > 0 && (
                <tfoot>
                  <tr className="bg-cocoa-100 font-bold text-cocoa-950">
                    <td className="py-3 px-4 uppercase text-xs tracking-wider">Totals</td>
                    <td className="py-3 px-4 text-right">{formatQty(summary.total_qty)}</td>
                    <td />
                    <td />
                    <td className="py-3 px-4 text-right">{formatCurrency(summary.total_value)}</td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* Customer-Wise Summary Table */}
      {viewMode === 'customer-summary' && (
        <div className="cocoa-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="table-head">
                <tr>
                  <th className="py-3.5 px-4">Customer Name</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4 text-center">Invoices</th>
                  <th className="py-3.5 px-4 text-right">Total Item QTY</th>
                  <th className="py-3.5 px-4 text-right">Total Sales Value</th>
                  <th className="py-3.5 px-4 text-right">Last Sale Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-cocoa-500">
                      Loading customer summary...
                    </td>
                  </tr>
                ) : customerSummary.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-cocoa-500">
                      No customer sales records found.
                    </td>
                  </tr>
                ) : (
                  customerSummary.map((c) => (
                    <tr key={c.customer_id} className="hover:bg-cocoa-50/70 transition">
                      <td className="py-3.5 px-4 font-semibold text-cocoa-950">
                        {c.customer_name}
                      </td>
                      <td className="py-3.5 px-4 text-cocoa-700">{c.customer_number}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="rounded-full bg-caramel-100 px-2.5 py-0.5 text-xs font-bold text-caramel-600">
                          {c.total_invoices}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold">
                        {formatQty(c.total_qty)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-cocoa-950">
                        {formatCurrency(c.total_sales_value)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs text-cocoa-600">
                        {formatDate(c.last_sale_date)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
