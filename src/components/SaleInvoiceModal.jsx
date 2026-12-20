import Modal from './Modal';
import { Printer, CupSoda } from 'lucide-react';
import { formatCurrency, formatDate, formatQty } from '../utils/formatters';

export default function SaleInvoiceModal({ open, onClose, sale }) {
  if (!sale) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Sales Bill — ${sale.sale_no}`}
      subtitle="Cold Coco Sales Invoice"
      maxWidth="max-w-3xl"
    >
      <div className="no-print flex justify-end mb-4 pb-3 border-b border-cocoa-200">
        <button type="button" onClick={() => window.print()} className="btn-cocoa">
          <Printer className="h-4 w-4" />
          Print Invoice
        </button>
      </div>

      <div className="rounded-xl border-2 border-cocoa-800 bg-white p-6 text-cocoa-950">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-cocoa-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cocoa-900 text-caramel-300">
              <CupSoda className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-cocoa-900">CocoERP Cold Coco</h2>
              <p className="text-xs text-cocoa-600">Sales Invoice / Bill</p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block rounded-lg bg-caramel-100 border border-caramel-400 px-3 py-1 text-xs font-bold uppercase tracking-wider text-caramel-600">
              {sale.payment_status}
            </span>
            <p className="mt-1.5 text-sm font-bold text-cocoa-900">{sale.sale_no}</p>
            <p className="text-xs text-cocoa-600">Date: {formatDate(sale.sale_date)}</p>
          </div>
        </div>

        <div className="py-4 border-b border-cocoa-200 text-xs">
          <div className="rounded-lg bg-cocoa-50 p-3 border border-cocoa-100">
            <p className="font-bold uppercase tracking-wider text-cocoa-600 mb-1">Billed To (Customer)</p>
            <p className="text-sm font-bold text-cocoa-900">{sale.customer_name}</p>
            {sale.customer_address && <p className="text-cocoa-700 mt-0.5">{sale.customer_address}</p>}
            <p className="text-cocoa-700 mt-0.5">Phone: {sale.customer_number}</p>
            {sale.customer_gst && (
              <p className="text-cocoa-700 font-mono">GSTIN: {sale.customer_gst}</p>
            )}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-cocoa-900 text-cream-50">
                <th className="py-2.5 px-3 rounded-tl-lg">#</th>
                <th className="py-2.5 px-3">Item</th>
                <th className="py-2.5 px-3 text-right">Item QTY</th>
                <th className="py-2.5 px-3">UoM</th>
                <th className="py-2.5 px-3 text-right">Item Price</th>
                <th className="py-2.5 px-3 text-right rounded-tr-lg">Total Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cocoa-200">
              {(sale.items || []).map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="py-2.5 px-3 text-cocoa-600">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-semibold text-cocoa-900">
                    {item.print_name || item.item_name}
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold">{formatQty(item.item_qty)}</td>
                  <td className="py-2.5 px-3">{item.uom}</td>
                  <td className="py-2.5 px-3 text-right">{formatCurrency(item.item_price)}</td>
                  <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(item.total_value)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-cocoa-100 font-bold text-cocoa-950">
                <td colSpan={5} className="py-2.5 px-3 text-right uppercase tracking-wider">
                  Grand Total
                </td>
                <td className="py-2.5 px-3 text-right text-sm">{formatCurrency(sale.total_value)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {sale.notes && (
          <div className="mt-3 text-xs text-cocoa-700 bg-cocoa-50 rounded-lg px-3 py-2 border border-cocoa-100">
            <span className="font-semibold">Notes:</span> {sale.notes}
          </div>
        )}

        <div className="mt-8 pt-4 flex justify-between text-xs text-cocoa-700">
          <span>Thank you for enjoying our Cold Coco!</span>
          <span className="border-t border-cocoa-400 pt-1 font-semibold">Authorized Signatory</span>
        </div>
      </div>
    </Modal>
  );
}
