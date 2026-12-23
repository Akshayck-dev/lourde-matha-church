import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Stack of open modals (topmost last) so ESC / Tab trapping apply only to
// the topmost one when several are open (e.g. media picker over an edit
// form).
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

const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
  'textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

const SIZES = {
  form: 'modal-size-form',
  confirm: 'modal-size-confirm',
  picker: 'modal-size-picker',
};

// Shared modal dialog, portalled to document.body:
//  - backdrop click closes, ESC closes (topmost modal only),
//  - body scroll is locked while any modal is open,
//  - header and footer stay pinned; only the body scrolls when the
//    content exceeds the viewport (the dialog is a flex column with a
//    max-height, so the footer never scrolls away on short screens or
//    at 125% zoom),
//  - keyboard focus is trapped inside the topmost modal, and focus is
//    returned to the element that opened the modal when it closes,
//  - the first field inside the body is focused when the modal opens (or
//    when its content appears, e.g. after an edit record finishes
//    loading). Focus is never stolen once the user is interacting inside
//    the modal.
//  - `busy` disables dismissal (ESC / backdrop / close button) while a
//    save, upload, or delete is in flight.
// Sizes: form ~660px, confirm ~420px, picker ~780px (more room for the
// media grid).
export default function Modal({
  title,
  subtitle,
  onClose,
  size = 'form',
  footer = null,
  busy = false,
  role = 'dialog',
  children,
}) {
  const modalRef = useRef(null);
  const bodyRef = useRef(null);
  const footRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);
  // Keep the latest callbacks in refs (synced in an effect, not during
  // render) so the keydown handler and the close paths always see the
  // current props.
  useEffect(() => {
    onCloseRef.current = onClose;
    busyRef.current = busy;
  });
  // The element that had focus when the modal opened — focus returns to
  // it on close (the Add / Edit / Delete / Choose button that opened it).
  const triggerRef = useRef(null);

  useEffect(() => {
    triggerRef.current = document.activeElement;
    const entry = { close: () => onCloseRef.current() };
    stack.push(entry);
    lockBody();
    const onKey = (e) => {
      if (stack[stack.length - 1] !== entry) return; // not the topmost modal
      if (e.key === 'Escape') {
        if (!busyRef.current) entry.close();
        return;
      }
      if (e.key !== 'Tab') return;
      // Focus trap: Tab cycles inside the topmost modal.
      const modalEl = modalRef.current;
      if (!modalEl) return;
      const list = Array.from(modalEl.querySelectorAll(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
      unlockBody();
      // Return focus to the trigger, if it is still in the document.
      const trigger = triggerRef.current;
      if (trigger && trigger !== document.body && document.contains(trigger)) {
        trigger.focus();
      }
    };
  }, []);

  // Runs after every render: focuses the first field only while focus is
  // still outside the modal (mount, or content appearing after a load).
  // Prefers a field in the body; falls back to a footer button, then the
  // close button (e.g. short confirmations with no fields).
  useEffect(() => {
    const modalEl = modalRef.current;
    const bodyEl = bodyRef.current;
    if (!modalEl || !bodyEl) return;
    if (modalEl.contains(document.activeElement)) return;
    const firstField = bodyEl.querySelector(
      'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
    );
    if (firstField) {
      firstField.focus();
      return;
    }
    const footBtn = footRef.current?.querySelector('button:not([disabled])');
    if (footBtn) {
      footBtn.focus();
      return;
    }
    if (closeRef.current && !closeRef.current.disabled) closeRef.current.focus();
  });

  const dismiss = () => {
    if (!busyRef.current) onCloseRef.current();
  };

  return createPortal(
    <div className="modal-backdrop" onClick={dismiss}>
      <div
        className={`modal ${SIZES[size] || SIZES.form}`}
        role={role}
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
          <button
            type="button"
            className="btn btn-ghost modal-close"
            onClick={dismiss}
            aria-label="Close dialog"
            disabled={busy}
            ref={closeRef}
          >
            ✕
          </button>
        </div>
        <div className="modal-form-body" ref={bodyRef}>
          {children}
        </div>
        {footer ? (
          <div className="modal-foot" ref={footRef}>
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body
  );
}
