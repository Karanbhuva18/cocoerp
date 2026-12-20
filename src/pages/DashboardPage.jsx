import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Boxes,
  ClipboardCheck,
  ShoppingBag,
  Users,
  Truck,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  CupSoda,
} from 'lucide-react';
import { reportsApi, seedApi, getErrorMessage } from '../api/client';
import { formatCurrency, formatDate, formatQty } from '../utils/formatters';

export default function DashboardPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: reportsApi.dashboard,
  });

  const seedMutation = useMutation({
    mutationFn: seedApi.loadDemo,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const counts = data?.counts || {};
  const isEmptyDb = !isLoading && Number(counts.total_categories || 0) === 0;

  const statCards = [
    {
      label: 'Total Stock Value',
      value: formatCurrency(counts.total_stock_value),
      sub: `${formatQty(counts.total_stock_qty)} total units across ${counts.total_items || 0} items`,
      icon: Boxes,
      accent: 'from-cocoa-900 to-cocoa-700 text-cream-50',
      link: '/stock-report',
    },
    {
      label: 'Total Sales Revenue',
      value: formatCurrency(counts.total_sales_value),
      sub: `${counts.total_sales || 0} sales invoices recorded`,
      icon: ShoppingBag,
      accent: 'from-caramel-500 to-caramel-400 text-cocoa-950',
      link: '/sales',
    },
    {
      label: 'Total Purchases (GRN)',
      value: formatCurrency(counts.total_purchase_value),
      sub: `${counts.total_grns || 0} goods receipt notes`,
      icon: ClipboardCheck,
      accent: 'from-cocoa-800 to-cocoa-600 text-cream-50',
      link: '/grn',
    },
    {
      label: 'Vendors & Customers',
      value: `${counts.total_vendors || 0} / ${counts.total_customers || 0}`,
      sub: 'Active Vendors / Cold Coco Customers',
      icon: Users,
      accent: 'from-cocoa-700 to-cocoa-500 text-cream-50',
      link: '/customers',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cocoa-950 via-cocoa-900 to-cocoa-800 p-6 sm:p-8 text-cream-50 shadow-cocoa-lg">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-caramel-500/20 border border-caramel-400/30 px-3 py-1 text-xs font-semibold text-caramel-300 mb-3">
              <CupSoda className="h-3.5 w-3.5" />
              Cold Coco Business ERP
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome to CocoERP
            </h1>
            <p className="mt-1.5 text-sm text-cream-200/85 max-w-2xl">
              Manage your cocoa &amp; dairy vendors, item masters, Goods Receipt Notes (GRN), live
              Cold Coco stock valuation, customer billing, and sales reports in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isEmptyDb && (
              <button
                type="button"
                onClick={() => seedMutation.mutate()}
                disabled={seedMutation.isPending}
                className="btn-caramel"
              >
                <Sparkles className="h-4 w-4" />
                {seedMutation.isPending ? 'Loading Sample Data...' : 'Load Sample Cold Coco Data'}
              </button>
            )}
            <Link to="/grn" className="btn-outline-cocoa border-cocoa-600 bg-cocoa-800/60 text-cream-50 hover:bg-cocoa-700">
              + New GRN
            </Link>
            <Link to="/sales" className="btn-caramel">
              + New Sale
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.link}
              className="cocoa-card p-5 hover:-translate-y-0.5 hover:shadow-cocoa-lg transition-all group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cocoa-600">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-cocoa-950">
                    {isLoading ? '...' : card.value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${card.accent} shadow-sm`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-cocoa-600">
                <span>{card.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Workflow Strip */}
      <div className="cocoa-card p-5">
        <h2 className="font-display text-base font-bold text-cocoa-900 mb-3">
          Quick Cold Coco Workflow
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { step: '1', title: 'Item Category', to: '/categories', desc: 'Group Cold Coco & raw items' },
            { step: '2', title: 'Item Master', to: '/items', desc: 'Add SKU, UoM & Sales Price' },
            { step: '3', title: 'Vendors', to: '/vendors', desc: 'Suppliers & bank terms' },
            { step: '4', title: 'Create GRN', to: '/grn', desc: 'Receive stock + Dual Print' },
            { step: '5', title: 'Customers & Sales', to: '/sales', desc: 'Bill Cold Coco orders' },
            { step: '6', title: 'Stock & Reports', to: '/sales-report', desc: 'Valuation & Customer sales' },
          ].map((item) => (
            <Link
              key={item.step}
              to={item.to}
              className="rounded-xl border border-cocoa-200 bg-cocoa-50/70 p-3 hover:border-caramel-400 hover:bg-caramel-100/40 transition"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-cocoa-900 text-[10px] font-bold text-caramel-300">
                {item.step}
              </span>
              <p className="mt-1.5 font-bold text-cocoa-900">{item.title}</p>
              <p className="text-[11px] text-cocoa-600 mt-0.5">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent GRNs */}
        <div className="cocoa-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cocoa-100">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-cocoa-700" />
              <h3 className="font-display font-bold text-cocoa-900">Recent Purchase GRNs</h3>
            </div>
            <Link to="/grn" className="text-xs font-semibold text-cocoa-700 hover:text-cocoa-950">
              View All →
            </Link>
          </div>
          <div className="divide-y divide-cocoa-100">
            {(data?.recentGrns || []).length === 0 ? (
              <p className="p-6 text-center text-sm text-cocoa-500">
                No GRNs created yet. Record a purchase to add stock!
              </p>
            ) : (
              data.recentGrns.map((g) => (
                <div key={g.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-cocoa-900">{g.grn_no}</p>
                    <p className="text-xs text-cocoa-600">
                      {g.vendor_name} • Bill: {g.vendor_bill_no}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-cocoa-900">{formatCurrency(g.total_value)}</p>
                    <p className="text-xs text-cocoa-500">{formatDate(g.grn_date)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="cocoa-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cocoa-100">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-caramel-600" />
              <h3 className="font-display font-bold text-cocoa-900">Recent Cold Coco Sales</h3>
            </div>
            <Link to="/sales" className="text-xs font-semibold text-cocoa-700 hover:text-cocoa-950">
              View All →
            </Link>
          </div>
          <div className="divide-y divide-cocoa-100">
            {(data?.recentSales || []).length === 0 ? (
              <p className="p-6 text-center text-sm text-cocoa-500">
                No sales recorded yet. Create a sale once stock is available.
              </p>
            ) : (
              data.recentSales.map((s) => (
                <div key={s.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-cocoa-900">{s.sale_no}</p>
                    <p className="text-xs text-cocoa-600">{s.customer_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-cocoa-900">{formatCurrency(s.total_value)}</p>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        s.payment_status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {s.payment_status} • {formatDate(s.sale_date)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="cocoa-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cocoa-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="font-display font-bold text-cocoa-900">Low / Out of Stock Items</h3>
            </div>
            <Link to="/stock-report" className="text-xs font-semibold text-cocoa-700 hover:text-cocoa-950">
              Stock Report →
            </Link>
          </div>
          <div className="divide-y divide-cocoa-100">
            {(data?.lowStockItems || []).length === 0 ? (
              <p className="p-6 text-center text-sm text-cocoa-500">
                All items are well stocked.
              </p>
            ) : (
              data.lowStockItems.map((it) => (
                <div key={it.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-cocoa-900">{it.item_name}</p>
                    <p className="text-xs text-cocoa-500">
                      {it.item_code} • {it.category_name}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      Number(it.current_stock) <= 0
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {formatQty(it.current_stock)} {it.uom}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Customers */}
        <div className="cocoa-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-cocoa-100">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-cocoa-700" />
              <h3 className="font-display font-bold text-cocoa-900">Top Cold Coco Customers</h3>
            </div>
            <Link to="/sales-report" className="text-xs font-semibold text-cocoa-700 hover:text-cocoa-950">
              Customer Report →
            </Link>
          </div>
          <div className="divide-y divide-cocoa-100">
            {(data?.topCustomers || []).length === 0 ? (
              <p className="p-6 text-center text-sm text-cocoa-500">
                Customer rankings appear once sales are recorded.
              </p>
            ) : (
              data.topCustomers.map((c, idx) => (
                <div key={c.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cocoa-100 text-xs font-bold text-cocoa-800">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-cocoa-900">{c.customer_name}</p>
                      <p className="text-xs text-cocoa-500">{c.orders_count} orders</p>
                    </div>
                  </div>
                  <p className="font-bold text-cocoa-900">{formatCurrency(c.total_revenue)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
