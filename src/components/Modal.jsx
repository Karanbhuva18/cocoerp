import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="no-print fixed inset-0 bg-cocoa-950/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${maxWidth} max-h-[92vh] flex flex-col rounded-2xl bg-white border border-cocoa-200 shadow-2xl overflow-hidden`}
      >
        <div className="no-print flex items-start justify-between gap-4 bg-gradient-to-r from-cocoa-900 to-cocoa-800 px-6 py-4 text-cream-50">
          <div>
            <h3 className="font-display text-lg font-bold">{title}</h3>
            {subtitle && <p className="text-xs text-caramel-300 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-cocoa-300 hover:bg-cocoa-700/60 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
