import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Stack of open modals (topmost last) so ESC closes only the topmost one
// when several are open (e.g. media picker over an edit form).
const stack = [];
let lockCount = 0;

function lockBody() {
  if (lockCount === 0) document.body.style.overflow = 'hidden';
  lockCount += 1;
}

function unlockBody() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) document.body.style.overflow = '';
}

// Generic modal dialog, portalled to document.body:
//  - backdrop click closes, ESC closes (topmost modal only),
//  - body scroll is locked while any modal is open,
//  - the first field inside the body is focused when the modal opens (or
//    when its content appears, e.g. after an edit record finishes loading).
//    Focus is never stolen once the user is interacting inside the modal.
export default function Modal({ title, subtitle, onClose, wide = false, children }) {
  const modalRef = useRef(null);
  const bodyRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const entry = { close: () => onCloseRef.current() };
    stack.push(entry);
    lockBody();
    const onKey = (e) => {
      if (e.key === 'Escape' && stack[stack.length - 1] === entry) {
        entry.close();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
      unlockBody();
    };
  }, []);

  // Runs after every render: focuses the first field only while focus is
  // still outside the modal (mount, or content appearing after a load).
  useEffect(() => {
    const modalEl = modalRef.current;
    const bodyEl = bodyRef.current;
    if (!modalEl || !bodyEl) return;
    if (modalEl.contains(document.activeElement)) return;
    const first = bodyEl.querySelector(
      'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
    );
    if (first) first.focus();
  });

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal${wide ? ' modal-large modal-form' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h3 className="modal-title">{title}</h3>
            {subtitle ? <div className="muted small">{subtitle}</div> : null}
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="modal-form-body" ref={bodyRef}>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
