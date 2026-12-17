import { useEffect } from 'react';

/** Replaces React Native's Alert.alert with an in-page modal. */
export default function Dialog({ open, icon, title, children, actions, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {icon && <div className="dialog__icon" aria-hidden>{icon}</div>}
        {title && <h2 className="dialog__title">{title}</h2>}
        <div className="dialog__body">{children}</div>
        {actions && <div className="dialog__actions">{actions}</div>}
      </div>
    </div>
  );
}
