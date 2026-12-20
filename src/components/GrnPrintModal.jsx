import { useState } from 'react';
import Modal from './Modal';
import { Printer, CupSoda } from 'lucide-react';
import { formatCurrency, formatDate, formatQty } from '../utils/formatters';

function GrnDocumentCopy({ grn, copyType }) {
  const isVendorCopy = copyType === 'VENDOR';
  return (
    <div className="rounded-xl border-2 border-cocoa-800 bg-white p-6 text-cocoa-950">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-cocoa-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cocoa-900 text-caramel-300">
            <CupSoda className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-cocoa-900">CocoERP Cold Coco</h2>
            <p className="text-xs text-cocoa-600">Goods Receipt Note (GRN)</p>
          </div>
        </div>
        <div className="text-right">
          <span
            className={`inline-block rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              isVendorCopy
                ? 'bg-caramel-100 text-caramel-600 border border-caramel-400'
                : 'bg-cocoa-900 text-cream-50'
            }`}
          >
            {isVendorCopy ? 'Vendor Copy' : 'Own Record Copy'}
          </span>
          <p className="mt-1.5 text-sm font-bold text-cocoa-900">{grn.grn_no}</p>
          <p className="text-xs text-cocoa-600">GRN Date: {formatDate(grn.grn_date)}</p>
        </div>
      </div>

      {/* Vendor & Bill Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-cocoa-200 text-xs">
        <div className="rounded-lg bg-cocoa-50 p-3 border border-cocoa-100">
          <p className="font-bold uppercase tracking-wider text-cocoa-600 mb-1">Vendor Details</p>
          <p className="text-sm font-bold text-cocoa-900">{grn.vendor_name}</p>
          {grn.vendor_address && <p className="text-cocoa-700 mt-0.5">{grn.vendor_address}</p>}
          <p className="text-cocoa-700 mt-0.5">Phone: {grn.vendor_number}</p>
          {grn.vendor_contact_person && (
            <p className="text-cocoa-700">Contact: {grn.vendor_contact_person}</p>
          )}
          {grn.vendor_gst && <p className="text-cocoa-700 font-mono">GSTIN: {grn.vendor_gst}</p>}
        </div>

        <div className="rounded-lg bg-cocoa-50 p-3 border border-cocoa-100 space-y-1">
          <p className="font-bold uppercase tracking-wider text-cocoa-600 mb-1">Bill & Receipt Info</p>
          <p>
            <span className="text-cocoa-600">GRN No.:</span>{' '}
            <span className="font-semibold">{grn.grn_no}</span>
          </p>
          <p>
            <span className="text-cocoa-600">GRN Date:</span>{' '}
            <span className="font-semibold">{formatDate(grn.grn_date)}</span>
          </p>
          <p>
            <span className="text-cocoa-600">Vendor Bill No.:</span>{' '}
            <span className="font-semibold">{grn.vendor_bill_no}</span>
          </p>
          <p>
            <span className="text-cocoa-600">Vendor Bill Date:</span>{' '}
            <span className="font-semibold">{formatDate(grn.vendor_bill_date)}</span>
          </p>
          {grn.vendor_payment_terms && (
            <p>
              <span className="text-cocoa-600">Payment Terms:</span>{' '}
              <span className="font-semibold">{grn.vendor_payment_terms}</span>
            </p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-cocoa-900 text-cream-50">
              <th className="py-2.5 px-3 rounded-tl-lg">#</th>
              <th className="py-2.5 px-3">Item Name</th>
              <th className="py-2.5 px-3">Item Code</th>
              <th className="py-2.5 px-3 text-right">Item Quantity</th>
              <th className="py-2.5 px-3">UoM</th>
              <th className="py-2.5 px-3 text-right">Item Value</th>
              <th className="py-2.5 px-3 text-right rounded-tr-lg">Total Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cocoa-200">
            {(grn.items || []).map((item, idx) => (
              <tr key={item.id || idx}>
                <td className="py-2.5 px-3 text-cocoa-600">{idx + 1}</td>
                <td className="py-2.5 px-3 font-semibold text-cocoa-900">{item.item_name}</td>
                <td className="py-2.5 px-3 font-mono text-cocoa-600">{item.item_code}</td>
                <td className="py-2.5 px-3 text-right font-semibold">{formatQty(item.item_quantity)}</td>
                <td className="py-2.5 px-3">{item.uom}</td>
                <td className="py-2.5 px-3 text-right">{formatCurrency(item.item_value)}</td>
                <td className="py-2.5 px-3 text-right font-bold">{formatCurrency(item.total_value)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-cocoa-100 font-bold text-cocoa-950">
              <td colSpan={6} className="py-2.5 px-3 text-right uppercase tracking-wider">
                Grand Total Value
              </td>
              <td className="py-2.5 px-3 text-right text-sm">{formatCurrency(grn.total_value)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {grn.notes && (
        <div className="mt-3 text-xs text-cocoa-700 bg-cocoa-50 rounded-lg px-3 py-2 border border-cocoa-100">
          <span className="font-semibold">Remarks:</span> {grn.notes}
        </div>
      )}

      {/* Signatures */}
      <div className="mt-8 pt-4 grid grid-cols-2 gap-8 text-xs text-cocoa-700">
        <div>
          <div className="border-t border-cocoa-400 pt-1.5 font-semibold">
            {isVendorCopy ? 'Received & Verified By (Cold Coco Store)' : 'Prepared & Checked By (Own Record)'}
          </div>
        </div>
        <div className="text-right">
          <div className="border-t border-cocoa-400 pt-1.5 font-semibold">
            {isVendorCopy ? 'Vendor / Driver Signature' : 'Authorized Signatory'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GrnPrintModal({ open, onClose, grn }) {
  const [copyMode, setCopyMode] = useState('BOTH'); // 'OWN' | 'VENDOR' | 'BOTH'

  if (!grn) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`GRN Document — ${grn.grn_no}`}
      subtitle="Print or save copy for your own record and for the vendor"
      maxWidth="max-w-4xl"
    >
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-cocoa-200">
        <div className="inline-flex rounded-xl bg-cocoa-100 p-1">
          {[
            { id: 'OWN', label: 'Own Record Copy' },
            { id: 'VENDOR', label: 'Vendor Copy' },
            { id: 'BOTH', label: 'Both Copies' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCopyMode(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                copyMode === tab.id
                  ? 'bg-cocoa-900 text-cream-50 shadow-sm'
                  : 'text-cocoa-700 hover:text-cocoa-950'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={() => window.print()} className="btn-cocoa">
          <Printer className="h-4 w-4" />
          Print GRN
        </button>
      </div>

      <div className="space-y-6">
        {(copyMode === 'OWN' || copyMode === 'BOTH') && (
          <div className={copyMode === 'BOTH' ? 'print-break-after' : ''}>
            <GrnDocumentCopy grn={grn} copyType="OWN" />
          </div>
        )}
        {(copyMode === 'VENDOR' || copyMode === 'BOTH') && (
          <div>
            <GrnDocumentCopy grn={grn} copyType="VENDOR" />
          </div>
        )}
      </div>
    </Modal>
  );
}
