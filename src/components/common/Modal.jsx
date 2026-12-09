import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible native <dialog> modal following modern-web-guidance:
 * Uses showModal() for browser-managed focus containment, top-layer, and Esc handling.
 */
export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pointerDownOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onClose?.();
  };

  const isOutsideDialog = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onPointerDown={(e) => {
        if (dialogRef.current) {
          pointerDownOutsideRef.current = isOutsideDialog(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (pointerDownOutsideRef.current && dialogRef.current && isOutsideDialog(e, dialogRef.current)) {
          dialogRef.current.close();
        }
        pointerDownOutsideRef.current = false;
      }}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidth} rounded-2xl border border-[#E5EAF0] bg-white p-0 text-[#172B45] shadow-xl`}
    >
      <div className="flex items-center justify-between border-b border-[#E5EAF0] px-6 py-4">
        <h1 id={titleId} className="text-lg font-bold text-[#14243A]">
          {title}
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close modal"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#14243A]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
    </dialog>
  );
}
