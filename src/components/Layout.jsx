import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Tags,
  Package,
  Truck,
  Users,
  ClipboardCheck,
  ShoppingBag,
  Boxes,
  BarChart3,
  Menu,
  X,
  CupSoda,
} from 'lucide-react';

const navGroups = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Masters',
    items: [
      { to: '/categories', label: 'Item Category', icon: Tags },
      { to: '/items', label: 'Item Master', icon: Package },
      { to: '/vendors', label: 'Vendor Details', icon: Truck },
      { to: '/customers', label: 'Customer Details', icon: Users },
    ],
  },
  {
    label: 'Purchase & Sales',
    items: [
      { to: '/grn', label: 'GRN (Purchase)', icon: ClipboardCheck },
      { to: '/sales', label: 'Sales & Item Sales', icon: ShoppingBag },
    ],
  },
  {
    label: 'Inventory & Reports',
    items: [
      { to: '/stock-report', label: 'Stock Report', icon: Boxes },
      { to: '/sales-report', label: 'Sales Report Customer', icon: BarChart3 },
    ],
  },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-gradient-to-b from-cocoa-950 via-cocoa-900 to-cocoa-950 text-cream-100">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-cocoa-800/80">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-caramel-400 to-caramel-600 text-cocoa-950 shadow-lg">
            <CupSoda className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-cream-50">
              CocoERP
            </h1>
            <p className="text-[11px] font-medium uppercase tracking-widest text-caramel-300">
              Cold Coco Suite
            </p>
          </div>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-cocoa-300 hover:bg-cocoa-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-widest text-cocoa-400">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-caramel-500 to-caramel-400 text-cocoa-950 font-semibold shadow-md'
                          : 'text-cream-200/85 hover:bg-cocoa-800/70 hover:text-cream-50'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Chocolate Badge */}
      <div className="p-4 border-t border-cocoa-800/80">
        <div className="rounded-xl bg-cocoa-800/60 border border-cocoa-700/60 px-3.5 py-3">
          <p className="text-xs font-semibold text-caramel-300">Cold Coco Operations</p>
          <p className="text-[11px] text-cocoa-300 mt-0.5">
            Local MySQL: <span className="font-mono text-cream-100">cocoerp</span>
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-cocoa-50">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block w-64 shrink-0 sticky top-0 h-screen shadow-cocoa-lg">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-cocoa-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="no-print lg:hidden sticky top-0 z-30 flex items-center justify-between bg-cocoa-900 text-cream-50 px-4 py-3 shadow-md">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-2 hover:bg-cocoa-800"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <CupSoda className="h-5 w-5 text-caramel-400" />
            <span className="font-display font-bold text-lg">CocoERP</span>
          </div>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
