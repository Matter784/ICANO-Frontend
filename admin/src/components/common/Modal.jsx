import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Modal with an internal scroll region so long content can never push the
 * panel past the viewport.
 *
 * - Header is pinned at the top.
 * - Body scrolls internally (overflow-y-auto on the body region).
 * - Optional `footer` slot is pinned at the bottom, outside the scroll.
 * - The panel anchors to the top on small screens and centers on larger ones,
 *   and never exceeds the viewport height — so the page itself never scrolls
 *   while a modal is open.
 */
export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  maxWidth = 'max-w-lg',
}) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`
          relative flex w-full ${maxWidth} flex-col rounded-2xl bg-white shadow-xl animate-slide-up
          my-auto
          max-h-[calc(100dvh-2rem)]
          sm:max-h-[calc(100dvh-3rem)]
        `}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-surface-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-surface-900">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-surface-400 hover:bg-surface-100 hover:text-surface-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {/* min-h-0 is critical: without it, this flex child refuses to shrink
            below its content's intrinsic height and the panel grows past the
            viewport instead of scrolling internally. */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-surface-100 bg-white px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}